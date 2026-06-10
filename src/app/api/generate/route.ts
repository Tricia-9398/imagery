import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import { generateRequestSchema } from "@/lib/generation/schema";
import { buildPrompt } from "@/lib/generation/prompt-builder";
import { RATIO_SIZE_MAP } from "@/lib/generation/options";

// --- 混元 API 配置 ---
const HUNYUAN_API_KEY = process.env.HUNYUAN_API_KEY;
const SUBMIT_URL = "https://api.cloudai.tencent.com/v1/aiart/submit";
const QUERY_URL = "https://api.cloudai.tencent.com/v1/aiart/query";
const POLL_INTERVAL_MS = 2000; // 轮询间隔2秒
const MAX_RETRIES = 30; // 最长等待时间 = 2秒 * 30 = 60秒

// --- 统一的请求头构造器 ---
function getHeaders() {
  return {
    Authorization: `Bearer ${HUNYUAN_API_KEY}`,
    "Content-Type": "application/json",
  };
}

export async function POST(request: Request) {
  // 1. 参数校验：检查 API Key
  if (!HUNYUAN_API_KEY) {
    return NextResponse.json(
      { error: "服务器配置错误：缺少 HUNYUAN_API_KEY" },
      { status: 500 }
    );
  }

  try {
    // 2. 检查登录
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // 3. Zod 校验参数
    const body = await request.json();
    const parsed = generateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "参数校验失败", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // 4. 检查积分
    const serviceClient = createServiceClient();
    const { data: profile } = await serviceClient
      .from("profiles")
      .select("credits")
      .eq("id", user.id)
      .single();

    if (!profile || profile.credits < 1) {
      return NextResponse.json(
        { error: "积分不足", code: "INSUFFICIENT_CREDITS" },
        { status: 402 }
      );
    }

    // 5. 检查每日上限
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { count: todayCount } = await serviceClient
      .from("generations")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", todayStart.toISOString());

    if (todayCount && todayCount >= 10) {
      return NextResponse.json(
        { error: "今日生成次数已达上限（10次）", code: "DAILY_LIMIT" },
        { status: 429 }
      );
    }

    // 6. 组装英文 prompt
    const assembledPrompt = buildPrompt(input);

    // 7. 获取像素尺寸（混元 API 用冒号格式）
    const size = (RATIO_SIZE_MAP[input.ratio] ?? "1024x1024").replace("x", ":");

    // 8. 调用混元 API 生成图片
    let hunyuanImageUrl: string;
    try {
      // 8a. 提交图像生成任务
      const submitRes = await fetch(SUBMIT_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          model: "HY-Image-V3.0",
          prompt: assembledPrompt,
          size,
        }),
      });

      if (!submitRes.ok) {
        const errorText = await submitRes.text();
        console.error("提交混元任务失败:", submitRes.status, errorText);
        throw new Error(`混元提交失败: ${submitRes.status}`);
      }

      const submitData = await submitRes.json();
      // 处理旧接口响应格式
      const jobId = submitData.job_id || submitData.JobId;
      if (!jobId) {
        console.error("混元响应缺少 job_id:", submitData);
        throw new Error("图像服务返回无效响应");
      }

      // 8b. 轮询查询任务结果
      let retries = 0;
      hunyuanImageUrl = "";

      while (!hunyuanImageUrl && retries < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));

        const queryRes = await fetch(QUERY_URL, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ job_id: jobId }),
        });

        if (!queryRes.ok) {
          console.warn(`查询尝试 ${retries + 1} 失败: ${queryRes.status}`);
          retries++;
          continue;
        }

        const result = await queryRes.json();
        const status = result.status || result.JobStatusCode;

        if (status === "succeeded" || status === "5") {
          // 任务成功：处理不同 API 版本的响应路径
          hunyuanImageUrl = result.data?.[0]?.url || result.ResultImage?.[0] || "";
          break;
        } else if (status === "failed" || status === "4") {
          // 任务失败
          console.error("混元生成失败:", result);
          throw new Error("图像生成失败");
        }
        // 任务还在处理中，继续循环
        retries++;
      }

      if (!hunyuanImageUrl) {
        throw new Error("生成超时，请重试");
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "未知错误";
      await serviceClient.from("generations").insert({
        user_id: user.id,
        options: {
          image_type: input.image_type,
          ratio: input.ratio,
          style: input.style,
          scene: input.scene,
          whitespace: input.whitespace,
        },
        subject: input.subject,
        extra_requirements: input.extra_requirements ?? "",
        assembled_prompt: assembledPrompt,
        status: "failed",
        error_message: errorMsg,
      });

      return NextResponse.json(
        { error: "图片生成失败，请重试", details: errorMsg },
        { status: 500 }
      );
    }

    // 9. 从混元返回的 URL 下载图片 → 上传到 Supabase Storage
    const imageRes = await fetch(hunyuanImageUrl);
    const imageBuffer = Buffer.from(await imageRes.arrayBuffer());
    const fileName = `${user.id}/${Date.now()}.png`;

    const { error: uploadError } = await serviceClient.storage
      .from("generated-images")
      .upload(fileName, imageBuffer, {
        contentType: "image/png",
        upsert: false,
      });

    if (uploadError) {
      await serviceClient.from("generations").insert({
        user_id: user.id,
        options: {
          image_type: input.image_type,
          ratio: input.ratio,
          style: input.style,
          scene: input.scene,
          whitespace: input.whitespace,
        },
        subject: input.subject,
        extra_requirements: input.extra_requirements ?? "",
        assembled_prompt: assembledPrompt,
        status: "failed",
        error_message: `图片上传失败: ${uploadError.message}`,
      });

      return NextResponse.json(
        { error: "图片上传失败，请重试" },
        { status: 500 }
      );
    }

    // 10. 签发 signed URL（有效期 7 天）
    const { data: signedData } = await serviceClient.storage
      .from("generated-images")
      .createSignedUrl(fileName, 60 * 60 * 24 * 7);

    const signedUrl = signedData?.signedUrl ?? "";

    // 11. 写入 generations 表
    const { data: generation } = await serviceClient
      .from("generations")
      .insert({
        user_id: user.id,
        options: {
          image_type: input.image_type,
          ratio: input.ratio,
          style: input.style,
          scene: input.scene,
          whitespace: input.whitespace,
        },
        subject: input.subject,
        extra_requirements: input.extra_requirements ?? "",
        assembled_prompt: assembledPrompt,
        image_url: signedUrl,
        image_path: fileName,
        status: "success",
      })
      .select("id")
      .single();

    // 12. 扣积分（混元失败或上传失败均不扣积分）
    const { error: creditError } = await serviceClient.rpc("deduct_credit", {
      p_user_id: user.id,
      p_amount: -1,
      p_reason: "生成消耗",
      p_generation_id: generation?.id ?? null,
    });

    if (creditError) {
      console.error("扣分失败:", creditError);
    }

    // 13. 返回结果
    return NextResponse.json({
      success: true,
      image_url: signedUrl,
      assembled_prompt: assembledPrompt,
      generation_id: generation?.id,
    });
  } catch (err) {
    console.error("生成接口异常:", err);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}

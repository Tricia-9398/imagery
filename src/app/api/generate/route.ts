import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import { generateRequestSchema } from "@/lib/generation/schema";
import { buildPrompt } from "@/lib/generation/prompt-builder";
import { RATIO_SIZE_MAP } from "@/lib/generation/options";

export async function POST(request: Request) {
  try {
    // 1. 检查登录
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // 2. Zod 校验参数
    const body = await request.json();
    const parsed = generateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "参数校验失败", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // 3. 检查积分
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

    // 4. 检查每日上限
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

    // 5. 组装英文 prompt
    const assembledPrompt = buildPrompt(input);

    // 6. 获取像素尺寸
    const size = RATIO_SIZE_MAP[input.ratio] ?? "1024x1024";
    const [width, height] = size.split("x").map(Number);

    // 7. 调用混元 API
    let imageBase64: string;
    try {
      const hunyuanResponse = await fetch(
        `${process.env.HUNYUAN_BASE_URL}/images/generations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.HUNYUAN_API_KEY}`,
          },
          body: JSON.stringify({
            model: "hunyuan-image",
            prompt: assembledPrompt,
            size: `${width}x${height}`,
            n: 1,
          }),
        }
      );

      if (!hunyuanResponse.ok) {
        const errText = await hunyuanResponse.text();
        throw new Error(`混元 API 错误: ${hunyuanResponse.status} ${errText}`);
      }

      const hunyuanData = await hunyuanResponse.json();
      const imageData = hunyuanData.data?.[0];
      if (!imageData) {
        throw new Error("混元 API 返回数据为空");
      }

      if (imageData.b64_json) {
        imageBase64 = imageData.b64_json;
      } else if (imageData.url) {
        const imageRes = await fetch(imageData.url);
        const buffer = await imageRes.arrayBuffer();
        imageBase64 = Buffer.from(buffer).toString("base64");
      } else {
        throw new Error("混元 API 返回无图片数据");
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

    // 8. 上传图片到 Supabase Storage
    const imageBuffer = Buffer.from(imageBase64, "base64");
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

    // 9. 签发 signed URL
    const { data: signedData } = await serviceClient.storage
      .from("generated-images")
      .createSignedUrl(fileName, 60 * 60 * 24 * 7);

    const imageUrl = signedData?.signedUrl ?? "";

    // 10. 写入 generations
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
        image_url: imageUrl,
        image_path: fileName,
        status: "success",
      })
      .select("id")
      .single();

    // 11. 扣积分
    const { error: creditError } = await serviceClient.rpc("deduct_credit", {
      p_user_id: user.id,
      p_amount: -1,
      p_reason: "生成消耗",
      p_generation_id: generation?.id ?? null,
    });

    if (creditError) {
      console.error("扣分失败:", creditError);
    }

    // 12. 返回结果
    return NextResponse.json({
      success: true,
      image_url: imageUrl,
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

"use client";

import { useState } from "react";

export const dynamic = "force-dynamic";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { OPTION_GROUPS } from "@/lib/generation/options";
import type { GenerationOptions } from "@/lib/generation/options";

type ViewState = "empty" | "loading" | "success" | "error";

interface GenerateResult {
  image_url: string;
  assembled_prompt: string;
}

export default function CreatePage() {
  const router = useRouter();
  const supabase = createClient();

  const [options, setOptions] = useState<GenerationOptions>({
    image_type: "插画",
    ratio: "1:1",
    style: "极简主义",
    scene: "户外自然",
    whitespace: "少量留白",
  });
  const [subject, setSubject] = useState("");
  const [extraRequirements, setExtraRequirements] = useState("");

  const [viewState, setViewState] = useState<ViewState>("empty");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [showCreditModal, setShowCreditModal] = useState(false);
  const [showCreditBanner, setShowCreditBanner] = useState(false);

  const handleOptionChange = (
    groupKey: keyof GenerationOptions,
    value: string
  ) => {
    setOptions((prev) => ({ ...prev, [groupKey]: value }));
  };

  const handleGenerate = async () => {
    if (!subject.trim()) return;

    setViewState("loading");
    setErrorMsg("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          ...options,
          subject: subject.trim(),
          extra_requirements: extraRequirements.trim(),
        }),
      });

      const data = await res.json();

      if (res.status === 402) {
        setShowCreditModal(true);
        setShowCreditBanner(true);
        setViewState("empty");
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "生成失败");
      }

      setResult({
        image_url: data.image_url,
        assembled_prompt: data.assembled_prompt,
      });
      setViewState("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "生成失败，请重试");
      setViewState("error");
    }
  };

  const handleCopyPrompt = () => {
    if (result?.assembled_prompt) {
      navigator.clipboard.writeText(result.assembled_prompt);
    }
  };

  const handleDownload = () => {
    if (result?.image_url) {
      window.open(result.image_url, "_blank");
    }
  };

  const handleRetry = () => {
    setViewState("empty");
    setErrorMsg("");
    handleGenerate();
  };

  return (
    <>
      {showCreditBanner && (
        <div className="banner">
          ⚠️ 积分已用完，升级套餐继续创作。
          <button
            onClick={() => router.push("/pricing")}
            style={{
              background: "var(--color-accent)",
              color: "#fff",
              border: "none",
              borderRadius: "var(--radius-sm)",
              padding: "4px 12px",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            查看套餐
          </button>
        </div>
      )}

      <div className="split-layout">
        <div className="split-left">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "var(--color-text-primary)" }}>
            🎨 创作选项
          </h2>

          {OPTION_GROUPS.map((group) => (
            <div key={group.key} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 }}>
                {group.label}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {group.options.map((opt) => (
                  <span
                    key={opt}
                    className={`tag ${options[group.key] === opt ? "selected" : ""}`}
                    onClick={() => handleOptionChange(group.key, opt)}
                  >
                    {opt}
                  </span>
                ))}
              </div>
            </div>
          ))}

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 6 }}>
              主体描述 <span style={{ color: "var(--color-danger)", fontSize: 11 }}>*必填</span>
            </div>
            <textarea
              className="input-field"
              placeholder="描述你的画面主体，如：一只戴眼镜的橘猫坐在窗边看书..."
              rows={4}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 6 }}>
              补充要求 <span style={{ color: "var(--color-text-muted)", fontSize: 11 }}>选填</span>
            </div>
            <textarea
              className="input-field"
              placeholder="额外细节，如：暖色调灯光、浅景深、4K画质..."
              rows={2}
              value={extraRequirements}
              onChange={(e) => setExtraRequirements(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              className="btn-primary"
              onClick={handleGenerate}
              disabled={viewState === "loading" || !subject.trim()}
              style={{ flex: 1, justifyContent: "center" }}
            >
              {viewState === "loading" ? "⏳ 生成中..." : "✨ 生成图片"}
            </button>
          </div>
        </div>

        <div className="split-right">
          {viewState === "empty" && (
            <div style={{ textAlign: "center", color: "var(--color-text-muted)" }}>
              <div style={{ fontSize: 64, marginBottom: 12 }}>🖼️</div>
              <p style={{ fontSize: 14 }}>勾选左侧选项，描述主体，点击生成</p>
            </div>
          )}

          {viewState === "loading" && (
            <div style={{ textAlign: "center", width: "100%", maxWidth: 400 }}>
              <div
                className="skeleton"
                style={{ width: "100%", aspectRatio: "1", marginBottom: 16, borderRadius: "var(--radius-lg)" }}
              />
              <p style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>
                ⏳ 正在生成中...
              </p>
            </div>
          )}

          {viewState === "error" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
              <p style={{ fontSize: 14, color: "var(--color-danger)", marginBottom: 16 }}>
                {errorMsg || "生成失败，请重试"}
              </p>
              <button className="btn-secondary" onClick={handleRetry}>
                重新生成
              </button>
            </div>
          )}

          {viewState === "success" && result && (
            <div style={{ width: "100%", maxWidth: 480, textAlign: "center" }}>
              <img
                src={result.image_url}
                alt="生成结果"
                style={{
                  width: "100%",
                  borderRadius: "var(--radius-lg)",
                  boxShadow: "var(--shadow-md)",
                  marginBottom: 16,
                }}
              />
              <div
                style={{
                  background: "var(--color-surface)",
                  borderRadius: "var(--radius-md)",
                  padding: 14,
                  marginBottom: 12,
                  textAlign: "left",
                }}
              >
                <div style={{ fontSize: 11, color: "var(--color-text-muted)", marginBottom: 4 }}>
                  🔮 组装后的提示词预览
                </div>
                <div style={{ fontSize: 12, color: "var(--color-text-primary)", lineHeight: 1.5, wordBreak: "break-all" }}>
                  {result.assembled_prompt}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                <button className="btn-secondary" onClick={handleCopyPrompt}>
                  📋 复制提示词
                </button>
                <button className="btn-secondary" onClick={handleDownload}>
                  ⬇️ 下载图片
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showCreditModal && (
        <div className="modal-overlay" onClick={() => setShowCreditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, color: "var(--color-text-primary)" }}>
              💎 积分不足
            </h3>
            <p style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: 24, lineHeight: 1.6 }}>
              你的积分已用完，升级套餐即可继续创作更多精美图片。
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={() => {
                  setShowCreditModal(false);
                  router.push("/pricing");
                }}
              >
                查看套餐
              </button>
              <button
                className="btn-secondary"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={() => setShowCreditModal(false)}
              >
                稍后再说
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

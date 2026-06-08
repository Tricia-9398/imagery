import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1 className="hero-title">将想象变成画面</h1>
        <p className="hero-subtitle">
          选择风格，描述画面，AI 自动组装专业提示词，一键生成精美图片。
        </p>
        <Link href="/create" className="btn-primary">
          🎨 开始创作
        </Link>
      </section>

      <section className="feature-grid">
        <div className="card">
          <div style={{ fontSize: 28, marginBottom: 12 }}>🧠</div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: "var(--color-text-primary)" }}>
            智能提示词
          </h3>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
            勾选图片类型、风格、场景等选项，输入主体描述，系统自动组装专业英文提示词，无需自己写复杂 prompt。
          </p>
        </div>

        <div className="card">
          <div style={{ fontSize: 28, marginBottom: 12 }}>⚡</div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: "var(--color-text-primary)" }}>
            一键出图
          </h3>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
            基于混元 Image API，秒级生成高质量图片。支持多种比例和像素尺寸，满足不同场景需求。
          </p>
        </div>

        <div className="card">
          <div style={{ fontSize: 28, marginBottom: 12 }}>🎁</div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: "var(--color-text-primary)" }}>
            免费开始
          </h3>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
            新用户注册即送 5 积分，每张图仅需 1 积分。立即体验 AI 生图的乐趣。
          </p>
        </div>
      </section>

      <section style={{ padding: "0 24px 64px", maxWidth: 960, margin: "0 auto" }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, textAlign: "center", color: "var(--color-text-primary)" }}>
          精选示例
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {["🌿", "🏙️", "🎨", "🌸", "🌊", "✨"].map((emoji, i) => (
            <div
              key={i}
              style={{
                aspectRatio: "1",
                background: "var(--color-accent-light)",
                borderRadius: "var(--radius-md)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
              }}
            >
              {emoji}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

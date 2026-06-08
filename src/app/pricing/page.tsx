export default function PricingPage() {
  return (
    <div style={{ padding: "80px 24px", maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, textAlign: "center", marginBottom: 12, color: "var(--color-text-primary)" }}>
        套餐与定价
      </h1>
      <p style={{ textAlign: "center", color: "var(--color-text-secondary)", marginBottom: 48, fontSize: 14 }}>
        选择适合你的套餐，解锁更多创作可能
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, maxWidth: 600, margin: "0 auto" }}>
        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🎁</div>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4, color: "var(--color-text-primary)" }}>
            免费版
          </h3>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>
            新用户赠送 5 积分，每张图 1 积分
          </p>
          <div style={{ fontSize: 24, fontWeight: 700, color: "var(--color-accent)", marginBottom: 16 }}>
            免费
          </div>
          <a href="/create" className="btn-primary" style={{ display: "block", textAlign: "center" }}>
            开始使用
          </a>
        </div>

        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>💎</div>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4, color: "var(--color-text-primary)" }}>
            专业版
          </h3>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>
            更多积分，更快生成，解锁全部风格
          </p>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-muted)", marginBottom: 16 }}>
            敬请期待
          </div>
          <button className="btn-secondary" style={{ width: "100%" }} disabled>
            即将上线
          </button>
        </div>
      </div>
    </div>
  );
}

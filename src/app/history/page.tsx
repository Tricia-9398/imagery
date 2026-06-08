"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Generation {
  id: string;
  options: Record<string, string>;
  subject: string;
  assembled_prompt: string;
  image_url: string;
  status: string;
  created_at: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const supabase = createClient();

  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("generations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (fetchError) {
      setError("加载历史失败，请重试。");
    } else {
      setGenerations(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleRegenerate = (gen: Generation) => {
    const params = new URLSearchParams({
      image_type: gen.options.image_type ?? "",
      ratio: gen.options.ratio ?? "",
      style: gen.options.style ?? "",
      scene: gen.options.scene ?? "",
      whitespace: gen.options.whitespace ?? "",
      subject: gen.subject ?? "",
    });
    router.push(`/create?${params.toString()}`);
  };

  if (loading) {
    return (
      <div style={{ padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, color: "var(--color-text-primary)" }}>
          生成历史
        </h2>
        <div className="history-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i}>
              <div className="skeleton" style={{ width: "100%", aspectRatio: "1", borderRadius: "var(--radius-md)" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24, textAlign: "center" }}>
        <p style={{ color: "var(--color-danger)", marginBottom: 16 }}>{error}</p>
        <button className="btn-secondary" onClick={fetchHistory}>
          重试
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, color: "var(--color-text-primary)" }}>
        生成历史
      </h2>

      {generations.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 24px" }}>
          <div style={{ fontSize: 64, marginBottom: 12 }}>📭</div>
          <p style={{ fontSize: 14, color: "var(--color-text-muted)", marginBottom: 20 }}>
            还没有生成记录，去创作第一张图片吧！
          </p>
          <a href="/create" className="btn-primary">
            🎨 开始创作
          </a>
        </div>
      ) : (
        <div className="history-grid">
          {generations.map((gen) => (
            <div key={gen.id} className="history-card">
              {gen.status === "success" ? (
                <img
                  src={gen.image_url}
                  alt={gen.subject}
                  className="history-card-image"
                  loading="lazy"
                />
              ) : (
                <div
                  className="history-card-image"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                  }}
                >
                  ❌
                </div>
              )}
              <div className="history-card-body">
                <div style={{ fontWeight: 600, marginBottom: 4, color: "var(--color-text-primary)", fontSize: 12 }}>
                  {gen.subject.slice(0, 30)}
                  {gen.subject.length > 30 ? "..." : ""}
                </div>
                <div style={{ marginBottom: 4 }}>
                  {gen.options.image_type} · {gen.options.ratio}
                </div>
                <div style={{ marginBottom: 8 }}>
                  {new Date(gen.created_at).toLocaleDateString("zh-CN")}
                </div>
                {gen.status === "success" && (
                  <button
                    className="btn-secondary"
                    style={{ width: "100%", justifyContent: "center", fontSize: 11, padding: "6px 12px" }}
                    onClick={() => handleRegenerate(gen)}
                  >
                    🔄 再次生成
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

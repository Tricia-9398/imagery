"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Profile {
  email: string;
  credits: number;
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setProfile(data);
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div style={{ padding: 24, textAlign: "center" }}>
        <p style={{ color: "var(--color-text-muted)" }}>加载中...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "80px 24px", maxWidth: 480, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, color: "var(--color-text-primary)" }}>
        个人中心
      </h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>邮箱</div>
        <div style={{ fontSize: 15, color: "var(--color-text-primary)", marginBottom: 16 }}>
          {profile?.email}
        </div>

        <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>积分余额</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: "var(--color-accent)", marginBottom: 16 }}>
          🪙 {profile?.credits ?? 0}
        </div>

        <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>注册时间</div>
        <div style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>
          {profile?.created_at
            ? new Date(profile.created_at).toLocaleDateString("zh-CN")
            : "-"}
        </div>
      </div>

      <button
        className="btn-secondary"
        onClick={handleLogout}
        style={{ width: "100%", justifyContent: "center" }}
      >
        退出登录
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        router.push("/create");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError("登录失败，请检查邮箱和密码。");
          return;
        }
        router.push("/create");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>{isRegister ? "注册" : "登录"}</h2>
      <form onSubmit={handleSubmit}>
        <input
          className="input-field"
          type="email"
          placeholder="邮箱"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input-field"
          type="password"
          placeholder="密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
        {error && (
          <p style={{ color: "var(--color-danger)", fontSize: 13, marginBottom: 12 }}>
            {error}
          </p>
        )}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "处理中..." : isRegister ? "注册" : "登录"}
        </button>
      </form>
      <p
        style={{
          textAlign: "center",
          marginTop: 16,
          fontSize: 13,
          color: "var(--color-text-secondary)",
        }}
      >
        {isRegister ? "已有账号？" : "没有账号？"}
        <button
          onClick={() => {
            setIsRegister(!isRegister);
            setError("");
          }}
          style={{
            background: "none",
            border: "none",
            color: "var(--color-accent)",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          {isRegister ? "去登录" : "去注册"}
        </button>
      </p>
    </div>
  );
}

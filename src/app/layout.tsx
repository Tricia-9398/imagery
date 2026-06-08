import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "imagify — AI 图片生成",
  description: "选择风格，描述画面，AI 帮你生成精美图片",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh">
      <body>
        <header className="header">
          <Link href="/" className="header-logo">
            ◉ imagify
          </Link>
          <nav className="header-nav">
            <Link href="/">首页</Link>
            <Link href="/create">创作</Link>
            <Link href="/history">历史</Link>
            <Link href="/pricing">定价</Link>
            <Link href="/login">登录</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          © {new Date().getFullYear()} imagify. Built with Next.js + Supabase.
        </footer>
      </body>
    </html>
  );
}

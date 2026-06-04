import type { Metadata } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}

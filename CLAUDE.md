# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

AI 图片生成 SaaS MVP（imagify）— 用户勾选图片类型/比例/风格/场景/留白选项，输入主体描述，系统自动组装专业英文 prompt，调用混元 Image API 生成图片。积分系统：新用户送 5 分，每张图扣 1 分，每天限 10 张。

## 技术栈

Next.js 15 App Router + React 19 + TypeScript · Supabase（Auth + PostgreSQL + Storage）· 混元 Image API · Zod · Lucide React · Vitest · Vercel 部署

## 常用命令

```bash
npm run dev          # 开发服务器
npm run build        # 生产构建
npm run start        # 启动生产服务
npm run lint         # ESLint 检查
npm run typecheck    # TypeScript 类型检查（tsc --noEmit）
npm run test:run     # 运行所有 Vitest 测试
npm run test         # Vitest 监听模式
npm run verify       # 全量检查：typecheck + lint + test + build
```

运行单个测试文件：
```bash
npx vitest run src/lib/generation/prompt-builder.test.ts
```

## 架构概览

### 页面路由

| 路由 | 文件 | 权限 |
|------|------|------|
| `/` | `src/app/page.tsx` | 公开 |
| `/create` | `src/app/create/page.tsx` | 需登录 |
| `/login` | `src/app/login/page.tsx` | 公开 |
| `/history` | `src/app/history/page.tsx` | 需登录 |
| `/pricing` | `src/app/pricing/page.tsx` | 公开 |
| `/profile` | `src/app/profile/page.tsx` | 需登录 |

`src/middleware.ts` 拦截 `/create`、`/history`、`/profile`，未登录重定向到 `/login?redirect=原路径`。

### 核心数据流（生图链路）

```
用户选择选项 + 输入主体描述
  → POST /api/generate（src/app/api/generate/route.ts）
    → Zod 校验（src/lib/generation/schema.ts）
    → buildPrompt() 组装英文 prompt（src/lib/generation/prompt-builder.ts）
    → 调用混元 Image API
    → 上传图片到 Supabase Storage 私有 bucket
    → 签发 signed URL
    → 写入 generations 表 + 扣积分（deduct_credit RPC）
    → 返回 { image_url, assembled_prompt }
```

### API Route 12 步流程

`src/app/api/generate/route.ts`：检查登录 → Zod 校验 → 检查积分 → 检查每日上限 → 组装 prompt → 调混元 API → 上传 Storage → 签发 signed URL → 写 generations → 扣积分 → 写 credit_ledger → 返回结果。**混元失败或上传失败均不扣积分**。

### 三个 Supabase 客户端

- **浏览器端** `src/lib/supabase/client.ts`：`createClient()` — anon key，用于客户端页面
- **服务端 SSR** `src/lib/supabase/server.ts`：`createServerSupabase()` — anon key + cookie 处理
- **服务端 Admin** `src/lib/supabase/server.ts`：`createServiceClient()` — service_role key，绕过 RLS，用于 API Route 写入

### 选项常量 & Prompt Builder

`src/lib/generation/options.ts`：5 组固定预设（图片类型 15 项 / 比例 6 项 / 风格 8 项 / 场景 8 项 / 留白 7 项），比例映射到像素尺寸（1:1→1024x1024 等）。

`src/lib/generation/prompt-builder.ts`：中文选项 → 英文 prompt 的规则模板映射，含 sanitize（去控制字符、折叠空白）。**不调 LLM 润色**。模板：`[type] style, [subject], [style] aesthetic, [scene] setting, [whitespace], [extra]`

### 数据库（Supabase PostgreSQL）

三张表（`supabase/migrations/001_initial.sql`）：
- **profiles**：关联 auth.users，credits 默认 5
- **generations**：options（JSONB）、subject、assembled_prompt、image_url（signed URL）、status、error_message
- **credit_ledger**：amount、reason、generation_id（扣分时关联）

注册触发器 `handle_new_user()` 自动创建 profile + 送 5 积分。RLS 全部启用，用户只能读自己的数据。`deduct_credit()` 函数用数据库事务防止并发刷积分。

### i18n

轻量 dictionary 方案（`src/lib/i18n/`），不引入国际化框架。`?lang=zh` 切换中文，缺失回退英文。

### 环境变量

`.env.local.example` 列出 5 个变量：`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`、`HUNYUAN_API_KEY`、`HUNYUAN_BASE_URL`

### 设计系统

全局 CSS（`src/app/globals.css`）：自然大地暖调，CSS 变量定义在 `:root`，无 Tailwind。样式类：`.header`、`.card`、`.tag`、`.btn-primary/secondary`、`.split-layout`（左右分栏）、`.modal-overlay/content`、`.banner`、`.history-grid`、`.skeleton`、`.auth-form` 等。

### 第一版不做

❌ 真实支付 · ❌ 邮件通知 · ❌ 后台管理 · ❌ 复杂 SEO · ❌ 图片编辑 · ❌ 上传参考图 · ❌ 多模型切换 · ❌ 调用 GPT 润色 prompt · ❌ Tailwind CSS

### 设计文档

- Spec：`docs/superpowers/specs/2026-06-04-ai-image-gen-design.md`
- 实施计划：`docs/superpowers/plans/2026-06-04-ai-image-gen-plan.md`

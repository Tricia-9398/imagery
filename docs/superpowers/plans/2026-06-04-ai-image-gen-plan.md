# AI 图片生成网站 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从零搭建可上线的 AI 图片生成 SaaS MVP，用户勾选选项 + 输入描述，系统自动组装专业英文 prompt 并调用混元 API 生成图片。

**Architecture:** Next.js App Router + Supabase（Auth + DB + Storage）+ 混元 Image API。前端收集参数、展示状态；后端 API Route 处理认证、积分、prompt 组装、API 调用、图片上传全流程。

**Tech Stack:** Next.js App Router, React, TypeScript, Supabase, Zod, Lucide React, Vitest, Vercel

**Spec:** `docs/superpowers/specs/2026-06-04-ai-image-gen-design.md`

---

### Task 1: 项目脚手架 + 根配置文件

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`
- Create: `.env.local.example`
- Create: `.gitignore`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "ai-image-gen",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest",
    "test:run": "vitest run",
    "verify": "npm run typecheck && npm run lint && npm run test:run && npm run build"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@supabase/supabase-js": "^2.49.0",
    "@supabase/ssr": "^0.6.0",
    "zod": "^3.24.0",
    "lucide-react": "^0.468.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.7.0",
    "eslint": "^9.0.0",
    "eslint-config-next": "^15.0.0",
    "vitest": "^3.0.0",
    "@vitejs/plugin-react": "^4.3.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: 创建 next.config.ts**

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default nextConfig;
```

- [ ] **Step 4: 创建 eslint.config.mjs**

```javascript
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
```

- [ ] **Step 5: 创建 vitest.config.ts**

```typescript
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 6: 创建 .env.local.example**

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# 混元 API
HUNYUAN_API_KEY=your-hunyuan-api-key
HUNYUAN_BASE_URL=https://api.hunyuan.cloud.tencent.com/v1
```

- [ ] **Step 7: 确保 .gitignore 包含必要条目**

确认 `.gitignore` 包含：
```
.env.local
.env*.local
.next/
node_modules/
.superpowers/
```

- [ ] **Step 8: 安装依赖并验证**

```bash
cd /Users/tricia/Documents/my_coding_project/my-ai-app-four
npm install
```

- [ ] **Step 9: Commit**

```bash
git add package.json tsconfig.json next.config.ts eslint.config.mjs vitest.config.ts .env.local.example .gitignore
git commit -m "chore: scaffold next app foundation"
```

---

### Task 2: 全局布局 + 样式 + 冒烟测试

**Files:**
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/smoke.test.ts`

- [ ] **Step 1: 创建 globals.css — 自然大地暖调风格**

```css
/* === CSS Variables — 自然大地暖调 === */
:root {
  --color-bg: #faf8f5;
  --color-surface: #ffffff;
  --color-border: #e8e4dc;
  --color-text-primary: #44403c;
  --color-text-secondary: #78716c;
  --color-text-muted: #a8a29e;
  --color-accent: #57534e;
  --color-accent-light: #f5f0e8;
  --color-highlight: #ede4d8;
  --color-danger: #d97706;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 20px rgba(0, 0, 0, 0.06);
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body {
  font-family: var(--font-sans);
  background: var(--color-bg);
  color: var(--color-text-primary);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

a {
  color: inherit;
  text-decoration: none;
}

/* === Header === */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid var(--color-border);
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-logo {
  font-weight: 700;
  font-size: 16px;
  color: var(--color-accent);
  display: flex;
  align-items: center;
  gap: 6px;
}

.header-nav {
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: var(--color-text-secondary);
  align-items: center;
}

.header-nav a:hover {
  color: var(--color-text-primary);
}

/* === Footer === */
.footer {
  text-align: center;
  padding: 24px;
  font-size: 12px;
  color: var(--color-text-muted);
  border-top: 1px solid var(--color-border);
}

/* === Hero === */
.hero {
  text-align: center;
  padding: 80px 24px 48px;
}

.hero-title {
  font-size: 36px;
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  font-size: 16px;
  color: var(--color-text-secondary);
  margin-bottom: 32px;
  line-height: 1.6;
}

/* === Buttons === */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 28px;
  background: var(--color-accent);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 28px;
  background: var(--color-accent-light);
  color: var(--color-text-primary);
  border: none;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-secondary:hover {
  background: var(--color-highlight);
}

/* === Cards === */
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
}

/* === Feature Grid === */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding: 0 24px;
  max-width: 960px;
  margin: 0 auto 64px;
}

@media (max-width: 768px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }
}

/* === Tag === */
.tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: 10px;
  font-size: 12px;
  background: var(--color-accent-light);
  color: var(--color-text-secondary);
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s;
}

.tag:hover {
  background: var(--color-highlight);
}

.tag.selected {
  background: var(--color-accent);
  color: #fff;
}

/* === Input === */
.input-field {
  width: 100%;
  padding: 10px 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 13px;
  font-family: inherit;
  color: var(--color-text-primary);
  resize: vertical;
  outline: none;
  transition: border-color 0.2s;
}

.input-field:focus {
  border-color: var(--color-accent);
}

.input-field::placeholder {
  color: var(--color-text-muted);
}

/* === Split Layout === */
.split-layout {
  display: flex;
  min-height: calc(100vh - 60px);
}

.split-left {
  flex: 1;
  padding: 24px 20px;
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
}

.split-right {
  flex: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f0ebe3;
}

@media (max-width: 1023px) {
  .split-layout {
    flex-direction: column;
  }
  .split-left {
    flex: none;
    border-right: none;
    border-bottom: 1px solid var(--color-border);
  }
  .split-right {
    flex: 1;
    min-height: 400px;
  }
}

/* === Modal === */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  padding: 32px;
  max-width: 420px;
  width: 90%;
  box-shadow: var(--shadow-md);
}

/* === Banner === */
.banner {
  padding: 12px 24px;
  background: var(--color-highlight);
  color: var(--color-accent);
  font-size: 13px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* === History Grid === */
.history-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  padding: 24px;
}

.history-card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
}

.history-card-image {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  background: var(--color-accent-light);
}

.history-card-body {
  padding: 12px;
  font-size: 11px;
  color: var(--color-text-secondary);
}

/* === Skeleton === */
.skeleton {
  background: linear-gradient(90deg, #f0ebe3 25%, #e8e4dc 50%, #f0ebe3 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: var(--radius-sm);
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* === Auth Form === */
.auth-form {
  max-width: 360px;
  margin: 80px auto;
  padding: 32px;
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
}

.auth-form h2 {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 24px;
  text-align: center;
  color: var(--color-text-primary);
}

.auth-form .input-field {
  margin-bottom: 14px;
}

.auth-form .btn-primary {
  width: 100%;
  justify-content: center;
  margin-top: 8px;
}
```

- [ ] **Step 2: 创建 layout.tsx**

```tsx
import type { Metadata } from "next";
import "./globals.css";
import { getLang } from "@/lib/i18n/i18n";

export const metadata: Metadata = {
  title: "imagify — AI 图片生成",
  description: "选择风格，描述画面，AI 帮你生成精美图片",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // lang 从 searchParams 获取在 layout 中不可用，通过 middleware 或客户端处理
  return (
    <html lang="zh">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: 创建 smoke.test.ts**

```typescript
import { describe, it, expect } from "vitest";

describe("smoke test", () => {
  it("project is set up correctly", () => {
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 4: 运行验证**

```bash
npm run typecheck
npm run lint
npm run test:run
```

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx src/smoke.test.ts
git commit -m "chore: add global styles, layout, and smoke test"
```

---

### Task 3: 选项常量 + Zod Schema

**Files:**
- Create: `src/lib/generation/options.ts`
- Create: `src/lib/generation/schema.ts`

- [ ] **Step 1: 创建 options.ts**

```typescript
/** 图片类型 */
export const IMAGE_TYPES = [
  "写实摄影",
  "插画",
  "3D渲染",
  "二次元/动漫",
  "油画",
  "素描/线稿",
  "像素艺术",
  "国风",
  "古风",
  "新中式",
  "水墨画",
  "水彩画",
  "扁平矢量",
  "赛博国风",
  "微距摄影",
] as const;

/** 图片比例 → 像素尺寸映射 */
export const RATIO_SIZE_MAP: Record<string, string> = {
  "1:1": "1024x1024",
  "4:3": "1536x1024",
  "3:4": "1024x1536",
  "16:9": "1792x1024",
  "9:16": "1024x1792",
  "2.35:1": "2048x872",
};

export const RATIOS = Object.keys(RATIO_SIZE_MAP) as string[];

/** 风格 */
export const STYLES = [
  "电影感",
  "极简主义",
  "复古胶片",
  "赛博朋克",
  "日系清新",
  "暗黑高级",
  "梦幻柔光",
  "写实自然",
] as const;

/** 场景 */
export const SCENES = [
  "室内温馨",
  "户外自然",
  "城市街景",
  "专业影棚",
  "科幻未来",
  "梦幻虚空",
  "复古年代",
  "海边沙滩",
] as const;

/** 留白要求 */
export const WHITESPACES = [
  "无留白",
  "少量留白",
  "大量留白",
  "纯白背景",
  "纯黑背景",
  "渐变背景",
  "透明PNG",
] as const;

/** 选项分类 */
export const OPTION_GROUPS = [
  { key: "image_type" as const, label: "图片类型", options: IMAGE_TYPES },
  { key: "ratio" as const, label: "图片比例", options: RATIOS },
  { key: "style" as const, label: "风格", options: STYLES },
  { key: "scene" as const, label: "场景", options: SCENES },
  { key: "whitespace" as const, label: "留白要求", options: WHITESPACES },
];

export type ImageType = (typeof IMAGE_TYPES)[number];
export type Ratio = (typeof RATIOS)[number];
export type Style = (typeof STYLES)[number];
export type Scene = (typeof SCENES)[number];
export type Whitespace = (typeof WHITESPACES)[number];

export interface GenerationOptions {
  image_type: ImageType;
  ratio: Ratio;
  style: Style;
  scene: Scene;
  whitespace: Whitespace;
}
```

- [ ] **Step 2: 创建 schema.ts**

```typescript
import { z } from "zod";
import { IMAGE_TYPES, RATIOS, STYLES, SCENES, WHITESPACES } from "./options";

export const generateRequestSchema = z.object({
  image_type: z.enum(IMAGE_TYPES),
  ratio: z.enum(RATIOS as [string, ...string[]]),
  style: z.enum(STYLES),
  scene: z.enum(SCENES),
  whitespace: z.enum(WHITESPACES),
  subject: z.string().min(1, "主体描述不能为空").max(500),
  extra_requirements: z.string().max(300).optional().default(""),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;
```

- [ ] **Step 3: 运行 typecheck 验证**

```bash
npm run typecheck
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/generation/options.ts src/lib/generation/schema.ts
git commit -m "feat: add generation options constants and zod schema"
```

---

### Task 4: Prompt Builder + 单元测试

**Files:**
- Create: `src/lib/generation/prompt-builder.ts`
- Create: `src/lib/generation/prompt-builder.test.ts`

- [ ] **Step 1: 编写测试文件 prompt-builder.test.ts**

```typescript
import { describe, it, expect } from "vitest";
import { buildPrompt } from "./prompt-builder";
import type { GenerateRequest } from "./schema";

const baseInput: GenerateRequest = {
  image_type: "插画",
  ratio: "1:1",
  style: "极简主义",
  scene: "户外自然",
  whitespace: "少量留白",
  subject: "一只戴眼镜的橘猫在看书",
  extra_requirements: "",
};

describe("buildPrompt", () => {
  it("generates stable English prompt from structured options", () => {
    const result = buildPrompt(baseInput);
    expect(result).toContain("Illustration style");
    expect(result).toContain("minimalist aesthetic");
    expect(result).toContain("outdoor nature setting");
    expect(result).toContain("subtle negative space");
    expect(result).toContain("an orange cat wearing glasses reading a book");
  });

  it("skips extra_requirements section when empty", () => {
    const result = buildPrompt({ ...baseInput, extra_requirements: "" });
    expect(result).not.toContain("Additional requirements");
  });

  it("includes extra_requirements when provided", () => {
    const result = buildPrompt({
      ...baseInput,
      extra_requirements: "warm lighting, 4K quality",
    });
    expect(result).toContain("warm lighting, 4K quality");
  });

  it("strips control characters from subject", () => {
    const result = buildPrompt({
      ...baseInput,
      subject: "一只猫\r\n\t在睡觉",
    });
    expect(result).not.toContain("\r");
    expect(result).not.toContain("\n");
    expect(result).not.toContain("\t");
    expect(result).toContain("一只猫在睡觉");
  });

  it("collapses multiple whitespace into single space", () => {
    const result = buildPrompt({
      ...baseInput,
      subject: "一只   猫      在睡觉",
    });
    expect(result).toContain("一只 猫 在睡觉");
  });

  it("handles all image types", () => {
    const types = ["写实摄影", "3D渲染", "国风", "古风", "赛博国风"];
    for (const t of types) {
      const result = buildPrompt({ ...baseInput, image_type: t });
      expect(result.length).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npm run test:run -- src/lib/generation/prompt-builder.test.ts
```

预期：全部 FAIL，`buildPrompt` 未定义。

- [ ] **Step 3: 创建 prompt-builder.ts**

```typescript
import type { GenerateRequest } from "./schema";

/** 中文选项 → 英文 prompt 关键词映射 */
const IMAGE_TYPE_EN: Record<string, string> = {
  "写实摄影": "Realistic photography",
  "插画": "Illustration",
  "3D渲染": "3D render",
  "二次元/动漫": "Anime",
  "油画": "Oil painting",
  "素描/线稿": "Sketch / line art",
  "像素艺术": "Pixel art",
  "国风": "Chinese traditional style",
  "古风": "Classical Chinese style",
  "新中式": "Modern Chinese style",
  "水墨画": "Ink wash painting",
  "水彩画": "Watercolor painting",
  "扁平矢量": "Flat vector",
  "赛博国风": "Cyberpunk Chinese fusion",
  "微距摄影": "Macro photography",
};

const STYLE_EN: Record<string, string> = {
  "电影感": "cinematic",
  "极简主义": "minimalist",
  "复古胶片": "vintage film",
  "赛博朋克": "cyberpunk",
  "日系清新": "Japanese fresh and clean",
  "暗黑高级": "dark and luxurious",
  "梦幻柔光": "dreamy soft light",
  "写实自然": "realistic and natural",
};

const SCENE_EN: Record<string, string> = {
  "室内温馨": "cozy indoor",
  "户外自然": "outdoor nature",
  "城市街景": "city street",
  "专业影棚": "professional studio",
  "科幻未来": "sci-fi futuristic",
  "梦幻虚空": "dreamlike void",
  "复古年代": "vintage era",
  "海边沙滩": "seaside beach",
};

const WHITESPACE_EN: Record<string, string> = {
  "无留白": "full composition, no negative space",
  "少量留白": "subtle negative space",
  "大量留白": "generous negative space, minimalist composition",
  "纯白背景": "pure white background",
  "纯黑背景": "pure black background",
  "渐变背景": "gradient background",
  "透明PNG": "transparent background, PNG format",
};

/** 清理字符串：移除控制字符、折叠多余空白 */
function sanitize(text: string): string {
  return text
    .replace(/[\x00-\x1f\x7f]/g, " ") // 移除控制字符
    .replace(/\s+/g, " ")             // 折叠多余空白
    .trim();
}

/** 组装英文 Image Prompt */
export function buildPrompt(input: GenerateRequest): string {
  const typeEn = IMAGE_TYPE_EN[input.image_type] ?? input.image_type;
  const styleEn = STYLE_EN[input.style] ?? input.style;
  const sceneEn = SCENE_EN[input.scene] ?? input.scene;
  const whitespaceEn = WHITESPACE_EN[input.whitespace] ?? input.whitespace;

  const subject = sanitize(input.subject);
  const extra = sanitize(input.extra_requirements ?? "");

  let prompt = `${typeEn} style, ${subject}, ${styleEn} aesthetic, ${sceneEn} setting, ${whitespaceEn}`;

  if (extra.length > 0) {
    prompt += `, ${extra}`;
  }

  return prompt;
}
```

- [ ] **Step 4: 运行测试，确认全部通过**

```bash
npm run test:run -- src/lib/generation/prompt-builder.test.ts
```

预期：全部 PASS。

- [ ] **Step 5: 运行 typecheck**

```bash
npm run typecheck
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/generation/prompt-builder.ts src/lib/generation/prompt-builder.test.ts
git commit -m "feat: add rule based image prompt builder"
```

---

### Task 5: 轻量 i18n + 测试

**Files:**
- Create: `src/lib/i18n/dictionaries.ts`
- Create: `src/lib/i18n/i18n.ts`
- Create: `src/lib/i18n/i18n.test.ts`

- [ ] **Step 1: 创建 dictionaries.ts**

```typescript
export type Lang = "en" | "zh";
export type DictKey = keyof typeof dictionaries.en;

export const dictionaries = {
  en: {
    // 首页
    "home.title": "Turn Imagination into Images",
    "home.subtitle":
      "Select style, describe your scene, and let AI generate stunning images with professionally crafted prompts.",
    "home.cta": "Start Creating",
    "home.feature1.title": "Smart Prompt Builder",
    "home.feature1.desc":
      "Pick options, describe your subject — we assemble a professional English prompt automatically.",
    "home.feature2.title": "One-Click Generation",
    "home.feature2.desc":
      "Powered by Hunyuan Image API. High quality results in seconds.",
    "home.feature3.title": "Free to Start",
    "home.feature3.desc":
      "New users get 5 free credits. Generate your first image right away.",

    // Header
    "nav.home": "Home",
    "nav.create": "Create",
    "nav.history": "History",
    "nav.pricing": "Pricing",
    "nav.login": "Log In",
    "nav.profile": "Profile",
    "nav.logout": "Log Out",

    // 生图页
    "create.title": "Create Image",
    "create.subject.label": "Subject Description",
    "create.subject.placeholder":
      "Describe your image subject, e.g. an orange cat wearing glasses reading a book by the window...",
    "create.subject.required": "*Required",
    "create.extra.label": "Additional Requirements",
    "create.extra.placeholder":
      "Extra details, e.g. warm lighting, shallow depth of field, 4K...",
    "create.extra.optional": "Optional",
    "create.generate": "Generate Image",
    "create.credits": "Credits remaining",
    "create.empty":
      "Select options on the left, describe your subject, then click generate",
    "create.loading": "Generating...",
    "create.error": "Generation failed. Please try again.",
    "create.retry": "Retry",
    "create.copy_prompt": "Copy Prompt",
    "create.download": "Download",
    "create.prompt_preview": "Assembled Prompt Preview",

    // 积分不足
    "credit.insufficient.title": "Insufficient Credits",
    "credit.insufficient.desc":
      "You don't have enough credits to generate an image. Upgrade your plan to continue creating.",
    "credit.insufficient.upgrade": "View Plans",
    "credit.insufficient.close": "Maybe Later",
    "credit.banner":
      "You've run out of credits. Upgrade to continue creating.",

    // 历史页
    "history.title": "Generation History",
    "history.empty": "No generations yet. Create your first image!",
    "history.empty_cta": "Start Creating",
    "history.regenerate": "Regenerate",
    "history.load_error": "Failed to load history. Please retry.",
    "history.retry": "Retry",

    // 登录
    "login.title": "Log In",
    "login.email": "Email",
    "login.password": "Password",
    "login.submit": "Log In",
    "login.register": "Create Account",
    "login.switch_login": "Already have an account? Log in",
    "login.switch_register": "Don't have an account? Register",
    "login.error": "Login failed. Please check your credentials.",

    // 定价
    "pricing.title": "Plans & Pricing",
    "pricing.free": "Free",
    "pricing.free.desc": "5 free credits to get started",
    "pricing.pro": "Pro",
    "pricing.pro.desc": "More credits, faster generation",
    "pricing.coming_soon": "Coming Soon",

    // 个人中心
    "profile.title": "My Profile",
    "profile.credits": "Credits Balance",
    "profile.email": "Email",
    "profile.member_since": "Member Since",

    // 通用
    "common.loading": "Loading...",
    "common.error": "Something went wrong",
  },

  zh: {
    "home.title": "将想象变成画面",
    "home.subtitle": "选择风格，描述画面，AI 自动组装专业提示词，一键生成精美图片。",
    "home.cta": "开始创作",
    "home.feature1.title": "智能提示词",
    "home.feature1.desc": "勾选选项、描述主体，系统自动组装专业英文提示词。",
    "home.feature2.title": "一键出图",
    "home.feature2.desc": "基于混元 Image API，秒级生成高质量图片。",
    "home.feature3.title": "免费开始",
    "home.feature3.desc": "新用户赠送 5 积分，立即体验 AI 生图。",

    "nav.home": "首页",
    "nav.create": "创作",
    "nav.history": "历史",
    "nav.pricing": "定价",
    "nav.login": "登录",
    "nav.profile": "个人中心",
    "nav.logout": "退出",

    "create.title": "创作图片",
    "create.subject.label": "主体描述",
    "create.subject.placeholder": "描述你的画面主体，如：一只戴眼镜的橘猫坐在窗边看书...",
    "create.subject.required": "*必填",
    "create.extra.label": "补充要求",
    "create.extra.placeholder": "额外细节，如：暖色调灯光、浅景深、4K画质...",
    "create.extra.optional": "选填",
    "create.generate": "生成图片",
    "create.credits": "剩余积分",
    "create.empty": "勾选左侧选项，描述主体，点击生成",
    "create.loading": "正在生成中...",
    "create.error": "生成失败，请重试。",
    "create.retry": "重新生成",
    "create.copy_prompt": "复制提示词",
    "create.download": "下载图片",
    "create.prompt_preview": "组装后的提示词预览",

    "credit.insufficient.title": "积分不足",
    "credit.insufficient.desc": "你的积分已用完，升级套餐即可继续创作。",
    "credit.insufficient.upgrade": "查看套餐",
    "credit.insufficient.close": "稍后再说",
    "credit.banner": "积分已用完，升级套餐继续创作。",

    "history.title": "生成历史",
    "history.empty": "还没有生成记录，去创作第一张图片吧！",
    "history.empty_cta": "开始创作",
    "history.regenerate": "再次生成",
    "history.load_error": "加载历史失败，请重试。",
    "history.retry": "重试",

    "login.title": "登录",
    "login.email": "邮箱",
    "login.password": "密码",
    "login.submit": "登录",
    "login.register": "注册",
    "login.switch_login": "已有账号？去登录",
    "login.switch_register": "没有账号？去注册",
    "login.error": "登录失败，请检查邮箱和密码。",

    "pricing.title": "套餐与定价",
    "pricing.free": "免费版",
    "pricing.free.desc": "新用户赠送 5 积分",
    "pricing.pro": "专业版",
    "pricing.pro.desc": "更多积分，更快生成",
    "pricing.coming_soon": "敬请期待",

    "profile.title": "个人中心",
    "profile.credits": "积分余额",
    "profile.email": "邮箱",
    "profile.member_since": "注册时间",

    "common.loading": "加载中...",
    "common.error": "出了点问题",
  },
} as const;
```

- [ ] **Step 2: 创建 i18n.ts**

```typescript
import { dictionaries, type Lang, type DictKey } from "./dictionaries";

/** 从 searchParams 获取当前语言 */
export function getLang(searchParams?: URLSearchParams): Lang {
  const lang = searchParams?.get("lang");
  if (lang === "zh") return "zh";
  return "en";
}

/** 获取翻译文案 */
export function t(key: DictKey, lang: Lang): string {
  return dictionaries[lang]?.[key] ?? dictionaries.en[key] ?? key;
}
```

- [ ] **Step 3: 创建 i18n.test.ts**

```typescript
import { describe, it, expect } from "vitest";
import { getLang, t } from "./i18n";

describe("getLang", () => {
  it("returns zh when lang=zh", () => {
    const params = new URLSearchParams("lang=zh");
    expect(getLang(params)).toBe("zh");
  });

  it("returns en by default", () => {
    expect(getLang()).toBe("en");
  });

  it("returns en for unsupported language", () => {
    const params = new URLSearchParams("lang=fr");
    expect(getLang(params)).toBe("en");
  });
});

describe("t", () => {
  it("returns Chinese text for zh", () => {
    expect(t("home.title", "zh")).toBe("将想象变成画面");
  });

  it("returns English text for en", () => {
    expect(t("home.title", "en")).toBe("Turn Imagination into Images");
  });

  it("falls back to English for missing key", () => {
    // @ts-expect-error testing fallback
    expect(t("nonexistent", "zh")).toBe("nonexistent");
  });
});
```

- [ ] **Step 4: 运行测试**

```bash
npm run test:run -- src/lib/i18n/i18n.test.ts
```

- [ ] **Step 5: 运行 typecheck**

```bash
npm run typecheck
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/i18n/dictionaries.ts src/lib/i18n/i18n.ts src/lib/i18n/i18n.test.ts
git commit -m "feat: add lightweight i18n dictionary"
```

---

### Task 6: Supabase 客户端 + 数据库迁移

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `supabase/migrations/001_initial.sql`

- [ ] **Step 1: 创建 client.ts（浏览器端）**

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 2: 创建 server.ts（服务端）**

```typescript
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createServerSupabase() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        },
      },
    }
  );
}

/** 服务端 service_role 客户端（绕过 RLS） */
export function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
```

- [ ] **Step 3: 创建 001_initial.sql**

```sql
-- ============================================================
-- 001_initial: 建表 + 触发器 + RLS
-- ============================================================

-- 1. profiles 表
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  credits INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. generations 表
CREATE TABLE IF NOT EXISTS public.generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  options JSONB NOT NULL,
  subject TEXT NOT NULL,
  extra_requirements TEXT DEFAULT '',
  assembled_prompt TEXT NOT NULL,
  image_url TEXT,
  image_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_generations_user_id ON public.generations(user_id);
CREATE INDEX idx_generations_created_at ON public.generations(created_at);

-- 3. credit_ledger 表
CREATE TABLE IF NOT EXISTS public.credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  generation_id UUID REFERENCES public.generations(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_credit_ledger_user_id ON public.credit_ledger(user_id);

-- ============================================================
-- 注册触发器：自动创建 profiles 并赠送 5 积分
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, credits)
  VALUES (NEW.id, NEW.email, 5);

  INSERT INTO public.credit_ledger (user_id, amount, reason)
  VALUES (NEW.id, 5, '注册赠送');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- RLS 策略
-- ============================================================

-- profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- generations
ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own generations"
  ON public.generations FOR SELECT
  USING (auth.uid() = user_id);

-- credit_ledger
ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own credit ledger"
  ON public.credit_ledger FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================================
-- Storage bucket（需在 Supabase Dashboard 手动创建，或在此记录）
-- bucket 名: generated-images
-- 访问权限: 私有（private）
-- ============================================================
```

- [ ] **Step 4: 运行 typecheck**

```bash
npm run typecheck
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/supabase/client.ts src/lib/supabase/server.ts supabase/migrations/001_initial.sql
git commit -m "feat: add supabase clients and database migration"
```

---

### Task 7: Middleware 路由保护

**Files:**
- Create: `src/middleware.ts`

- [ ] **Step 1: 创建 middleware.ts**

```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** 需要登录保护的路由 */
const PROTECTED_ROUTES = ["/create", "/history", "/profile"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 只拦截受保护路由
  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // 创建服务端 Supabase 客户端，读取 session
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/create", "/history", "/profile"],
};
```

- [ ] **Step 2: 运行 typecheck**

```bash
npm run typecheck
```

- [ ] **Step 3: Commit**

```bash
git add src/middleware.ts
git commit -m "feat: add auth middleware for protected routes"
```

---

### Task 8: 首页

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx`（添加 Header/Footer）

- [ ] **Step 1: 更新 layout.tsx — 添加全局 Header + Footer**

```tsx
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
```

- [ ] **Step 2: 创建首页 page.tsx**

```tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="hero">
        <h1 className="hero-title">将想象变成画面</h1>
        <p className="hero-subtitle">
          选择风格，描述画面，AI 自动组装专业提示词，一键生成精美图片。
        </p>
        <Link href="/create" className="btn-primary">
          🎨 开始创作
        </Link>
      </section>

      {/* Features */}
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

      {/* Sample Gallery Placeholder */}
      <section style={{ padding: "0 24px 64px", maxWidth: 960, margin: "0 auto" }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, textAlign: "center", color: "var(--color-text-primary)" }}>
          精选示例
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
          }}
        >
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
```

- [ ] **Step 3: 运行验证**

```bash
npm run typecheck && npm run lint
```

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx src/app/layout.tsx
git commit -m "feat: add homepage with hero, features, and sample gallery"
```

---

### Task 9: 登录/注册页

**Files:**
- Create: `src/app/login/page.tsx`
- Create: `src/app/auth/callback/route.ts`

- [ ] **Step 1: 创建 login/page.tsx**

```tsx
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
        // 注册成功，提示检查邮箱（或直接跳转，取决于 Supabase 配置）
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
```

- [ ] **Step 2: 创建 auth/callback/route.ts**

```typescript
import { createServerSupabase } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/create";

  if (code) {
    const supabase = await createServerSupabase();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
```

- [ ] **Step 3: 运行验证**

```bash
npm run typecheck && npm run lint
```

- [ ] **Step 4: Commit**

```bash
git add src/app/login/page.tsx src/app/auth/callback/route.ts
git commit -m "feat: add login and registration page"
```

---

### Task 10: 生图 API Route

**Files:**
- Create: `src/app/api/generate/route.ts`

- [ ] **Step 1: 创建 API Route**

```typescript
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

    // 3. 检查积分（读 profiles）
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

    // 4. 检查每日上限（查当天记录数）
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

      // 混元返回格式：{ data: [{ url: "...", b64_json: "..." }] }
      const imageData = hunyuanData.data?.[0];
      if (!imageData) {
        throw new Error("混元 API 返回数据为空");
      }

      // 优先取 b64_json，其次取 url
      if (imageData.b64_json) {
        imageBase64 = imageData.b64_json;
      } else if (imageData.url) {
        // 从 URL 下载图片
        const imageRes = await fetch(imageData.url);
        const buffer = await imageRes.arrayBuffer();
        imageBase64 = Buffer.from(buffer).toString("base64");
      } else {
        throw new Error("混元 API 返回无图片数据");
      }
    } catch (err) {
      // 混元失败 → 写入失败记录，不扣分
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
    const filePath = `generated-images/${fileName}`;

    const { error: uploadError } = await serviceClient.storage
      .from("generated-images")
      .upload(fileName, imageBuffer, {
        contentType: "image/png",
        upsert: false,
      });

    if (uploadError) {
      // 上传失败 → 写入失败记录，不扣分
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

    // 9. 签发 signed URL（有效期 7 天）
    const { data: signedData } = await serviceClient.storage
      .from("generated-images")
      .createSignedUrl(fileName, 60 * 60 * 24 * 7);

    const imageUrl = signedData?.signedUrl ?? "";

    // 10. 写入 generations（成功）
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
        image_path: filePath,
        status: "success",
      })
      .select("id")
      .single();

    // 11. 扣积分 + 写入 credit_ledger（事务）
    const { error: creditError } = await serviceClient.rpc("deduct_credit", {
      p_user_id: user.id,
      p_amount: -1,
      p_reason: "生成消耗",
      p_generation_id: generation?.id ?? null,
    });

    if (creditError) {
      // 扣分失败属于严重问题，记录但返回成功（图片已生成）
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
```

- [ ] **Step 2: 创建数据库扣分函数** — 更新迁移文件，追加：

```sql
-- 扣分函数（事务安全）
CREATE OR REPLACE FUNCTION public.deduct_credit(
  p_user_id UUID,
  p_amount INTEGER,
  p_reason TEXT,
  p_generation_id UUID DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- 扣减积分
  UPDATE public.profiles
  SET credits = credits + p_amount
  WHERE id = p_user_id AND credits + p_amount >= 0;

  IF NOT FOUND THEN
    RAISE EXCEPTION '积分不足或用户不存在';
  END IF;

  -- 写入流水
  INSERT INTO public.credit_ledger (user_id, amount, reason, generation_id)
  VALUES (p_user_id, p_amount, p_reason, p_generation_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

将以上 SQL 追加到 `supabase/migrations/001_initial.sql` 末尾。

- [ ] **Step 3: 运行验证**

```bash
npm run typecheck && npm run lint
```

- [ ] **Step 4: Commit**

```bash
git add src/app/api/generate/route.ts supabase/migrations/001_initial.sql
git commit -m "feat: add image generation API route with credit deduction"
```

---

### Task 11: 生图工作台页面

**Files:**
- Create: `src/app/create/page.tsx`

- [ ] **Step 1: 创建 create/page.tsx**

```tsx
"use client";

import { useState } from "react";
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

  // 选项状态
  const [options, setOptions] = useState<GenerationOptions>({
    image_type: "插画",
    ratio: "1:1",
    style: "极简主义",
    scene: "户外自然",
    whitespace: "少量留白",
  });
  const [subject, setSubject] = useState("");
  const [extraRequirements, setExtraRequirements] = useState("");

  // 视图状态
  const [viewState, setViewState] = useState<ViewState>("empty");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  // 积分不足弹窗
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
        // 积分不足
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
      {/* 积分不足横幅 */}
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
        {/* 左侧面板 */}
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

        {/* 右侧区域 */}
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

      {/* 积分不足 Modal */}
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
```

- [ ] **Step 2: 运行验证**

```bash
npm run typecheck && npm run lint
```

- [ ] **Step 3: Commit**

```bash
git add src/app/create/page.tsx
git commit -m "feat: add create page with split layout and generation flow"
```

---

### Task 12: 生成历史页

**Files:**
- Create: `src/app/history/page.tsx`

- [ ] **Step 1: 创建 history/page.tsx**

```tsx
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
```

- [ ] **Step 2: 运行验证**

```bash
npm run typecheck && npm run lint
```

- [ ] **Step 3: Commit**

```bash
git add src/app/history/page.tsx
git commit -m "feat: add generation history page with regenerate support"
```

---

### Task 13: 定价页 + 个人中心

**Files:**
- Create: `src/app/pricing/page.tsx`
- Create: `src/app/profile/page.tsx`

- [ ] **Step 1: 创建 pricing/page.tsx**

```tsx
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
        {/* 免费版 */}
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

        {/* 专业版 */}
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
```

- [ ] **Step 2: 创建 profile/page.tsx**

```tsx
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
```

- [ ] **Step 3: 运行验证**

```bash
npm run typecheck && npm run lint
```

- [ ] **Step 4: Commit**

```bash
git add src/app/pricing/page.tsx src/app/profile/page.tsx
git commit -m "feat: add pricing and profile pages"
```

---

### Task 14: 最终验证 + 构建

- [ ] **Step 1: 运行完整验证**

```bash
npm run verify
```

预期：typecheck、lint、test、build 全部通过。

- [ ] **Step 2: 检查所有文件就位**

```bash
ls -la src/app/page.tsx
ls -la src/app/layout.tsx
ls -la src/app/globals.css
ls -la src/app/create/page.tsx
ls -la src/app/login/page.tsx
ls -la src/app/history/page.tsx
ls -la src/app/pricing/page.tsx
ls -la src/app/profile/page.tsx
ls -la src/app/api/generate/route.ts
ls -la src/app/auth/callback/route.ts
ls -la src/middleware.ts
ls -la src/lib/supabase/client.ts
ls -la src/lib/supabase/server.ts
ls -la src/lib/generation/options.ts
ls -la src/lib/generation/schema.ts
ls -la src/lib/generation/prompt-builder.ts
ls -la src/lib/generation/prompt-builder.test.ts
ls -la src/lib/i18n/dictionaries.ts
ls -la src/lib/i18n/i18n.ts
ls -la src/lib/i18n/i18n.test.ts
ls -la src/smoke.test.ts
ls -la supabase/migrations/001_initial.sql
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore: final verification, all features complete"
```

---

## 实施顺序总览

```
Task 1  → 项目脚手架 + 配置文件
Task 2  → 全局样式 + 布局 + 冒烟测试
Task 3  → 选项常量 + Zod Schema
Task 4  → Prompt Builder + 单元测试
Task 5  → i18n 轻量双语 + 测试
Task 6  → Supabase 客户端 + 数据库迁移
Task 7  → Middleware 路由保护
Task 8  → 首页
Task 9  → 登录/注册页
Task 10 → 生图 API Route
Task 11 → 生图工作台页面
Task 12 → 生成历史页
Task 13 → 定价页 + 个人中心
Task 14 → 最终验证 + 构建
```

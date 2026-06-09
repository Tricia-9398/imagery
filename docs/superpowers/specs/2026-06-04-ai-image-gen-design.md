# AI 图片生成网站 — 设计文档（Spec）

> 日期：2026-06-04
> 版本：v1.0

---

## 一、项目定位

第一版定位：**真实可上线的 SaaS MVP**，不是纯静态原型。

核心价值：用户只需勾选图片类型、比例、风格、场景、留白，输入主体和补充要求，系统**自动将这些信息组装成更专业的 Image 提示词**，调用混元模型生成图片，降低用户写 prompt 的门槛。

---

## 二、技术栈

| 层面 | 选型 |
|------|------|
| 前端框架 | Next.js App Router + React + TypeScript |
| 后端 | Next.js API Routes |
| 数据库 + Auth | Supabase（PostgreSQL + Auth） |
| 图片存储 | Supabase Storage 私有 bucket，通过 signed URL 展示 |
| 图片生成 API | 混元模型 Image API |
| 数据校验 | Zod — 生图选项 schema 定义和校验 |
| 图标库 | Lucide React |
| 工具链 | Vitest（单元测试）+ TypeScript typecheck + ESLint + Next build |
| 部署 | Vercel |

**核心依赖：** `next` · `react` · `@supabase/supabase-js` · `@supabase/ssr` · `zod` · `lucide-react`

**npm scripts：** `dev` · `build` · `start` · `lint` · `typecheck` · `test` · `test:run` · `verify`

---

## 三、设计风格

**自然大地 · 暖调** — 米白底色、温暖大地色系、圆角瓷感卡片，Apple/MUJI 温润质感。

---

## 四、环境变量

| 变量 | 用途 | 暴露 |
|------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | 前端 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 | 前端 |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 服务端密钥 | 仅后端 |
| `HUNYUAN_API_KEY` | 混元 API 密钥 | 仅后端 |
| `HUNYUAN_BASE_URL` | 混元 API 地址 | 仅后端 |

---

## 五、文件目录结构

```
my-ai-app-four/
├── tsconfig.json
├── next.config.ts
├── eslint.config.mjs
├── vitest.config.ts
├── package.json
├── .env.local                    # 本地环境变量（不提交）
├── .gitignore
├── supabase/
│   └── migrations/
│       └── 001_initial.sql       # 建表 + 触发器 + RLS
└── src/
    ├── middleware.ts             # 路由保护
    ├── app/
    │   ├── layout.tsx            # 全局布局（Header + Footer）
    │   ├── page.tsx              # 首页 /
    │   ├── globals.css           # 全局样式
    │   ├── create/
    │   │   └── page.tsx          # 生图工作台 /create
    │   ├── login/
    │   │   └── page.tsx          # 登录注册 /login
    │   ├── history/
    │   │   └── page.tsx          # 生成历史 /history
    │   ├── pricing/
    │   │   └── page.tsx          # 定价页 /pricing
    │   └── profile/
    │       └── page.tsx          # 个人中心 /profile
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts         # 浏览器端 Supabase 客户端（anon key）
    │   │   └── server.ts         # 服务端 Supabase 客户端（service_role）
    │   ├── generation/
    │   │   ├── options.ts        # 选项常量定义
    │   │   ├── schema.ts         # Zod schema
    │   │   ├── prompt-builder.ts # 规则模板组装
    │   │   └── prompt-builder.test.ts
    │   └── i18n/
    │       ├── dictionaries.ts   # 中英文字典
    │       ├── i18n.ts           # 语言切换逻辑
    │       └── i18n.test.ts
    └── smoke.test.ts             # 冒烟测试
```

---

## 六、路由保护（Middleware）

- 文件：`src/middleware.ts`
- 逻辑：检查 Supabase Auth session，未登录访问 `/create`、`/history`、`/profile` 时重定向到 `/login`
- 公开路由：`/`、`/login`、`/pricing` 不拦截

---

## 七、页面路由

| 路由 | 页面 | 权限 | 说明 |
|------|------|------|------|
| `/` | 首页 | 公开 | Hero大标题 + 产品价值说明 + 精选示例 + CTA入口 |
| `/create` | 生图工作台 | 需登录 | 左右分栏（1/3 + 2/3） |
| `/login` | 登录/注册 | 公开 | 邮箱 + 密码，Supabase Auth |
| `/history` | 生成历史 | 需登录 | 瀑布流网格 + 无限滚动 |
| `/pricing` | 定价页 | 公开 | 套餐展示，预留不接支付 |
| `/profile` | 个人中心 | 需登录 | 积分余额 + 基本信息 + 退出 |

---

## 八、生图页面布局

### 桌面端（≥1024px）

| 区域 | 比例 | 内容 |
|------|------|------|
| 左侧面板 | 1/3 | 5 个选项分类 + 主体描述输入 + 补充要求输入 + 生成按钮 + 积分显示 |
| 右侧区域 | 2/3 | 图片预览 + 最终英文 prompt 展示 + 复制 prompt + 下载图片 |

### 移动端（<1024px）

上下堆叠：选项面板在上，生成结果在下。

---

## 九、UI 状态覆盖

每个数据区域需覆盖四种状态：

| 状态 | 生图右侧区域 | 历史页 |
|------|-------------|--------|
| Empty | 引导占位图："勾选左侧选项，描述主体，点击生成" | "还没有生成记录，去创作第一张" + CTA 按钮 |
| Loading | 骨架屏 + "正在生成中…" 提示 | 骨架卡片占位 |
| Error | 错误信息 + "重新生成" 按钮 | 加载失败提示 + "重试" 按钮 |
| Success | 图片 + prompt + 复制/下载操作按钮 | 瀑布流网格展示 |

---

## 十、生图选项（固定预设）

### 图片类型（15项）
写实摄影、插画、3D渲染、二次元/动漫、油画、素描/线稿、像素艺术、🏮国风、🏯古风、🏛️新中式、水墨画、水彩画、扁平矢量、赛博国风、微距摄影

### 图片比例 → 像素尺寸（6项）
| 比例 | 像素 |
|------|------|
| 1:1 | 1024×1024 |
| 4:3 | 1536×1024 |
| 3:4 | 1024×1536 |
| 16:9 | 1792×1024 |
| 9:16 | 1024×1792 |
| 2.35:1 | 2048×872 |

> 像素尺寸需在实施时根据混元 API 文档确认支持的尺寸。

### 风格（8项）
电影感、极简主义、复古胶片、赛博朋克、日系清新、暗黑高级、梦幻柔光、写实自然

### 场景（8项）
室内温馨、户外自然、城市街景、专业影棚、科幻未来、梦幻虚空、复古年代、海边沙滩

### 留白要求（7项）
无留白、少量留白、大量留白、纯白背景、纯黑背景、渐变背景、透明PNG

---

## 十一、用户输入

| 字段 | 必填/选填 | 说明 |
|------|-----------|------|
| 主体描述 | 必填 | 自然语言描述画面主体 |
| 补充要求 | 选填 | 额外细节（光线、画质等） |

---

## 十二、Prompt 组装（核心功能）

用户只需勾选选项 + 输入描述，系统**自动将这些信息组装成更专业的英文 Image 提示词**。

- 服务端用**规则模板**拼接为英文 prompt
- **不额外调用 GPT/LLM 做 prompt 润色**（省成本、降延迟）
- **清洗逻辑**：清理控制字符、折叠多余空白、空字段自动跳过不输出

模板：

```
[image_type] style, [subject], [style] aesthetic, [scene] setting, [whitespace], [extra_requirements]
```

- `extra_requirements` 为空时，不输出对应段落

示例：

```
Illustration style, an orange cat wearing glasses reading a book by the window, minimalist aesthetic, outdoor nature setting, subtle negative space, warm lighting, shallow depth of field, 4K quality
```

---

## 十三、积分系统

| 规则 | 说明 |
|------|------|
| 新用户注册 | 赠送 5 积分 |
| 生成消耗 | 每张图扣 1 积分 |
| 每日上限 | 每用户每天最多生成 10 张 |
| 每日上限实现 | 服务端查询 generations 表当天 user_id 记录数，≥10 则拒绝 |
| 积分校验 | 服务端校验，API Route 中重新读取积分，数据库事务完成扣减 |
| 并发保护 | 数据库函数或事务，防止并发刷积分 |
| 扣分时机 | 生成成功 + 图片上传成功后扣分 |
| 积分不足 | 不调用混元 API，直接返回升级提示（弹 Modal + 页面横幅） |

---

## 十四、用户认证

| 项 | 说明 |
|------|------|
| 方式 | 邮箱 + 密码 |
| 浏览器端客户端 | `src/lib/supabase/client.ts`（anon key） |
| 服务端客户端 | `src/lib/supabase/server.ts`（service_role key） |
| 注册触发器 | Supabase Auth 注册后，数据库触发器自动创建 profiles 行，credits = 5 |
| 安全 | RLS：用户只能读自己的 profiles、generations、credit_ledger |

---

## 十五、数据库表设计

### 表 1：profiles

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键，关联 auth.users |
| email | text | 邮箱 |
| credits | integer | 当前积分，默认 5 |
| created_at | timestamptz | 注册时间 |

> 注册触发器自动创建，credits = 5

### 表 2：generations

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 外键 → profiles.id |
| options | jsonb | 原始表单选项（类型、比例、风格、场景、留白） |
| subject | text | 主体描述 |
| extra_requirements | text | 补充要求（选填，可为空） |
| assembled_prompt | text | 最终组装的英文 prompt |
| image_url | text | 公开或签名访问 URL |
| image_path | text | Storage 中的路径 |
| status | text | pending / success / failed |
| error_message | text | 失败原因（选填） |
| created_at | timestamptz | 生成时间 |

> `options` JSONB 示例：
> ```json
> {
>   "image_type": "插画",
>   "ratio": "1:1",
>   "style": "极简主义",
>   "scene": "户外自然",
>   "whitespace": "少量留白"
> }
> ```

### 表 3：credit_ledger

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 外键 → profiles.id |
| amount | integer | 变动数量（+5 / -1） |
| reason | text | 原因（注册赠送 / 生成消耗 / 升级充值） |
| generation_id | uuid | 关联生成记录（与 generations.id 绑定） |
| created_at | timestamptz | 变动时间 |

> 积分展示读 profiles.credits，审计看 credit_ledger 流水

### 数据库迁移

`supabase/migrations/001_initial.sql` — 包含三张表建表语句 + 注册触发器 + RLS 策略

---

## 十六、安全策略

| 层 | 策略 |
|------|------|
| RLS | profiles、generations、credit_ledger：用户只能读自己的数据 |
| Service Role | 服务端 API 用 service_role key 写入生成结果和扣分，绕过 RLS |
| Middleware | `src/middleware.ts` 保护需登录路由 |
| Storage | 私有 bucket，前端通过 signed URL 展示图片 |
| API Key | 混元 API Key 仅存服务端环境变量，不暴露前端 |

---

## 十七、服务边界

### 前端职责
收集参数、展示状态。不直接调混元 API、不直接访问私有 Storage。

### 后端 API Route 流程

1. 检查登录
2. Zod 校验参数
3. 检查积分
4. 检查每日上限（查当天记录数）
5. 清洗 + 规则模板组装英文 prompt
6. 调用混元 API
7. 上传图片到私有 bucket
8. 签发 signed URL
9. 写入 generations 表
10. 扣积分
11. 写入 credit_ledger（**generation_id 关联 generations.id，每笔扣分可追溯**）
12. 返回结果

> 扣积分与生成记录绑定，API 失败或图片上传失败均不扣积分。

---

## 十八、i18n 轻量双语

| 项 | 说明 |
|------|------|
| 方案 | 轻量 dictionary，不引入复杂国际化框架 |
| 支持语言 | `en`（英文）、`zh`（中文） |
| 切换方式 | `?lang=zh` 参数切换中文 |
| 回退 | 缺失或不支持的语言回退英文 |
| 表单状态 | 语言切换不丢失表单数据 |

---

## 十九、额外功能

| 功能 | 说明 |
|------|------|
| 🔄 再次生成 | 历史页每条记录支持"再次生成"，用相同参数重新调用 |

---

## 二十、测试策略

### 单元测试（Vitest）

- prompt builder：控制字符清理、结构化选项稳定输出、空字段跳过不输出
- credit logic：积分不足拒绝、成功扣分、失败不扣分
- i18n dictionary：关键文案中英版本、缺失回退英文

### API 测试

- 未登录 → 返回 401
- 0 积分 → 返回升级状态，不调混元 API
- 混元 API 失败 → 不扣积分
- 图片上传失败 → 不扣积分

### 静态检查

- TypeScript typecheck
- ESLint
- Next build

### 手动验收

- 新用户注册得 5 分
- 成功生成后历史页出现图片、prompt、扣分记录
- 复制 prompt 可用
- 再次生成可用
- 语言切换不丢表单状态
- Vercel 生产环境变量配置完整

---

## 二十一、提交规范

遵循 conventional commits：

| 步骤 | commit message |
|------|------|
| 项目脚手架 | `chore: scaffold next app foundation` |
| Prompt Builder | `feat: add rule based image prompt builder` |
| i18n | `feat: add lightweight i18n dictionary` |
| 后续每步 | 完成一个功能即提交 |

---

## 二十二、第一版不做

❌ 真实支付
❌ 邮件通知
❌ 后台管理
❌ 复杂 SEO
❌ 图片编辑
❌ 上传参考图
❌ 多模型切换
❌ 调用 GPT 润色 prompt
❌ Tailwind CSS（手写 CSS）

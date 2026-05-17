# English Roleplay — 英语口语角色扮演

最小版本：选择场景 → AI 角色对话 → 结束练习后获取地道表达反馈。

## 技术栈

- React 19 + Vite + TypeScript
- Tailwind CSS v4
- Claude API（`claude-sonnet-4-20250514`）
- Vercel Serverless Functions（`/api/chat`、`/api/feedback`）

## 本地开发

```bash
npm install

# 在项目根目录配置 API Key（勿提交到 Git）
cp .env.example .env.local
# 编辑 .env.local，一行写入（不要用 VITE_ 前缀）：
# ANTHROPIC_API_KEY=sk-ant-api03-你的完整密钥

npm run dev
```

只需 **一个命令** `npm run dev`：Vite 会在开发服务器内处理 `/api/chat` 与 `/api/feedback`，由服务端调用 Claude，浏览器不会直连 Anthropic，无 CORS 问题。

可选：用 `npm run dev:full`（`vercel dev`）模拟与生产一致的 Vercel 环境。

## 部署到 Vercel

1. 将项目推送到 GitHub
2. 在 [vercel.com](https://vercel.com) 导入仓库
3. 在 **Settings → Environment Variables** 添加 `ANTHROPIC_API_KEY`
4. 部署即可（`vercel.json` 已配置 Vite 构建）

## 项目结构

```
api/                 # Vercel 无服务器 API
  chat.ts            # 对话
  feedback.ts        # 练习反馈
src/
  components/        # UI 组件
  data/scenarios.ts  # 三个硬编码场景
  lib/api.ts         # 前端 API 封装
  App.tsx            # 页面状态与流程
```

## 场景

| 场景 | AI 角色 |
|------|---------|
| 咖啡馆点单 | Barista |
| 职场会议 | Project Manager |
| 和朋友闲聊 | Friend (Alex) |

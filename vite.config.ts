import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { apiDevPlugin } from './vite-plugin-api-dev';

export default defineConfig({
  plugins: [react(), tailwindcss(), apiDevPlugin()],
  // 本地 /api 由 vite-plugin-api-dev 处理（读取 .env.local 中的 ANTHROPIC_API_KEY）
  // 生产环境由 Vercel Serverless Functions 处理
});

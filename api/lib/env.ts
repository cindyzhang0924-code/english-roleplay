/** 读取服务端环境变量（勿用 VITE_ 前缀） */
export function getAnthropicApiKey(): string {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();

  if (!apiKey || apiKey === 'sk-ant-...') {
    throw new Error(
      'ANTHROPIC_API_KEY 未配置。请在 Vercel → Settings → Environment Variables 添加后 Redeploy',
    );
  }

  return apiKey;
}

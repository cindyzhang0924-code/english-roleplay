/**
 * 服务端 API Key 读取。
 * 使用运行时缓存 + 括号访问，避免 Vite 将 process.env.ANTHROPIC_API_KEY 静态替换为空。
 */

let cachedApiKey: string | undefined;

/** 由 vite-plugin-api-dev 在加载 .env.local 后调用 */
export function setAnthropicApiKey(key: string): void {
  cachedApiKey = key.trim();
}

export function getAnthropicApiKey(): string {
  const apiKey =
    cachedApiKey ?? process.env['ANTHROPIC_API_KEY']?.trim();

  if (!apiKey || apiKey === 'sk-ant-...') {
    throw new Error(
      'ANTHROPIC_API_KEY 未配置。本地：检查 .env.local；线上：Vercel → Settings → Environment Variables 添加后 Redeploy',
    );
  }

  return apiKey;
}

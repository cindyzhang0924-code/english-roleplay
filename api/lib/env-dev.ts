/** 本地开发：供 vite-plugin 注入 .env.local 中的 Key */
let cachedApiKey: string | undefined;

export function setAnthropicApiKey(key: string): void {
  cachedApiKey = key.trim();
  process.env.ANTHROPIC_API_KEY = cachedApiKey;
}

export function getDevApiKeyOverride(): string | undefined {
  return cachedApiKey;
}

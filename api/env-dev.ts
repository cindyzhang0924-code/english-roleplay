/** 仅本地 vite-plugin 使用 */
let cachedApiKey: string | undefined;

export function setAnthropicApiKey(key: string): void {
  cachedApiKey = key.trim();
  process.env.ANTHROPIC_API_KEY = cachedApiKey;
}

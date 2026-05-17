import type { VercelRequest, VercelResponse } from '@vercel/node';

/** 检查 Vercel Serverless API 是否部署、环境变量是否配置 */
export default function handler(_req: VercelRequest, res: VercelResponse) {
  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY?.trim());

  return res.status(200).json({
    ok: true,
    api: 'reachable',
    anthropicKeyConfigured: hasKey,
  });
}

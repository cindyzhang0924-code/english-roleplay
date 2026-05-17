import type { VercelRequest, VercelResponse } from '@vercel/node';

/** 用于检查线上 API 路由是否部署成功 */
export default function handler(_req: VercelRequest, res: VercelResponse) {
  const hasKey = Boolean(process.env['ANTHROPIC_API_KEY']?.trim());

  return res.status(200).json({
    ok: true,
    api: 'reachable',
    anthropicKeyConfigured: hasKey,
  });
}

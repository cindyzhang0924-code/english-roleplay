import type { VercelRequest } from '@vercel/node';

/** 解析 POST JSON 请求体（兼容 Vercel 已解析 / 字符串 / Buffer） */
export function parseJsonBody<T>(req: VercelRequest): T {
  const raw = req.body;

  console.log('[parseJsonBody] typeof body:', typeof raw, 'isBuffer:', Buffer.isBuffer(raw));

  if (raw === undefined || raw === null || raw === '') {
    throw new Error('Empty request body');
  }

  if (typeof raw === 'string') {
    return JSON.parse(raw) as T;
  }

  if (Buffer.isBuffer(raw)) {
    return JSON.parse(raw.toString('utf8')) as T;
  }

  if (typeof raw === 'object') {
    const keys = Object.keys(raw as object);
    if (keys.length === 0) {
      throw new Error('Request body is an empty object');
    }
    return raw as T;
  }

  throw new Error(`Unsupported body type: ${typeof raw}`);
}

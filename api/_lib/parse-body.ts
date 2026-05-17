import type { VercelRequest } from '@vercel/node';

/** 解析 Vercel 请求体（兼容未自动解析 JSON 的情况） */
export function parseJsonBody<T>(req: VercelRequest): T {
  if (req.body === undefined || req.body === null || req.body === '') {
    throw new Error('Empty request body');
  }

  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as T;
  }

  if (Buffer.isBuffer(req.body)) {
    return JSON.parse(req.body.toString('utf8')) as T;
  }

  return req.body as T;
}

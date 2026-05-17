import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ApiError, handleFeedback } from './_lib/handlers';
import { parseJsonBody } from './_lib/parse-body';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseJsonBody<Parameters<typeof handleFeedback>[0]>(req);
    const result = await handleFeedback(body);
    return res.status(200).json(result);
  } catch (err) {
    console.error('[api/feedback]', err);
    const status = err instanceof ApiError ? err.statusCode : 500;
    const message =
      err instanceof Error ? err.message : 'Internal server error';
    return res.status(status).json({ error: message });
  }
}

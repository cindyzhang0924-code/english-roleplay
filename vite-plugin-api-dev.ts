import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv } from 'vite';
import type { Plugin } from 'vite';
import { setAnthropicApiKey } from './api/_lib/env';
import { ApiError, handleChat, handleFeedback } from './api/_lib/handlers';

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

/** 从 .env / .env.local 加载 ANTHROPIC_API_KEY 到 process.env（仅 Node 端） */
function loadAnthropicKey(): string | undefined {
  const env = loadEnv('development', process.cwd(), '');
  const apiKey = env.ANTHROPIC_API_KEY?.trim();
  if (apiKey) {
    setAnthropicApiKey(apiKey);
  }
  return apiKey;
}

/** 本地开发：在 Vite 进程内处理 /api，无需单独启动后端 */
export function apiDevPlugin(): Plugin {
  return {
    name: 'api-dev',
    configureServer(server) {
      const apiKey = loadAnthropicKey();

      if (!apiKey || apiKey === 'sk-ant-...') {
        console.warn(
          '\n[api-dev] ⚠️  ANTHROPIC_API_KEY 未正确配置。\n' +
            '    请在 .env.local 中写一行（不要换行、不要 VITE_ 前缀）：\n' +
            '    ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxx\n',
        );
      } else {
        console.log('[api-dev] ANTHROPIC_API_KEY 已加载（长度 %d）', apiKey.length);
      }

      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split('?')[0];
        if (!pathname?.startsWith('/api/')) {
          return next();
        }

        // 每次请求前刷新，避免热更新后 env 丢失
        loadAnthropicKey();

        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        try {
          const raw = await readBody(req);
          const body = JSON.parse(raw || '{}') as unknown;

          if (pathname === '/api/chat') {
            sendJson(res, 200, await handleChat(body as Parameters<typeof handleChat>[0]));
            return;
          }

          if (pathname === '/api/feedback') {
            sendJson(
              res,
              200,
              await handleFeedback(body as Parameters<typeof handleFeedback>[0]),
            );
            return;
          }

          sendJson(res, 404, { error: 'Not found' });
        } catch (err) {
          console.error(`[api-dev] ${pathname}`, err);
          const status = err instanceof ApiError ? err.statusCode : 500;
          const message =
            err instanceof Error ? err.message : 'Internal server error';
          sendJson(res, status, { error: message });
        }
      });
    },
  };
}

import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv } from 'vite';
import type { Plugin } from 'vite';
import { chatWithClaude, feedbackFromClaude } from './api/lib/claude';
import { setAnthropicApiKey } from './api/lib/env-dev';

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

function loadAnthropicKey(): string | undefined {
  const env = loadEnv('development', process.cwd(), '');
  const apiKey = env.ANTHROPIC_API_KEY?.trim();
  if (apiKey) {
    setAnthropicApiKey(apiKey);
  }
  return apiKey;
}

/** 仅本地开发：在 Vite 内模拟 /api 路由；生产环境由 Vercel Serverless 处理 */
export function apiDevPlugin(): Plugin {
  return {
    name: 'api-dev',
    configureServer(server) {
      const apiKey = loadAnthropicKey();

      if (!apiKey || apiKey === 'sk-ant-...') {
        console.warn(
          '\n[api-dev] ⚠️  ANTHROPIC_API_KEY 未配置，请检查 .env.local\n',
        );
      } else {
        console.log('[api-dev] ANTHROPIC_API_KEY 已加载（长度 %d）', apiKey.length);
      }

      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split('?')[0];
        if (!pathname?.startsWith('/api/')) {
          return next();
        }

        loadAnthropicKey();

        if (pathname === '/api/health') {
          sendJson(res, 200, {
            ok: true,
            api: 'reachable',
            anthropicKeyConfigured: Boolean(apiKey),
          });
          return;
        }

        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        try {
          const raw = await readBody(req);
          const body = JSON.parse(raw || '{}') as Record<string, unknown>;

          if (pathname === '/api/chat') {
            const { systemPrompt, messages } = body as {
              systemPrompt: string;
              messages: { role: 'user' | 'assistant'; content: string }[];
            };
            const reply = await chatWithClaude({ systemPrompt, messages });
            sendJson(res, 200, { reply });
            return;
          }

          if (pathname === '/api/feedback') {
            const { feedbackPrompt, scenarioTitle, messages } = body as {
              feedbackPrompt: string;
              scenarioTitle: string;
              messages: { role: 'user' | 'assistant'; content: string }[];
            };
            const transcript = (messages as { role: string; content: string }[])
              .map((m) => `${m.role === 'assistant' ? 'AI' : 'User'}: ${m.content}`)
              .join('\n\n');
            const prompt = `${feedbackPrompt}\n\n---\nScenario: ${scenarioTitle}\n\nConversation transcript:\n\n${transcript}`;
            const report = await feedbackFromClaude(prompt);
            sendJson(res, 200, { report });
            return;
          }

          sendJson(res, 404, { error: 'Not found' });
        } catch (err) {
          console.error(`[api-dev] ${pathname}`, err);
          const message =
            err instanceof Error ? err.message : 'Internal server error';
          sendJson(res, 500, { error: message });
        }
      });
    },
  };
}

import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin } from 'vite';

interface AiChatRequestBody {
  provider?: 'gemini' | 'openai' | 'anthropic';
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
  jsonMode?: boolean;
}

function readJsonBody(req: IncomingMessage): Promise<AiChatRequestBody> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 2_000_000) {
        reject(new Error('Verzoek is te groot (max 2 MB).'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as AiChatRequestBody) : {});
      } catch {
        reject(new Error('Ongeldige JSON in aanvraag.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function translateHttpError(provider: string, status: number, detail: string): string {
  if (status === 401 || status === 403) {
    return `${provider}: API-sleutel is ongeldig of heeft geen toegang (${status}). Controleer je sleutel in Instellingen of .env.local.`;
  }
  if (status === 429) {
    return `${provider}: Limiet bereikt (429). Wacht even en probeer het opnieuw.`;
  }
  if (status === 404) {
    return `${provider}: Gekozen model niet gevonden (${status}). Kies een ander model in Instellingen.`;
  }
  return `${provider} gaf fout ${status}: ${detail.slice(0, 260)}`;
}

async function callGemini(apiKey: string, model: string, systemPrompt: string, userPrompt: string, jsonMode: boolean) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: 0.55,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw { status: resp.status, message: translateHttpError('Gemini', resp.status, errText) };
  }
  const data = (await resp.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!text.trim()) {
    throw { status: 502, message: 'Gemini gaf een leeg antwoord terug.' };
  }
  return text;
}

async function callOpenAi(apiKey: string, model: string, systemPrompt: string, userPrompt: string, jsonMode: boolean) {
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.55,
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw { status: resp.status, message: translateHttpError('OpenAI', resp.status, errText) };
  }
  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content ?? '';
  if (!text.trim()) {
    throw { status: 502, message: 'OpenAI gaf een leeg antwoord terug.' };
  }
  return text;
}

async function callAnthropic(apiKey: string, model: string, systemPrompt: string, userPrompt: string) {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: 0.55,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw { status: resp.status, message: translateHttpError('Claude', resp.status, errText) };
  }
  const data = (await resp.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };
  const text = data.content?.filter((c) => c.type === 'text').map((c) => c.text ?? '').join('') ?? '';
  if (!text.trim()) {
    throw { status: 502, message: 'Claude gaf een leeg antwoord terug.' };
  }
  return text;
}

export function aiProxyPlugin(): Plugin {
  return {
    name: 'leestrainer-ai-proxy',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');

      server.middlewares.use('/api/ai/status', (req, res, next) => {
        if (req.method !== 'GET') return next();
        sendJson(res, 200, {
          envKeys: {
            gemini: Boolean(env.GEMINI_API_KEY || process.env.GEMINI_API_KEY),
            openai: Boolean(env.OPENAI_API_KEY || process.env.OPENAI_API_KEY),
            anthropic: Boolean(env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY),
          },
        });
      });

      server.middlewares.use('/api/ai/chat', async (req, res, next) => {
        if (req.method !== 'POST') return next();

        try {
          const body = await readJsonBody(req);
          const provider = body.provider;
          if (!provider || !['gemini', 'openai', 'anthropic'].includes(provider)) {
            sendJson(res, 400, { error: 'Onbekende AI-provider. Kies gemini, openai of anthropic.' });
            return;
          }

          const headerKey = typeof req.headers['x-api-key'] === 'string' ? req.headers['x-api-key'].trim() : '';
          const envKeyMap = {
            gemini: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '',
            openai: env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || '',
            anthropic: env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY || '',
          };
          const apiKey = headerKey || envKeyMap[provider].trim();

          if (!apiKey) {
            sendJson(res, 401, {
              error: `Geen API-sleutel gevonden voor ${provider}. Vul een sleutel in bij Instellingen of in .env.local.`,
            });
            return;
          }

          const systemPrompt = body.systemPrompt ?? '';
          const userPrompt = body.userPrompt ?? '';
          const jsonMode = Boolean(body.jsonMode);
          const defaultModels = {
            gemini: 'gemini-2.5-flash',
            openai: 'gpt-4o-mini',
            anthropic: 'claude-sonnet-4-20250514',
          };
          const model = (body.model || defaultModels[provider]).trim();

          let text = '';
          if (provider === 'gemini') {
            text = await callGemini(apiKey, model, systemPrompt, userPrompt, jsonMode);
          } else if (provider === 'openai') {
            text = await callOpenAi(apiKey, model, systemPrompt, userPrompt, jsonMode);
          } else {
            text = await callAnthropic(apiKey, model, systemPrompt, userPrompt);
          }

          sendJson(res, 200, { text });
        } catch (err: unknown) {
          if (err && typeof err === 'object' && 'status' in err && 'message' in err) {
            const typed = err as { status: number; message: string };
            sendJson(res, typed.status, { error: typed.message });
            return;
          }
          const message = err instanceof Error ? err.message : 'Onbekende fout bij AI-aanvraag.';
          sendJson(res, 502, { error: `Netwerkfout bij verbinden met AI-provider: ${message}` });
        }
      });
    },
  };
}

import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_CATEGORIES = ['Study', 'Work', 'Personal', 'Admin', 'Health', 'Creative'] as const;
const ALLOWED_PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const;
const ALLOWED_DIFFICULTY = ['easy', 'manageable', 'overwhelming'] as const;
const ALLOWED_ENERGY = ['low', 'medium', 'high'] as const;
const ALLOWED_FOCUS = ['scattered', 'moderate', 'deep'] as const;

function pickEnum<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  if (typeof val !== 'string') return fallback;
  const lower = val.trim().toLowerCase();
  const match = allowed.find((item) => item.toLowerCase() === lower);
  return match ?? fallback;
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function safeParseJson<T>(raw: string | undefined, fallback: T): { ok: boolean; data: T } {
  if (!raw || typeof raw !== 'string') return { ok: false, data: fallback };
  try {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');
    return { ok: true, data: JSON.parse(cleaned) as T };
  } catch {
    return { ok: false, data: fallback };
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getFriendlyApiError(err: unknown): { status: number; code: string; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Gemini API rate limit or quota reached. Using deterministic local fallback.',
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'Could not reach Gemini AI right now. Deterministic local fallback is available.',
  };
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('UPSTREAM_TIMEOUT')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function withTransientRetry<T>(fn: () => Promise<T>): Promise<T> {
  const startedAt = Date.now();
  try {
    return await withTimeout(fn(), 12000);
  } catch (err) {
    const elapsed = Date.now() - startedAt;
    const msg = err instanceof Error ? err.message : String(err);
    const isNonRetryable =
      msg === 'UPSTREAM_TIMEOUT' ||
      elapsed > 5000 ||
      msg.includes('API_KEY_INVALID') ||
      msg.includes('PERMISSION_DENIED') ||
      msg.includes('403') ||
      msg.includes('400') ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('429');
    if (isNonRetryable) {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
    return await withTimeout(fn(), 10000);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    const aiConfigured = Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, aiConfigured });
  });

  app.post('/api/ai/brain-dump', async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Invalid JSON request body.' });
      return;
    }

    const rawText = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!rawText) {
      res.status(400).json({ code: 'INVALID_INPUT', message: 'Please enter some thoughts before extracting tasks.' });
      return;
    }
    if (rawText.length > 4000) {
      res.status(400).json({ code: 'INPUT_TOO_LONG', message: 'Brain dump text must be 4,000 characters or fewer.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'AI_UNAVAILABLE',
        message: 'Gemini API key is not configured on the server. Using local deterministic extraction instead.',
      });
      return;
    }

    try {
      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
        contents: `Extract individual actionable tasks from this unstructured brain dump:\n\n"""\n${rawText}\n"""`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are LUMO+, a calm, human-centered adaptive productivity assistant. ' +
            'Parse the user brain dump into clear, distinct, realistic tasks. ' +
            'Do not invent unrelated tasks. Infer realistic categories (Study, Work, Personal, Admin, Health, Creative), ' +
            'priorities (urgent, high, medium, low), estimatedMinutes (between 5 and 90), ' +
            'perceivedDifficulty (easy, manageable, overwhelming), energyRequired (low, medium, high), ' +
            'and suggestedFocus (scattered, moderate, deep). ' +
            'Mark tasks that sound large, vague, stressful, or multi-step (like preparing a presentation, writing a report, studying for an exam) as "overwhelming" or "manageable".',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: 'Clear, concise action-oriented task title.' },
                    description: { type: Type.STRING, description: 'Helpful 1-sentence context from the brain dump.' },
                    category: {
                      type: Type.STRING,
                      description: 'One of: Study, Work, Personal, Admin, Health, Creative',
                    },
                    priority: {
                      type: Type.STRING,
                      description: 'One of: urgent, high, medium, low',
                    },
                    estimatedMinutes: {
                      type: Type.INTEGER,
                      description: 'Realistic duration in minutes (5, 10, 15, 20, 30, 45, 60, or 90).',
                    },
                    perceivedDifficulty: {
                      type: Type.STRING,
                      description: 'One of: easy, manageable, overwhelming',
                    },
                    energyRequired: {
                      type: Type.STRING,
                      description: 'One of: low, medium, high',
                    },
                    suggestedFocus: {
                      type: Type.STRING,
                      description: 'One of: scattered, moderate, deep',
                    },
                  },
                  required: [
                    'title',
                    'description',
                    'category',
                    'priority',
                    'estimatedMinutes',
                    'perceivedDifficulty',
                    'energyRequired',
                    'suggestedFocus',
                  ],
                },
              },
            },
            required: ['tasks'],
          },
        },
        })
      );

      const parsed = safeParseJson<{ tasks?: Array<Record<string, unknown>> }>(response.text, { tasks: [] });
      if (!parsed.ok || !Array.isArray(parsed.data.tasks)) {
        res.status(502).json({
          code: 'MALFORMED_AI_RESPONSE',
          message: 'Gemini returned an unexpected format. Using deterministic local extraction instead.',
        });
        return;
      }

      const sanitizedTasks = parsed.data.tasks
        .filter((t) => t && typeof t === 'object' && typeof t.title === 'string' && t.title.trim().length > 0)
        .slice(0, 15)
        .map((t) => ({
          title: String(t.title).trim().slice(0, 160),
          description: typeof t.description === 'string' ? t.description.trim().slice(0, 400) : '',
          category: pickEnum(t.category, ALLOWED_CATEGORIES, 'Personal'),
          priority: pickEnum(t.priority, ALLOWED_PRIORITIES, 'medium'),
          estimatedMinutes: clampInt(t.estimatedMinutes, 2, 180, 20),
          perceivedDifficulty: pickEnum(t.perceivedDifficulty, ALLOWED_DIFFICULTY, 'manageable'),
          energyRequired: pickEnum(t.energyRequired, ALLOWED_ENERGY, 'medium'),
          suggestedFocus: pickEnum(t.suggestedFocus, ALLOWED_FOCUS, 'moderate'),
        }));

      res.json({
        source: 'gemini',
        model: 'gemini-4-hydrogen',
        tasks: sanitizedTasks,
      });
    } catch (err) {
      const mapped = getFriendlyApiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        message: mapped.message,
      });
    }
  });

  app.post('/api/ai/make-smaller', async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Invalid JSON request body.' });
      return;
    }

    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';
    const energy = pickEnum(req.body.capacity?.energy, ALLOWED_ENERGY, 'medium');
    const focus = pickEnum(req.body.capacity?.focus, ALLOWED_FOCUS, 'moderate');

    if (!title) {
      res.status(400).json({ code: 'INVALID_INPUT', message: 'Task title is required.' });
      return;
    }
    if (title.length > 300 || description.length > 1000 || notes.length > 1500) {
      res.status(400).json({ code: 'INPUT_TOO_LONG', message: 'Task details exceed maximum length.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'AI_UNAVAILABLE',
        message: 'Gemini API key is not configured on the server. Using local deterministic breakdown instead.',
      });
      return;
    }

    try {
      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
        contents: `Break down this task into 3 to 7 concrete, gentle, independently completable micro-steps:\n\nTask: ${title}\nDescription: ${description || 'None'}\nUser Notes: ${notes || 'None'}\nCurrent user state: energy=${energy}, focus=${focus}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are LUMO+, an empathetic adaptive productivity companion. ' +
            'When a task feels overwhelming, break it into 3 to 7 concrete, realistic, sequential micro-steps. ' +
            'The VERY FIRST step must have near-zero friction (e.g., "Open presentation software" or "Create a blank document and write the heading"). ' +
            'Each step must be independently completable in 2 to 15 minutes with a realistic estimatedMinutes integer. ' +
            'Keep titles short, clear, and action-oriented without hype or guilt.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subtasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: 'Concrete micro-step starting with a clear verb.' },
                    estimatedMinutes: { type: Type.INTEGER, description: 'Realistic minutes between 2 and 15.' },
                  },
                  required: ['title', 'estimatedMinutes'],
                },
              },
            },
            required: ['subtasks'],
          },
        },
        })
      );

      const parsed = safeParseJson<{ subtasks?: Array<Record<string, unknown>> }>(response.text, { subtasks: [] });
      if (!parsed.ok || !Array.isArray(parsed.data.subtasks)) {
        res.status(502).json({
          code: 'MALFORMED_AI_RESPONSE',
          message: 'Gemini returned an unexpected format. Using deterministic local breakdown instead.',
        });
        return;
      }

      const sanitizedSubtasks = parsed.data.subtasks
        .filter((s) => s && typeof s === 'object' && typeof s.title === 'string' && s.title.trim().length > 0)
        .slice(0, 7)
        .map((s) => ({
          title: String(s.title).trim().slice(0, 160),
          estimatedMinutes: clampInt(s.estimatedMinutes, 1, 30, 5),
        }));

      res.json({
        source: 'gemini',
        model: 'gemini-4-hydrogen',
        subtasks: sanitizedSubtasks,
      });
    } catch (err) {
      const mapped = getFriendlyApiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        message: mapped.message,
      });
    }
  });

  // Handle malformed JSON bodies gracefully without leaking stack traces
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ code: 'MALFORMED_JSON', message: 'Request body must be valid JSON.' });
      return;
    }
    next(err);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', message: 'API route not found.' });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUMO+ server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LUMO+ server:', err);
  process.exit(1);
});

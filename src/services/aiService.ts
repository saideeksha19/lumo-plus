import { breakTaskLocally, parseBrainDumpLocally } from '../engine/localFallback';
import {
  BrainDumpDraftTask,
  CapacityCheckIn,
  EnergyLevel,
  FocusLevel,
  StartingDifficulty,
  Subtask,
  TaskCategory,
  TaskPriority,
} from '../types/lumo';

export interface BrainDumpResult {
  tasks: BrainDumpDraftTask[];
  source: 'gemini' | 'local_fallback';
  model?: string;
  notice?: string;
}

export interface MakeSmallerResult {
  subtasks: Subtask[];
  source: 'gemini' | 'local_fallback';
  model?: string;
  notice?: string;
}

const VALID_CATEGORIES: TaskCategory[] = ['Study', 'Work', 'Personal', 'Admin', 'Health', 'Creative'];
const VALID_PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];
const VALID_DIFFICULTY: StartingDifficulty[] = ['easy', 'manageable', 'overwhelming'];
const VALID_ENERGY: EnergyLevel[] = ['low', 'medium', 'high'];
const VALID_FOCUS: FocusLevel[] = ['scattered', 'moderate', 'deep'];

function pickCaseInsensitive<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  if (typeof val !== 'string') return fallback;
  const lower = val.trim().toLowerCase();
  return allowed.find((item) => item.toLowerCase() === lower) ?? fallback;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function extractTasksFromBrainDump(text: string): Promise<BrainDumpResult> {
  try {
    const response = await fetchWithTimeout('/api/ai/brain-dump', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    let data: {
      tasks?: Array<Record<string, unknown>>;
      source?: string;
      model?: string;
      message?: string;
    } = {};

    try {
      data = (await response.json()) as typeof data;
    } catch {
      data = {};
    }

    if (!response.ok || data.source !== 'gemini') {
      const localTasks = parseBrainDumpLocally(text);
      return {
        tasks: localTasks,
        source: 'local_fallback',
        notice:
          data.message ||
          'Gemini AI is currently unavailable. Used deterministic local task extraction instead.',
      };
    }

    const rawTasks = Array.isArray(data.tasks) ? data.tasks : [];
    const normalized: BrainDumpDraftTask[] = rawTasks
      .filter((t) => t && typeof t === 'object' && typeof t.title === 'string' && t.title.trim().length > 0)
      .map((t, index) => ({
        tempId: `gemini_draft_${Date.now()}_${index}`,
        title: String(t.title).trim().slice(0, 160),
        description: typeof t.description === 'string' ? t.description.trim().slice(0, 400) : '',
        category: pickCaseInsensitive(t.category, VALID_CATEGORIES, 'Personal'),
        priority: pickCaseInsensitive(t.priority, VALID_PRIORITIES, 'medium'),
        estimatedMinutes:
          typeof t.estimatedMinutes === 'number' && Number.isFinite(t.estimatedMinutes) && t.estimatedMinutes >= 2
            ? Math.min(180, Math.round(t.estimatedMinutes))
            : 20,
        perceivedDifficulty: pickCaseInsensitive(t.perceivedDifficulty, VALID_DIFFICULTY, 'manageable'),
        energyRequired: pickCaseInsensitive(t.energyRequired, VALID_ENERGY, 'medium'),
        suggestedFocus: pickCaseInsensitive(t.suggestedFocus, VALID_FOCUS, 'moderate'),
        selected: true,
      }));

    if (normalized.length === 0) {
      const localTasks = parseBrainDumpLocally(text);
      return {
        tasks: localTasks,
        source: 'local_fallback',
        notice: 'AI returned no actionable items; generated deterministic local breakdown instead.',
      };
    }

    return {
      tasks: normalized,
      source: 'gemini',
      model: data.model ?? 'gemini-4-hydrogen',
    };
  } catch {
    return {
      tasks: parseBrainDumpLocally(text),
      source: 'local_fallback',
      notice: 'Network error reaching AI server. Used deterministic local task extraction instead.',
    };
  }
}

export async function generateMicroSteps(params: {
  title: string;
  description?: string;
  notes?: string;
  capacity?: CapacityCheckIn;
}): Promise<MakeSmallerResult> {
  try {
    const response = await fetchWithTimeout('/api/ai/make-smaller', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    let data: {
      subtasks?: Array<Record<string, unknown>>;
      source?: string;
      model?: string;
      message?: string;
    } = {};

    try {
      data = (await response.json()) as typeof data;
    } catch {
      data = {};
    }

    if (!response.ok || data.source !== 'gemini') {
      const local = breakTaskLocally(params.title, params.description).map((s, idx) => ({
        id: `sub_${Date.now()}_${idx}`,
        title: s.title,
        estimatedMinutes: s.estimatedMinutes,
        completed: false,
      }));
      return {
        subtasks: local,
        source: 'local_fallback',
        notice:
          data.message ||
          'Gemini AI is currently unavailable. Used deterministic local step breakdown instead.',
      };
    }

    const rawSubtasks = Array.isArray(data.subtasks) ? data.subtasks : [];
    const normalized: Subtask[] = rawSubtasks
      .filter((s) => s && typeof s === 'object' && typeof s.title === 'string' && s.title.trim().length > 0)
      .slice(0, 7)
      .map((s, idx) => ({
        id: `sub_${Date.now()}_${idx}`,
        title: String(s.title).trim().slice(0, 160),
        estimatedMinutes:
          typeof s.estimatedMinutes === 'number' && Number.isFinite(s.estimatedMinutes) && s.estimatedMinutes >= 1
            ? Math.min(30, Math.round(s.estimatedMinutes))
            : 5,
        completed: false,
      }));

    if (normalized.length === 0) {
      const local = breakTaskLocally(params.title, params.description).map((s, idx) => ({
        id: `sub_${Date.now()}_${idx}`,
        title: s.title,
        estimatedMinutes: s.estimatedMinutes,
        completed: false,
      }));
      return {
        subtasks: local,
        source: 'local_fallback',
        notice: 'AI returned no valid micro-steps; used deterministic local breakdown instead.',
      };
    }

    return {
      subtasks: normalized,
      source: 'gemini',
      model: data.model ?? 'gemini-4-hydrogen',
    };
  } catch {
    const local = breakTaskLocally(params.title, params.description).map((s, idx) => ({
      id: `sub_${Date.now()}_${idx}`,
      title: s.title,
      estimatedMinutes: s.estimatedMinutes,
      completed: false,
    }));
    return {
      subtasks: local,
      source: 'local_fallback',
      notice: 'Network error reaching AI server. Used deterministic local step breakdown instead.',
    };
  }
}

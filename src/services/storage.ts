import {
  AccessibilitySettings,
  ActivityEvent,
  AppPage,
  AvailableMinutes,
  CapacityCheckIn,
  CapacitySwitchSummary,
  EnergyLevel,
  FocusLevel,
  StartingDifficulty,
  Subtask,
  Task,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '../types/lumo';

const STORAGE_KEYS = {
  tasks: 'lumo_plus_tasks_v1',
  checkIns: 'lumo_plus_checkins_v1',
  accessibility: 'lumo_plus_a11y_v1',
  lastActiveTaskId: 'lumo_plus_last_active_v1',
  onboarded: 'lumo_plus_onboarded_v1',
  activity: 'lumo_plus_activity_v1',
  lastSwitch: 'lumo_plus_last_switch_v1',
  currentPage: 'lumo_plus_page_v1',
  selectedTaskId: 'lumo_plus_selected_task_v1',
} as const;

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  textSize: 'standard',
  highContrast: false,
  reducedMotion: false,
  dyslexiaFont: false,
  lowStimulation: false,
  preferOneThingDefault: false,
};

export const DEFAULT_CHECKIN: CapacityCheckIn = {
  id: 'checkin_initial',
  energy: 'medium',
  focus: 'moderate',
  availableMinutes: 30,
  startingDifficulty: 'manageable',
  timestamp: new Date().toISOString(),
};

const VALID_CATEGORIES: TaskCategory[] = ['Study', 'Work', 'Personal', 'Admin', 'Health', 'Creative'];
const VALID_PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];
const VALID_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'paused', 'completed', 'deferred'];
const VALID_ENERGY: EnergyLevel[] = ['low', 'medium', 'high'];
const VALID_FOCUS: FocusLevel[] = ['scattered', 'moderate', 'deep'];
const VALID_DIFFICULTY: StartingDifficulty[] = ['easy', 'manageable', 'overwhelming'];
const VALID_MINUTES: AvailableMinutes[] = [5, 15, 30, 60];
const VALID_PAGES: AppPage[] = [
  'home',
  'onboarding',
  'dashboard',
  'brain_dump',
  'task_detail',
  'focus',
  'check_in',
  'history',
  'accessibility',
];

function safeReadRaw(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function sanitizeSubtask(raw: unknown, idx: number): Subtask | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.title !== 'string' || !obj.title.trim()) return null;
  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : `sub_recovered_${idx}`,
    title: obj.title.trim(),
    estimatedMinutes:
      typeof obj.estimatedMinutes === 'number' && Number.isFinite(obj.estimatedMinutes)
        ? Math.max(1, Math.min(60, Math.round(obj.estimatedMinutes)))
        : 5,
    completed: Boolean(obj.completed),
  };
}

function sanitizeTask(raw: unknown, idx: number): Task | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.title !== 'string' || !obj.title.trim()) return null;
  const now = new Date().toISOString();
  const subtasks = Array.isArray(obj.subtasks)
    ? obj.subtasks.map((s, i) => sanitizeSubtask(s, i)).filter((s): s is Subtask => s !== null)
    : [];

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : `task_recovered_${idx}`,
    title: obj.title.trim(),
    description: typeof obj.description === 'string' ? obj.description : '',
    category: VALID_CATEGORIES.includes(obj.category as TaskCategory)
      ? (obj.category as TaskCategory)
      : 'Personal',
    priority: VALID_PRIORITIES.includes(obj.priority as TaskPriority)
      ? (obj.priority as TaskPriority)
      : 'medium',
    estimatedMinutes:
      typeof obj.estimatedMinutes === 'number' && Number.isFinite(obj.estimatedMinutes)
        ? Math.max(2, Math.min(240, Math.round(obj.estimatedMinutes)))
        : 20,
    perceivedDifficulty: VALID_DIFFICULTY.includes(obj.perceivedDifficulty as StartingDifficulty)
      ? (obj.perceivedDifficulty as StartingDifficulty)
      : 'manageable',
    energyRequired: VALID_ENERGY.includes(obj.energyRequired as EnergyLevel)
      ? (obj.energyRequired as EnergyLevel)
      : 'medium',
    suggestedFocus: VALID_FOCUS.includes(obj.suggestedFocus as FocusLevel)
      ? (obj.suggestedFocus as FocusLevel)
      : 'moderate',
    status: VALID_STATUSES.includes(obj.status as TaskStatus)
      ? (obj.status as TaskStatus)
      : 'todo',
    dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : undefined,
    isMissed: typeof obj.isMissed === 'boolean' ? obj.isMissed : undefined,
    subtasks,
    notes: typeof obj.notes === 'string' ? obj.notes : '',
    nextAction: typeof obj.nextAction === 'string' ? obj.nextAction : '',
    elapsedSeconds:
      typeof obj.elapsedSeconds === 'number' && Number.isFinite(obj.elapsedSeconds) && obj.elapsedSeconds >= 0
        ? Math.round(obj.elapsedSeconds)
        : 0,
    skippedCount:
      typeof obj.skippedCount === 'number' && Number.isFinite(obj.skippedCount) && obj.skippedCount >= 0
        ? Math.round(obj.skippedCount)
        : 0,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : now,
    completedAt: typeof obj.completedAt === 'string' ? obj.completedAt : undefined,
  };
}

export function loadTasks(): Task[] {
  const parsed = safeReadRaw(STORAGE_KEYS.tasks);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((item, idx) => sanitizeTask(item, idx)).filter((t): t is Task => t !== null);
}

export function saveTasks(tasks: Task[]): void {
  safeWrite(STORAGE_KEYS.tasks, tasks);
}

export function loadCheckIns(): CapacityCheckIn[] {
  const parsed = safeReadRaw(STORAGE_KEYS.checkIns);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((obj, idx) => ({
      id: typeof obj.id === 'string' && obj.id ? obj.id : `checkin_rec_${idx}`,
      energy: VALID_ENERGY.includes(obj.energy as EnergyLevel) ? (obj.energy as EnergyLevel) : 'medium',
      focus: VALID_FOCUS.includes(obj.focus as FocusLevel) ? (obj.focus as FocusLevel) : 'moderate',
      availableMinutes: VALID_MINUTES.includes(obj.availableMinutes as AvailableMinutes)
        ? (obj.availableMinutes as AvailableMinutes)
        : 30,
      startingDifficulty: VALID_DIFFICULTY.includes(obj.startingDifficulty as StartingDifficulty)
        ? (obj.startingDifficulty as StartingDifficulty)
        : 'manageable',
      timestamp: typeof obj.timestamp === 'string' ? obj.timestamp : new Date().toISOString(),
    }));
}

export function saveCheckIns(checkIns: CapacityCheckIn[]): void {
  safeWrite(STORAGE_KEYS.checkIns, checkIns);
}

export function loadAccessibility(): AccessibilitySettings {
  const parsed = safeReadRaw(STORAGE_KEYS.accessibility);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return DEFAULT_ACCESSIBILITY;
  }
  const obj = parsed as Record<string, unknown>;
  const textSize =
    obj.textSize === 'standard' || obj.textSize === 'large' || obj.textSize === 'xlarge'
      ? obj.textSize
      : 'standard';
  return {
    textSize,
    highContrast: Boolean(obj.highContrast),
    reducedMotion: Boolean(obj.reducedMotion),
    dyslexiaFont: Boolean(obj.dyslexiaFont),
    lowStimulation: Boolean(obj.lowStimulation),
    preferOneThingDefault: Boolean(obj.preferOneThingDefault),
  };
}

export function saveAccessibility(settings: AccessibilitySettings): void {
  safeWrite(STORAGE_KEYS.accessibility, settings);
}

export function loadLastActiveTaskId(): string | null {
  const parsed = safeReadRaw(STORAGE_KEYS.lastActiveTaskId);
  return typeof parsed === 'string' && parsed ? parsed : null;
}

export function saveLastActiveTaskId(id: string | null): void {
  safeWrite(STORAGE_KEYS.lastActiveTaskId, id);
}

export function loadOnboarded(): boolean {
  const parsed = safeReadRaw(STORAGE_KEYS.onboarded);
  return typeof parsed === 'boolean' ? parsed : false;
}

export function saveOnboarded(value: boolean): void {
  safeWrite(STORAGE_KEYS.onboarded, value);
}

export function loadActivity(): ActivityEvent[] {
  const parsed = safeReadRaw(STORAGE_KEYS.activity);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (ev): ev is ActivityEvent =>
        Boolean(
          ev &&
            typeof ev === 'object' &&
            typeof (ev as ActivityEvent).title === 'string' &&
            typeof (ev as ActivityEvent).detail === 'string'
        )
    )
    .slice(0, 60);
}

export function saveActivity(events: ActivityEvent[]): void {
  safeWrite(STORAGE_KEYS.activity, events.slice(0, 60));
}

export function loadLastSwitch(): CapacitySwitchSummary | null {
  const parsed = safeReadRaw(STORAGE_KEYS.lastSwitch);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const obj = parsed as Record<string, unknown>;
  if (typeof obj.explanation !== 'string') return null;
  return parsed as CapacitySwitchSummary;
}

export function saveLastSwitch(summary: CapacitySwitchSummary | null): void {
  safeWrite(STORAGE_KEYS.lastSwitch, summary);
}

export function parsePageFromHash(hash: string): AppPage | null {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned || cleaned === 'home') return 'home';
  if (cleaned === 'how-it-works' || cleaned === 'features' || cleaned === 'home-accessibility' || cleaned === 'home-hero') {
    return 'home';
  }
  if (VALID_PAGES.includes(cleaned as AppPage)) {
    return cleaned as AppPage;
  }
  return null;
}

export function loadCurrentPage(_isOnboarded: boolean): AppPage {
  if (typeof window !== 'undefined') {
    const fromHash = parsePageFromHash(window.location.hash);
    if (fromHash) return fromHash;
    // Opening "/" with no workspace hash must always show the public homepage first
    return 'home';
  }
  return 'home';
}

export function saveCurrentPage(page: AppPage): void {
  safeWrite(STORAGE_KEYS.currentPage, page);
}

export function loadSelectedTaskId(): string | null {
  const parsed = safeReadRaw(STORAGE_KEYS.selectedTaskId);
  return typeof parsed === 'string' && parsed ? parsed : null;
}

export function saveSelectedTaskId(id: string | null): void {
  safeWrite(STORAGE_KEYS.selectedTaskId, id);
}

export function createStarterTasks(): Task[] {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const yesterdayDate = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const iso = now.toISOString();

  return [
    {
      id: 'task_presentation',
      title: 'Prepare my presentation',
      description: 'Create the 5-minute Taskforge project walkthrough deck for Friday review.',
      category: 'Study',
      priority: 'high',
      estimatedMinutes: 45,
      perceivedDifficulty: 'overwhelming',
      energyRequired: 'high',
      suggestedFocus: 'deep',
      status: 'todo',
      dueDate: today,
      subtasks: [],
      notes: 'Include why adaptive pacing helps neurodivergent and overwhelmed students.',
      nextAction: 'Open presentation software and create a blank title slide.',
      elapsedSeconds: 0,
      skippedCount: 0,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_scholarship',
      title: 'Submit student grant confirmation form',
      description: 'Confirm enrollment status and upload PDF signature before 5 PM.',
      category: 'Admin',
      priority: 'urgent',
      estimatedMinutes: 10,
      perceivedDifficulty: 'easy',
      energyRequired: 'low',
      suggestedFocus: 'scattered',
      status: 'todo',
      dueDate: today,
      subtasks: [],
      notes: 'PDF form is already in Downloads folder.',
      nextAction: 'Open university portal and upload signed PDF.',
      elapsedSeconds: 0,
      skippedCount: 0,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_lab_reply',
      title: 'Reply to Maya about lab experiment notes',
      description: 'Send the dataset link and confirm tomorrow morning lab table.',
      category: 'Study',
      priority: 'medium',
      estimatedMinutes: 5,
      perceivedDifficulty: 'easy',
      energyRequired: 'low',
      suggestedFocus: 'scattered',
      status: 'todo',
      dueDate: today,
      subtasks: [],
      notes: '',
      nextAction: 'Send 2-sentence reply with the shared folder link.',
      elapsedSeconds: 0,
      skippedCount: 0,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_bio_reading',
      title: 'Read Chapter 4 cellular respiration summary',
      description: 'Review key pathways and jot down 3 questions for seminar.',
      category: 'Study',
      priority: 'medium',
      estimatedMinutes: 30,
      perceivedDifficulty: 'manageable',
      energyRequired: 'medium',
      suggestedFocus: 'deep',
      status: 'paused',
      dueDate: yesterdayDate,
      isMissed: true,
      subtasks: [
        { id: 'sub_bio_1', title: 'Skim chapter headings and summary box', estimatedMinutes: 5, completed: true },
        { id: 'sub_bio_2', title: 'Read glycolysis & Krebs cycle overview', estimatedMinutes: 12, completed: false },
        { id: 'sub_bio_3', title: 'Write 3 seminar discussion questions', estimatedMinutes: 8, completed: false },
      ],
      notes: 'Stopped right after finishing the summary box on page 94.',
      nextAction: 'Read glycolysis & Krebs cycle overview (12 min).',
      elapsedSeconds: 320,
      skippedCount: 0,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_desk_reset',
      title: 'Clear water bottles and notebooks off desk',
      description: 'A quick 5-minute physical reset to make space for studying.',
      category: 'Personal',
      priority: 'low',
      estimatedMinutes: 5,
      perceivedDifficulty: 'easy',
      energyRequired: 'low',
      suggestedFocus: 'scattered',
      status: 'todo',
      subtasks: [],
      notes: '',
      nextAction: 'Take cups to the kitchen first.',
      elapsedSeconds: 0,
      skippedCount: 0,
      createdAt: iso,
      updatedAt: iso,
    },
  ];
}

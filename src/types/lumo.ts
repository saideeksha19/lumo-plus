export type EnergyLevel = 'low' | 'medium' | 'high';
export type FocusLevel = 'scattered' | 'moderate' | 'deep';
export type AvailableMinutes = 5 | 15 | 30 | 60;
export type StartingDifficulty = 'easy' | 'manageable' | 'overwhelming';

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskCategory = 'Study' | 'Work' | 'Personal' | 'Admin' | 'Health' | 'Creative';
export type TaskStatus = 'todo' | 'in_progress' | 'paused' | 'completed' | 'deferred';

export interface Subtask {
  id: string;
  title: string;
  estimatedMinutes: number;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  estimatedMinutes: number;
  perceivedDifficulty: StartingDifficulty;
  energyRequired: EnergyLevel;
  suggestedFocus: FocusLevel;
  status: TaskStatus;
  dueDate?: string; // YYYY-MM-DD
  isMissed?: boolean;
  subtasks: Subtask[];
  notes: string;
  nextAction: string;
  elapsedSeconds: number;
  skippedCount: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface CapacityCheckIn {
  id: string;
  energy: EnergyLevel;
  focus: FocusLevel;
  availableMinutes: AvailableMinutes;
  startingDifficulty: StartingDifficulty;
  timestamp: string;
}

export interface AccessibilitySettings {
  textSize: 'standard' | 'large' | 'xlarge';
  highContrast: boolean;
  reducedMotion: boolean;
  dyslexiaFont: boolean;
  lowStimulation: boolean;
  preferOneThingDefault: boolean;
}

export type AdaptiveMode = 'one_thing' | 'manageable_trio' | 'deep_focus';

export interface RecommendedTask {
  task: Task;
  score: number;
  fitLabel:
    | 'Best fit right now'
    | 'Urgent priority'
    | 'Gentle start'
    | 'Deep focus match'
    | 'Ready to resume'
    | 'Chosen by you';
  reasons: string[];
}

export interface AdaptivePlan {
  mode: AdaptiveMode;
  modeTitle: string;
  modeSubtitle: string;
  paceNote: string;
  recommended: RecommendedTask[];
  remaining: Task[];
  deferred: Task[];
  urgentCountInLowCapacity: number;
}

export interface CapacitySwitchSummary {
  id: string;
  timestamp: string;
  from: CapacityCheckIn | null;
  to: CapacityCheckIn;
  deferredTaskTitles: string[];
  protectedUrgentTitles: string[];
  preservedActiveTaskTitle: string | null;
  explanation: string;
}

export interface ActivityEvent {
  id: string;
  type: 'completed' | 'paused' | 'started' | 'check_in' | 'capacity_switch' | 'brain_dump' | 'made_smaller' | 'reality_reset';
  title: string;
  detail: string;
  timestamp: string;
}

export type AppPage =
  | 'home'
  | 'onboarding'
  | 'dashboard'
  | 'brain_dump'
  | 'task_detail'
  | 'focus'
  | 'check_in'
  | 'history'
  | 'accessibility';

export interface BrainDumpDraftTask {
  tempId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  estimatedMinutes: number;
  perceivedDifficulty: StartingDifficulty;
  energyRequired: EnergyLevel;
  suggestedFocus: FocusLevel;
  dueDate?: string;
  selected: boolean;
}

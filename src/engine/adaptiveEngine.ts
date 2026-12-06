import {
  AccessibilitySettings,
  AdaptiveMode,
  AdaptivePlan,
  CapacityCheckIn,
  CapacitySwitchSummary,
  RecommendedTask,
  Task,
} from '../types/lumo';

export function determineAdaptiveMode(
  capacity: CapacityCheckIn,
  preferences: AccessibilitySettings
): AdaptiveMode {
  if (preferences.preferOneThingDefault) {
    return 'one_thing';
  }
  if (
    capacity.energy === 'low' ||
    capacity.availableMinutes <= 5 ||
    (capacity.startingDifficulty === 'overwhelming' && capacity.focus === 'scattered')
  ) {
    return 'one_thing';
  }
  if (capacity.energy === 'high' && capacity.focus === 'deep' && capacity.availableMinutes >= 30) {
    return 'deep_focus';
  }
  return 'manageable_trio';
}

export function getRemainingMinutes(task: Task): number {
  if (task.subtasks.length === 0) {
    return task.estimatedMinutes;
  }
  const incomplete = task.subtasks.filter((s) => !s.completed);
  if (incomplete.length === 0) {
    return Math.max(2, Math.round(task.estimatedMinutes * 0.2));
  }
  return incomplete.reduce((sum, s) => sum + s.estimatedMinutes, 0);
}

export function getEffectiveStepMinutes(task: Task): number {
  const nextSubtask = task.subtasks.find((s) => !s.completed);
  if (nextSubtask) {
    return nextSubtask.estimatedMinutes;
  }
  return getRemainingMinutes(task);
}

export function canFitInTimeWindow(task: Task, availableMinutes: number): boolean {
  if (task.priority === 'urgent') return true;
  const stepMin = getEffectiveStepMinutes(task);
  if (availableMinutes <= 5) return stepMin <= 8;
  if (availableMinutes <= 15) return stepMin <= 22;
  if (availableMinutes <= 30) return stepMin <= 45;
  return stepMin <= 90;
}

function getEffectiveDifficulty(task: Task): Task['perceivedDifficulty'] {
  if (task.subtasks.length > 0) {
    const incompleteCount = task.subtasks.filter((s) => !s.completed).length;
    if (incompleteCount > 0 && task.perceivedDifficulty === 'overwhelming') {
      return 'manageable';
    }
  }
  return task.perceivedDifficulty;
}

export function scoreTaskForCapacity(
  task: Task,
  capacity: CapacityCheckIn,
  lastActiveTaskId: string | null,
  pinnedTaskId: string | null = null
): RecommendedTask {
  let score = 0;
  const reasons: string[] = [];
  const remainingMinutes = getRemainingMinutes(task);
  const stepMinutes = getEffectiveStepMinutes(task);
  const effectiveDifficulty = getEffectiveDifficulty(task);
  const nextSubtask = task.subtasks.find((s) => !s.completed);
  const isPinned = pinnedTaskId === task.id;

  if (isPinned) {
    score += 500;
    reasons.push('Pinned by you — overriding automatic ranking');
  }

  // 1. Urgency stays visible even at low capacity
  if (task.priority === 'urgent') {
    score += 48;
    reasons.push(
      capacity.energy === 'low'
        ? 'Urgent priority kept visible despite low energy'
        : 'Urgent priority needs timely attention'
    );
  } else if (task.priority === 'high') {
    score += 24;
  } else if (task.priority === 'medium') {
    score += 12;
  } else {
    score += 4;
  }

  // 2. Resume continuity bonus
  if (task.id === lastActiveTaskId && (task.status === 'paused' || task.status === 'in_progress')) {
    score += 22;
    reasons.push('Already in progress with saved context ready to resume');
  } else if (task.status === 'paused') {
    score += 14;
    reasons.push('Paused earlier — pick up from your saved note');
  }

  // 3. Time fit (using next micro-step if broken down!)
  if (stepMinutes <= capacity.availableMinutes) {
    score += 30;
    if (nextSubtask && remainingMinutes > capacity.availableMinutes) {
      reasons.push(
        `Next micro-step (${nextSubtask.estimatedMinutes} min) fits your ${capacity.availableMinutes}-min window`
      );
    } else {
      reasons.push(`Fits comfortably within your ${capacity.availableMinutes}-min window`);
    }
  } else if (canFitInTimeWindow(task, capacity.availableMinutes)) {
    score += 8;
    reasons.push(`Can make solid progress within ${capacity.availableMinutes} min`);
  } else {
    score -= 45;
    reasons.push(
      `Needs ~${stepMinutes} min (exceeds ${capacity.availableMinutes}-min window — Make It Smaller to fit)`
    );
  }

  // 4. Energy alignment
  if (capacity.energy === 'low') {
    if (task.energyRequired === 'low') {
      score += 26;
      reasons.push('Low energy demand matches your current pace');
    } else if (task.energyRequired === 'medium') {
      score += 2;
    } else {
      score -= 24;
    }
  } else if (capacity.energy === 'medium') {
    if (task.energyRequired === 'medium') {
      score += 18;
      reasons.push('Balanced effort for steady medium energy');
    } else if (task.energyRequired === 'low') {
      score += 12;
      reasons.push('Quick, manageable win');
    } else {
      score += 2;
    }
  } else {
    // high energy
    if (task.energyRequired === 'high') {
      score += 28;
      reasons.push('Strong match for high energy while momentum is available');
    } else if (task.energyRequired === 'medium') {
      score += 14;
    } else {
      score += 0;
    }
  }

  // 5. Focus alignment
  if (capacity.focus === 'scattered') {
    if (task.suggestedFocus === 'scattered' || stepMinutes <= 15) {
      score += 24;
      reasons.push('Short, structured action suited to scattered focus');
    } else if (task.suggestedFocus === 'deep' && !nextSubtask) {
      score -= 22;
    }
  } else if (capacity.focus === 'moderate') {
    if (task.suggestedFocus === 'moderate') {
      score += 15;
    } else if (task.suggestedFocus === 'scattered') {
      score += 10;
    }
  } else {
    // deep focus
    if (task.suggestedFocus === 'deep') {
      score += 32;
      reasons.push('Prioritized for uninterrupted deep focus');
    } else if (task.suggestedFocus === 'moderate') {
      score += 10;
    } else {
      score -= 10;
    }
  }

  // 6. Starting difficulty & micro-step relief
  if (capacity.startingDifficulty === 'overwhelming') {
    if (effectiveDifficulty === 'easy' || Boolean(nextSubtask)) {
      score += 24;
      reasons.push(
        nextSubtask
          ? `Broken into ${task.subtasks.length} micro-steps so starting feels lighter`
          : 'Gentle, low-friction starting point'
      );
    } else if (effectiveDifficulty === 'overwhelming') {
      score -= 24;
    }
  } else if (capacity.startingDifficulty === 'easy') {
    if (task.priority === 'high' || effectiveDifficulty === 'overwhelming') {
      score += 12;
    }
  }

  // 7. Meaningful skip rotation so skipping immediately surfaces another option
  if (task.skippedCount > 0 && !isPinned) {
    score -= task.skippedCount * 55;
  }

  let fitLabel: RecommendedTask['fitLabel'] = 'Best fit right now';
  if (isPinned) {
    fitLabel = 'Chosen by you';
  } else if (task.id === lastActiveTaskId && (task.status === 'paused' || task.status === 'in_progress')) {
    fitLabel = 'Ready to resume';
  } else if (task.priority === 'urgent') {
    fitLabel = 'Urgent priority';
  } else if (capacity.energy === 'high' && capacity.focus === 'deep' && task.suggestedFocus === 'deep') {
    fitLabel = 'Deep focus match';
  } else if (capacity.energy === 'low' || capacity.startingDifficulty === 'overwhelming') {
    fitLabel = 'Gentle start';
  }

  const uniqueReasons = Array.from(new Set(reasons)).slice(0, 3);
  if (uniqueReasons.length === 0) {
    uniqueReasons.push('Balanced fit for your current energy, focus, and time window');
  }

  return {
    task,
    score,
    fitLabel,
    reasons: uniqueReasons,
  };
}

export function buildAdaptivePlan(
  tasks: Task[],
  capacity: CapacityCheckIn,
  preferences: AccessibilitySettings,
  lastActiveTaskId: string | null,
  pinnedTaskId: string | null = null
): AdaptivePlan {
  const mode = determineAdaptiveMode(capacity, preferences);
  const activePool = tasks.filter(
    (t) => t.status === 'todo' || t.status === 'in_progress' || t.status === 'paused'
  );
  const deferredPool = tasks.filter((t) => t.status === 'deferred');

  const scored = activePool
    .map((task) => scoreTaskForCapacity(task, capacity, lastActiveTaskId, pinnedTaskId))
    .sort((a, b) => b.score - a.score);

  const maxVisible = mode === 'one_thing' ? 1 : mode === 'manageable_trio' ? 3 : 4;

  // Enforce time-window feasibility for non-urgent, non-pinned tasks
  const feasibleScored = scored.filter(
    (item) =>
      item.task.id === pinnedTaskId ||
      item.task.priority === 'urgent' ||
      canFitInTimeWindow(item.task, capacity.availableMinutes)
  );

  // If no tasks fit the strict time window, fall back gracefully to the best-scoring option(s)
  const recommendationPool = feasibleScored.length > 0 ? feasibleScored : scored;

  const urgentItems = recommendationPool.filter((item) => item.task.priority === 'urgent');
  const pinnedItems = recommendationPool.filter(
    (item) => item.task.id === pinnedTaskId && item.task.priority !== 'urgent'
  );
  const regularItems = recommendationPool.filter(
    (item) => item.task.priority !== 'urgent' && item.task.id !== pinnedTaskId
  );

  let recommended: RecommendedTask[] = [];
  if (mode === 'one_thing') {
    recommended = recommendationPool.slice(0, 1);
  } else if (mode === 'deep_focus') {
    // In Deep Focus, keep pinned & urgent visible while prioritizing deep work tasks
    recommended = [...pinnedItems, ...urgentItems, ...regularItems].slice(0, maxVisible);
    recommended.sort((a, b) => b.score - a.score);
  } else {
    recommended = [...pinnedItems, ...urgentItems, ...regularItems].slice(0, maxVisible);
    recommended.sort((a, b) => b.score - a.score);
  }

  const recommendedIds = new Set(recommended.map((r) => r.task.id));
  const remaining = scored
    .filter((item) => !recommendedIds.has(item.task.id))
    .map((item) => item.task);

  const urgentCountInLowCapacity =
    capacity.energy === 'low'
      ? activePool.filter((t) => t.priority === 'urgent').length
      : 0;

  let modeTitle = 'Manageable Trio';
  let modeSubtitle = 'Showing up to 3 balanced tasks matched to your current capacity.';
  if (mode === 'one_thing') {
    modeTitle = 'One Thing Mode';
    modeSubtitle =
      'Your workspace is simplified to a single achievable step so nothing crowds your attention.';
  } else if (mode === 'deep_focus') {
    modeTitle = 'Deep Focus Queue';
    modeSubtitle =
      'High energy and deep focus detected. Prioritizing meaningful, high-impact work first.';
  }

  const paceNote =
    'Pacing guidance is based on your self-reported capacity to support calmer planning—not a clinical or medical assessment.';

  return {
    mode,
    modeTitle,
    modeSubtitle,
    paceNote,
    recommended,
    remaining,
    deferred: deferredPool,
    urgentCountInLowCapacity,
  };
}

export function applyCapacitySwitch(
  tasks: Task[],
  previousCapacity: CapacityCheckIn | null,
  nextCapacity: CapacityCheckIn,
  lastActiveTaskId: string | null
): { updatedTasks: Task[]; summary: CapacitySwitchSummary } {
  const now = new Date().toISOString();
  const deferredTaskTitles: string[] = [];
  const protectedUrgentTitles: string[] = [];
  let preservedActiveTaskTitle: string | null = null;

  const isLowCapacity =
    nextCapacity.energy === 'low' ||
    nextCapacity.availableMinutes <= 15 ||
    nextCapacity.startingDifficulty === 'overwhelming';

  const updatedTasks = tasks.map((task) => {
    if (task.status === 'completed') {
      return task;
    }

    // Preserve active / paused context
    if (task.id === lastActiveTaskId && (task.status === 'in_progress' || task.status === 'paused')) {
      preservedActiveTaskTitle = task.title;
      if (task.status === 'in_progress') {
        return { ...task, status: 'paused' as const, updatedAt: now };
      }
      return task;
    }

    // Protect urgent deadlines
    if (task.priority === 'urgent') {
      protectedUrgentTitles.push(task.title);
      if (task.status === 'deferred') {
        return { ...task, status: 'todo' as const, updatedAt: now };
      }
      return task;
    }

    // If capacity dropped, gently defer heavy non-urgent tasks that don't fit right now
    if (isLowCapacity && task.status === 'todo') {
      const stepMin = getEffectiveStepMinutes(task);
      const isHeavy =
        task.energyRequired === 'high' ||
        (!canFitInTimeWindow(task, nextCapacity.availableMinutes) && task.subtasks.length === 0) ||
        stepMin > nextCapacity.availableMinutes * 2;

      if (isHeavy) {
        deferredTaskTitles.push(task.title);
        return { ...task, status: 'deferred' as const, updatedAt: now };
      }
    }

    // If capacity increased to high/medium with more time, bring back deferred tasks into todo
    if (!isLowCapacity && nextCapacity.energy === 'high' && task.status === 'deferred') {
      return { ...task, status: 'todo' as const, updatedAt: now };
    }

    return task;
  });

  const energyShift = previousCapacity
    ? `${previousCapacity.energy} to ${nextCapacity.energy} energy`
    : `${nextCapacity.energy} energy`;

  const modeLabel =
    nextCapacity.energy === 'low' || nextCapacity.availableMinutes <= 5
      ? 'One Thing Mode'
      : nextCapacity.energy === 'high' && nextCapacity.focus === 'deep'
        ? 'Deep Focus Queue'
        : 'Manageable Trio';

  const parts: string[] = [
    `Adapted to ${energyShift}, ${nextCapacity.focus} focus, and ${nextCapacity.availableMinutes} min (${modeLabel}).`,
  ];
  if (deferredTaskTitles.length > 0) {
    parts.push(
      `Gently set aside ${deferredTaskTitles.length} heavier non-urgent ${
        deferredTaskTitles.length === 1 ? 'task' : 'tasks'
      } for later.`
    );
  }
  if (protectedUrgentTitles.length > 0) {
    parts.push(
      `Kept ${protectedUrgentTitles.length} urgent ${
        protectedUrgentTitles.length === 1 ? 'task' : 'tasks'
      } visible.`
    );
  }
  if (preservedActiveTaskTitle) {
    parts.push(`Preserved your progress and notes on "${preservedActiveTaskTitle}".`);
  }

  return {
    updatedTasks,
    summary: {
      id: `switch_${Date.now()}`,
      timestamp: now,
      from: previousCapacity,
      to: nextCapacity,
      deferredTaskTitles,
      protectedUrgentTitles,
      preservedActiveTaskTitle,
      explanation: parts.join(' '),
    },
  };
}

export function getMissedOrSlippedTasks(tasks: Task[]): Task[] {
  const today = new Date().toISOString().slice(0, 10);
  return tasks.filter((t) => {
    if (t.status === 'completed') return false;
    if (t.isMissed) return true;
    if (t.status === 'deferred') return true;
    if (t.dueDate && t.dueDate < today) return true;
    if (t.skippedCount >= 2) return true;
    return false;
  });
}

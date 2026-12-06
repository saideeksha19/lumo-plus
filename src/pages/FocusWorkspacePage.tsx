import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRightLeft,
  Check,
  CheckCircle2,
  Loader2,
  Pause,
  Play,
  Scissors,
} from 'lucide-react';
import {
  Bookmark,
  JournalButton,
  PaperCard,
} from '../components/journal/JournalPrimitives';
import { generateMicroSteps } from '../services/aiService';
import { AccessibilitySettings, CapacityCheckIn, Subtask, Task } from '../types/lumo';

interface FocusWorkspacePageProps {
  task: Task | null;
  capacity: CapacityCheckIn;
  accessibility: AccessibilitySettings;
  onUpdateTask: (taskId: string, patch: Partial<Task>) => void;
  onIncrementSecond: (taskId: string) => void;
  onPauseTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onBackToDashboard: () => void;
  onCapacitySwitch: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusWorkspacePage: React.FC<FocusWorkspacePageProps> = ({
  task,
  capacity,
  accessibility,
  onUpdateTask,
  onIncrementSecond,
  onPauseTask,
  onCompleteTask,
  onBackToDashboard,
  onCapacitySwitch,
}) => {
  const [timerRunning, setTimerRunning] = useState(false);
  const [breakingDown, setBreakingDown] = useState(false);
  const [breakdownNotice, setBreakdownNotice] = useState<string | null>(null);
  const taskId = task?.id ?? null;

  useEffect(() => {
    if (!taskId || !timerRunning) return;
    const interval = window.setInterval(() => {
      onIncrementSecond(taskId);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [taskId, timerRunning, onIncrementSecond]);

  if (!task) {
    return (
      <PaperCard ruled className="max-w-2xl mx-auto p-8 text-center space-y-4">
        <h1 className="font-journal-display text-3xl font-semibold text-[var(--text-primary)]">
          No active task yet
        </h1>
        <p className="font-journal-serif text-sm text-[var(--text-secondary)]">
          Pick any recommended task from your dashboard to enter a quiet, distraction-free focus
          sheet.
        </p>
        <div>
          <JournalButton variant="leather" onClick={onBackToDashboard}>
            Go to Dashboard
          </JournalButton>
        </div>
      </PaperCard>
    );
  }

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const nextIncompleteSubtask = task.subtasks.find((s) => !s.completed);
  const hasSavedResumeContext =
    task.elapsedSeconds > 0 || task.notes.trim().length > 0 || completedSubtasks > 0;

  const handleToggleSubtask = (subtaskId: string) => {
    const updated: Subtask[] = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    const nextPending = updated.find((s) => !s.completed);
    onUpdateTask(task.id, {
      subtasks: updated,
      nextAction: nextPending ? nextPending.title : 'Ready for final review and completion',
    });
  };

  const handleMakeSmallerHere = async () => {
    setBreakingDown(true);
    setBreakdownNotice(null);
    const res = await generateMicroSteps({
      title: task.title,
      description: task.description,
      notes: task.notes,
      capacity,
    });
    setBreakingDown(false);
    const merged = [...task.subtasks, ...res.subtasks];
    onUpdateTask(task.id, {
      subtasks: merged,
      nextAction: merged.find((s) => !s.completed)?.title ?? task.nextAction,
    });
    setBreakdownNotice(
      res.source === 'gemini'
        ? 'Generated gentle micro-steps with Gemini AI.'
        : res.notice ?? 'Generated local deterministic micro-steps.'
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <JournalButton
          variant="ghost"
          size="sm"
          onClick={() => {
            setTimerRunning(false);
            onPauseTask(task.id);
          }}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Save & back to Dashboard</span>
        </JournalButton>

        <JournalButton
          variant="parchment"
          size="sm"
          onClick={() => {
            setTimerRunning(false);
            onCapacitySwitch();
          }}
        >
          <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>My capacity changed</span>
        </JournalButton>
      </div>

      {/* Pick Up Where I Left Off Resume Briefing */}
      {hasSavedResumeContext && (
        <PaperCard
          ariaLabel="Resume briefing"
          className="!p-4 sm:!p-5 !bg-[var(--bg-peach)] space-y-1.5"
        >
          <Bookmark label="Pick up where you left off" />
          <p className="font-journal-serif text-sm text-[var(--text-primary)]">
            {completedSubtasks > 0
              ? `${completedSubtasks} of ${task.subtasks.length} steps complete. `
              : ''}
            Next step:{' '}
            <strong>
              {task.nextAction || nextIncompleteSubtask?.title || 'Continue your saved notes below'}
            </strong>
          </p>
        </PaperCard>
      )}

      {/* Main Focal Ruled Sheet */}
      <PaperCard elevated ruled className="p-6 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
          <div className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            {task.category} · {task.priority} priority · {task.estimatedMinutes} min estimate
          </div>

          {!accessibility.lowStimulation && (
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tabular text-sm font-semibold px-2.5 py-1 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)]">
                {formatDuration(task.elapsedSeconds)}
              </span>
              <JournalButton
                type="button"
                variant="parchment"
                size="sm"
                onClick={() => setTimerRunning(!timerRunning)}
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pause timer</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Start gentle timer</span>
                  </>
                )}
              </JournalButton>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="font-journal-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight headline-balance">
            {task.title}
          </h1>
          {task.description && (
            <p className="font-journal-serif text-base text-[var(--text-secondary)] leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        {/* Subtasks Checklist */}
        <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
              Micro-steps{' '}
              {task.subtasks.length > 0 ? `(${completedSubtasks}/${task.subtasks.length})` : ''}
            </h2>
            <JournalButton
              type="button"
              variant="parchment"
              size="sm"
              onClick={handleMakeSmallerHere}
              disabled={breakingDown}
              className="!bg-[var(--bg-peach)]"
            >
              {breakingDown ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>Breaking down...</span>
                </>
              ) : (
                <>
                  <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{task.subtasks.length > 0 ? 'Break down further' : 'Make It Smaller'}</span>
                </>
              )}
            </JournalButton>
          </div>

          {breakdownNotice && (
            <p className="text-xs font-journal-sans text-[var(--text-secondary)]">
              {breakdownNotice}
            </p>
          )}

          {task.subtasks.length > 0 ? (
            <ul className="space-y-2">
              {task.subtasks.map((sub) => (
                <li key={sub.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={sub.completed}
                    onClick={() => handleToggleSubtask(sub.id)}
                    className={`w-full text-left p-3.5 rounded-sm border flex items-center justify-between gap-3 transition-colors min-h-[48px] ${
                      sub.completed
                        ? 'bg-[var(--bg-subtle)]/80 border-[var(--border-hairline)] text-[var(--text-muted)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-xs border flex items-center justify-center shrink-0 ${
                          sub.completed
                            ? 'bg-[#513521] border-[#302016] text-[#f5ebd8]'
                            : 'bg-[#fffdf8] border-[#513521]/65'
                        }`}
                      >
                        {sub.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                      </span>
                      <span
                        className={`font-journal-serif ${
                          sub.completed ? 'line-through' : 'font-medium'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs text-[var(--text-secondary)] shrink-0">
                      {sub.estimatedMinutes} min
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-journal-serif text-sm text-[var(--text-secondary)]">
              Still feels big? Click &ldquo;Make It Smaller&rdquo; to split this into 2–10 minute
              micro-steps.
            </p>
          )}
        </div>

        {/* Saved Context & Next Action Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-hairline)]">
          <div className="space-y-1.5">
            <label
              htmlFor="focus-next-action"
              className="block text-xs font-journal-sans font-semibold text-[var(--text-secondary)]"
            >
              Next tiny action (saved if you pause)
            </label>
            <input
              id="focus-next-action"
              type="text"
              value={task.nextAction}
              onChange={(e) => onUpdateTask(task.id, { nextAction: e.target.value })}
              placeholder="e.g., Write slide 2 bullet points"
              className="w-full rounded-sm journal-paper-input px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="focus-notes"
              className="block text-xs font-journal-sans font-semibold text-[var(--text-secondary)]"
            >
              Working notes
            </label>
            <textarea
              id="focus-notes"
              rows={2}
              value={task.notes}
              onChange={(e) => onUpdateTask(task.id, { notes: e.target.value })}
              placeholder="Jot down where you stopped or links you need..."
              className="w-full rounded-sm journal-paper-input px-3.5 py-2.5 text-sm font-journal-serif"
            />
          </div>
        </div>

        {/* Workspace Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <JournalButton
            type="button"
            variant="parchment"
            size="lg"
            onClick={() => {
              setTimerRunning(false);
              onPauseTask(task.id);
            }}
          >
            <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Pause & Save Context</span>
          </JournalButton>

          <JournalButton
            type="button"
            variant="leather"
            size="lg"
            onClick={() => {
              setTimerRunning(false);
              onCompleteTask(task.id);
            }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Complete Task</span>
          </JournalButton>
        </div>
      </PaperCard>
    </div>
  );
};

import React from 'react';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import {
  JournalButton,
  JournalHeader,
  JournalProgress,
  PaperCard,
} from '../components/journal/JournalPrimitives';
import { getMissedOrSlippedTasks, getRemainingMinutes } from '../engine/adaptiveEngine';
import { ActivityEvent, CapacityCheckIn, Task } from '../types/lumo';

interface HistoryPageProps {
  tasks: Task[];
  checkIns: CapacityCheckIn[];
  events: ActivityEvent[];
  onReopenTask: (taskId: string) => void;
  onRealityAction: (taskId: string, action: 'keep' | 'defer' | 'remove') => void;
  onOpenTaskDetail: (taskId: string, autoBreak?: boolean) => void;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  tasks,
  checkIns,
  events,
  onReopenTask,
  onRealityAction,
  onOpenTaskDetail,
}) => {
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const completedSubtasksCount = tasks.reduce(
    (sum, t) => sum + t.subtasks.filter((s) => s.completed).length,
    0
  );
  const missedTasks = getMissedOrSlippedTasks(tasks);

  return (
    <div className="space-y-8 max-w-4xl">
      <JournalHeader
        kicker="Folio V · Progress Ledger"
        title="Every small step counts."
        subtitle="Track completed tasks, micro-steps finished, and how your capacity shifted through the day—without streaks or guilt."
        handwrittenNote="Honest progress over rigid perfection."
      />

      {/* Summary Index Cards */}
      <section aria-label="Progress summary" className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <PaperCard className="!p-5 space-y-1">
            <div className="text-xs font-journal-sans text-[var(--text-muted)]">
              Tasks completed
            </div>
            <div className="text-3xl font-journal-display font-semibold text-[var(--text-primary)] font-mono-tabular">
              {completedTasks.length}
            </div>
          </PaperCard>
          <PaperCard className="!p-5 space-y-1">
            <div className="text-xs font-journal-sans text-[var(--text-muted)]">
              Micro-steps checked
            </div>
            <div className="text-3xl font-journal-display font-semibold text-[var(--text-primary)] font-mono-tabular">
              {completedSubtasksCount}
            </div>
          </PaperCard>
          <PaperCard className="!p-5 space-y-1">
            <div className="text-xs font-journal-sans text-[var(--text-muted)]">
              Check-ins logged
            </div>
            <div className="text-3xl font-journal-display font-semibold text-[var(--text-primary)] font-mono-tabular">
              {checkIns.length}
            </div>
          </PaperCard>
          <PaperCard className="!p-5 space-y-1">
            <div className="text-xs font-journal-sans text-[var(--text-muted)]">
              Shifted for Reality Mode
            </div>
            <div className="text-3xl font-journal-display font-semibold text-[var(--text-primary)] font-mono-tabular">
              {missedTasks.length}
            </div>
          </PaperCard>
        </div>

        {tasks.length > 0 && (
          <PaperCard className="!p-4">
            <JournalProgress
              value={completedTasks.length}
              max={tasks.length}
              label="Overall notebook completion"
            />
          </PaperCard>
        )}
      </section>

      {/* Reality Mode Full Panel */}
      <section aria-label="Reality Mode schedule recovery" className="space-y-3">
        <div className="space-y-1">
          <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
            Reality Mode · Flexible Recovery
          </h2>
          <p className="font-journal-serif text-sm text-[var(--text-secondary)]">
            Tasks that slipped past an earlier plan or were deferred when capacity dipped. Keep,
            shrink, defer, or let go cleanly.
          </p>
        </div>

        {missedTasks.length === 0 ? (
          <PaperCard className="!p-5 font-journal-serif text-sm text-[var(--text-secondary)]">
            No missed or deferred tasks right now. Everything on your plate is current.
          </PaperCard>
        ) : (
          <div className="rounded-sm journal-paper-card divide-y divide-[var(--border-hairline)]">
            {missedTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                    {task.category} · {task.priority} priority · {getRemainingMinutes(task)} min
                  </div>
                  <div className="font-journal-serif font-medium text-base text-[var(--text-primary)]">
                    {task.title}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <JournalButton
                    variant="leather"
                    size="sm"
                    onClick={() => onRealityAction(task.id, 'keep')}
                  >
                    Keep for today
                  </JournalButton>
                  <JournalButton
                    variant="parchment"
                    size="sm"
                    onClick={() => onOpenTaskDetail(task.id, true)}
                  >
                    Make It Smaller
                  </JournalButton>
                  <JournalButton
                    variant="ghost"
                    size="sm"
                    onClick={() => onRealityAction(task.id, 'defer')}
                  >
                    Defer
                  </JournalButton>
                  <button
                    type="button"
                    onClick={() => onRealityAction(task.id, 'remove')}
                    aria-label={`Remove ${task.title}`}
                    className="p-2 rounded-sm text-[var(--text-muted)] hover:text-[#8c2a22] min-h-[38px] min-w-[38px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Tasks with Ink Stamp */}
      <section aria-label="Completed tasks" className="space-y-3">
        <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
          Completed tasks ({completedTasks.length})
        </h2>
        {completedTasks.length === 0 ? (
          <PaperCard className="!p-5 font-journal-serif text-sm text-[var(--text-secondary)]">
            Completed tasks will appear here so you can see real progress at your own pace.
          </PaperCard>
        ) : (
          <div className="rounded-sm journal-paper-card divide-y divide-[var(--border-hairline)]">
            {completedTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 sm:px-5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <CheckCircle2
                    className="w-5 h-5 text-[var(--journal-olive-dark)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-journal-serif font-medium text-sm sm:text-base text-[var(--text-primary)]">
                        {task.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-xs border border-[var(--journal-olive-dark)]/55 font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--journal-olive-dark)] font-semibold">
                        Completed
                      </span>
                    </div>
                    <div className="text-xs font-journal-sans text-[var(--text-secondary)]">
                      {task.category} · Completed{' '}
                      {task.completedAt ? formatTime(task.completedAt) : 'recently'}
                    </div>
                  </div>
                </div>
                <JournalButton
                  variant="parchment"
                  size="sm"
                  onClick={() => onReopenTask(task.id)}
                  className="shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reopen</span>
                </JournalButton>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Activity & Check-In Log */}
      <section aria-label="Recent capacity and activity log" className="space-y-3">
        <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
          Recent activity
        </h2>
        {events.length === 0 ? (
          <PaperCard className="!p-5 font-journal-serif text-sm text-[var(--text-secondary)]">
            Your check-ins, capacity switches, and task milestones will appear here.
          </PaperCard>
        ) : (
          <div className="rounded-sm journal-paper-card divide-y divide-[var(--border-hairline)]">
            {events.slice(0, 20).map((ev) => (
              <div
                key={ev.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
              >
                <div>
                  <div className="font-journal-serif text-sm font-medium text-[var(--text-primary)]">
                    {ev.title}
                  </div>
                  <div className="text-xs font-journal-sans text-[var(--text-secondary)]">
                    {ev.detail}
                  </div>
                </div>
                <span className="font-mono-tabular text-xs text-[var(--text-muted)] shrink-0">
                  {formatTime(ev.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

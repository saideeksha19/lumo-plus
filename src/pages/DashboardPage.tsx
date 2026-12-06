import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Scissors,
  SkipForward,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getMissedOrSlippedTasks, getRemainingMinutes } from '../engine/adaptiveEngine';
import {
  Bookmark,
  JournalButton,
  JournalHeader,
  JournalProgress,
  PaperCard,
  PaperCheckbox,
  StickyNote,
} from '../components/journal/JournalPrimitives';
import {
  AccessibilitySettings,
  AdaptivePlan,
  CapacityCheckIn,
  CapacitySwitchSummary,
  RecommendedTask,
  Task,
  TaskPriority,
} from '../types/lumo';

interface DashboardPageProps {
  plan: AdaptivePlan;
  tasks: Task[];
  capacity: CapacityCheckIn;
  accessibility: AccessibilitySettings;
  lastActiveTask: Task | null;
  pinnedTaskId: string | null;
  lastSwitchSummary: CapacitySwitchSummary | null;
  onDismissSwitchSummary: () => void;
  onStartTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onSkipTask: (taskId: string) => void;
  onPinOverride: (taskId: string | null) => void;
  onQuickAddTask: (title: string, minutes: number, priority: TaskPriority) => void;
  onOpenTaskDetail: (taskId: string, autoBreak?: boolean) => void;
  onGoToBrainDump: () => void;
  onOpenCapacitySwitch: () => void;
  onRealityAction: (taskId: string, action: 'keep' | 'defer' | 'remove') => void;
}

function PriorityStamp({ priority }: { priority: Task['priority'] }) {
  if (priority === 'urgent') {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs border border-[#8c2a22]/45 bg-[#f7e5e1] font-mono-tabular text-[11px] uppercase tracking-wider font-semibold text-[#8c2a22]">
        <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>Urgent</span>
      </span>
    );
  }
  if (priority === 'high') {
    return (
      <span className="font-mono-tabular text-[11px] uppercase tracking-wider font-semibold text-[var(--accent-plum)]">
        High priority
      </span>
    );
  }
  if (priority === 'medium') {
    return (
      <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
        Medium
      </span>
    );
  }
  return (
    <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
      Low
    </span>
  );
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  plan,
  tasks,
  capacity,
  accessibility,
  lastActiveTask,
  pinnedTaskId,
  lastSwitchSummary,
  onDismissSwitchSummary,
  onStartTask,
  onCompleteTask,
  onSkipTask,
  onPinOverride,
  onQuickAddTask,
  onOpenTaskDetail,
  onGoToBrainDump,
  onOpenCapacitySwitch,
  onRealityAction,
}) => {
  const [revealRemaining, setRevealRemaining] = useState(false);
  const [realityOpen, setRealityOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickMinutes, setQuickMinutes] = useState(15);
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');

  const missedTasks = getMissedOrSlippedTasks(tasks);
  const completedTodayCount = tasks.filter((t) => t.status === 'completed').length;
  const totalNonDeferred = tasks.filter((t) => t.status !== 'deferred').length;

  const urgentVisibleTasks = tasks.filter(
    (t) =>
      t.priority === 'urgent' &&
      (t.status === 'todo' || t.status === 'in_progress' || t.status === 'paused')
  );

  const upcomingDeadlines = tasks
    .filter(
      (t) =>
        Boolean(t.dueDate) &&
        (t.status === 'todo' || t.status === 'in_progress' || t.status === 'paused')
    )
    .slice(0, 3);

  const isOneThing = plan.mode === 'one_thing';
  const primaryRec: RecommendedTask | undefined = plan.recommended[0];

  const allCategories = ['All', ...Array.from(new Set(plan.remaining.map((t) => t.category)))];
  const activeCategory = allCategories.includes(categoryFilter) ? categoryFilter : 'All';
  const filteredRemaining =
    activeCategory === 'All'
      ? plan.remaining
      : plan.remaining.filter((t) => t.category === activeCategory);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const motionTransition = accessibility.reducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickTitle.trim();
    if (!cleaned) return;
    onQuickAddTask(cleaned, quickMinutes, quickPriority);
    setQuickTitle('');
    setQuickMinutes(15);
    setQuickPriority('medium');
    setQuickAddOpen(false);
  };

  return (
    <div className={isOneThing ? 'space-y-7 max-w-3xl mx-auto' : 'space-y-7'}>
      {/* Capacity Switch Summary Sticky Note */}
      <AnimatePresence>
        {lastSwitchSummary && (
          <motion.div
            initial={accessibility.reducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={motionTransition}
          >
            <StickyNote tilt="left" label="Capacity switch summary">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[var(--accent-plum)] font-semibold">
                    Workspace adapted to your new capacity
                  </div>
                  <p className="font-journal-serif text-sm text-[var(--text-primary)] leading-relaxed">
                    {lastSwitchSummary.explanation}
                  </p>
                  {lastSwitchSummary.deferredTaskTitles.length > 0 && (
                    <p className="font-journal-sans text-xs text-[var(--text-secondary)]">
                      Set aside for later: {lastSwitchSummary.deferredTaskTitles.join(', ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onDismissSwitchSummary}
                  aria-label="Dismiss adaptation summary"
                  className="p-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </StickyNote>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Journal Header */}
      <JournalHeader
        kicker={`${formattedDate} · ${plan.modeTitle} · ${capacity.energy} energy · ${capacity.focus} focus · ${capacity.availableMinutes}m`}
        title={
          isOneThing
            ? 'Just one gentle step right now.'
            : plan.mode === 'deep_focus'
              ? 'Deep focus priorities ready.'
              : 'A calm, manageable plan.'
        }
        subtitle={plan.modeSubtitle}
        actions={
          <>
            <JournalButton
              variant="parchment"
              onClick={() => setQuickAddOpen(!quickAddOpen)}
              aria-expanded={quickAddOpen}
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quick Add</span>
            </JournalButton>

            <JournalButton variant="leather" onClick={onGoToBrainDump}>
              <Brain className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Brain Dump</span>
            </JournalButton>
          </>
        }
      />

      {/* Inline Quick Add Ledger Entry */}
      {quickAddOpen && (
        <PaperCard elevated>
          <form
            onSubmit={handleQuickAddSubmit}
            aria-label="Quick add a single task"
            className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1 space-y-1">
              <label
                htmlFor="quick-task-title"
                className="block text-xs font-journal-sans font-medium text-[var(--text-secondary)]"
              >
                Task title
              </label>
              <input
                id="quick-task-title"
                type="text"
                required
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="e.g., Email professor about office hours"
                className="w-full rounded-sm journal-paper-input px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div className="w-full sm:w-28 space-y-1">
              <label
                htmlFor="quick-task-min"
                className="block text-xs font-journal-sans font-medium text-[var(--text-secondary)]"
              >
                Minutes
              </label>
              <input
                id="quick-task-min"
                type="number"
                min={2}
                max={180}
                value={quickMinutes}
                onChange={(e) =>
                  setQuickMinutes(Math.max(2, Math.min(180, Number(e.target.value) || 10)))
                }
                className="w-full rounded-sm journal-paper-input px-3 py-2.5 text-sm font-mono-tabular min-h-[44px]"
              />
            </div>

            <div className="w-full sm:w-32 space-y-1">
              <label
                htmlFor="quick-task-pri"
                className="block text-xs font-journal-sans font-medium text-[var(--text-secondary)]"
              >
                Priority
              </label>
              <select
                id="quick-task-pri"
                value={quickPriority}
                onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
                className="w-full rounded-sm journal-paper-input px-3 py-2.5 text-sm min-h-[44px]"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <JournalButton type="submit" variant="leather">
                Add Task
              </JournalButton>
              <JournalButton
                type="button"
                variant="ghost"
                onClick={() => setQuickAddOpen(false)}
              >
                Cancel
              </JournalButton>
            </div>
          </form>
        </PaperCard>
      )}

      {/* Compact Daily Progress & Upcoming Deadlines Strip */}
      {totalNonDeferred > 0 && !isOneThing && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PaperCard className="!p-4 flex flex-col justify-center">
            <JournalProgress
              value={completedTodayCount}
              max={totalNonDeferred}
              label="Notebook entries completed"
            />
          </PaperCard>

          <PaperCard className="!p-4 flex flex-col justify-center space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Upcoming dated notes</span>
            </div>
            {upcomingDeadlines.length > 0 ? (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-journal-serif text-[var(--text-primary)]">
                {upcomingDeadlines.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onOpenTaskDetail(t.id)}
                    className="hover:underline underline-offset-4 text-left"
                  >
                    <span className="font-mono-tabular text-[var(--accent-plum)]">{t.dueDate}</span>
                    {' · '}
                    <span>{t.title}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs font-journal-serif text-[var(--text-muted)]">
                No dated deadlines queued right now — work at your own steady rhythm.
              </p>
            )}
          </PaperCard>
        </div>
      )}

      {/* Pick Up Where I Left Off Bookmark Card */}
      {lastActiveTask &&
        lastActiveTask.status !== 'completed' &&
        (!primaryRec || primaryRec.task.id !== lastActiveTask.id) && (
          <PaperCard
            elevated
            ariaLabel="Pick up where you left off"
            className="!bg-[var(--bg-peach)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <Bookmark label="Pick up where you left off" />
              <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)] truncate">
                {lastActiveTask.title}
              </h2>
              <p className="font-journal-serif text-sm text-[var(--text-secondary)]">
                Next saved step:{' '}
                {lastActiveTask.nextAction || lastActiveTask.notes || 'Ready to resume'}
              </p>
            </div>
            <JournalButton
              variant="leather"
              onClick={() => onStartTask(lastActiveTask.id)}
              className="shrink-0"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Resume Context</span>
            </JournalButton>
          </PaperCard>
        )}

      {/* Reality Mode Gentle Prompt (never guilt-based) */}
      {missedTasks.length > 0 && (!isOneThing || realityOpen) && (
        <section
          aria-label="Reality Mode schedule recovery"
          className="rounded-sm journal-paper-card overflow-hidden"
        >
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[var(--journal-olive-dark)] font-semibold">
                Reality Mode · Gentle reset
              </div>
              <p className="font-journal-serif text-sm text-[var(--text-primary)]">
                {missedTasks.length} {missedTasks.length === 1 ? 'task shifted' : 'tasks shifted'}{' '}
                from an earlier plan. Nothing is lost—adjust them without guilt.
              </p>
            </div>
            <JournalButton
              variant="parchment"
              size="sm"
              onClick={() => setRealityOpen(!realityOpen)}
              aria-expanded={realityOpen}
            >
              <span>{realityOpen ? 'Hide Reality Mode' : 'Review Shifted Tasks'}</span>
              {realityOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </JournalButton>
          </div>

          {realityOpen && (
            <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {missedTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg-canvas)]/55"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <PriorityStamp priority={task.priority} />
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{getRemainingMinutes(task)} min</span>
                    </div>
                    <div className="font-journal-serif font-medium text-sm text-[var(--text-primary)]">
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
                      Make smaller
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
                      className="p-2 rounded-sm text-[var(--text-muted)] hover:text-[#8c2a22] min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Empty State */}
      {plan.recommended.length === 0 && plan.remaining.length === 0 && (
        <PaperCard ruled className="p-8 sm:p-12 text-center space-y-4">
          <h2 className="font-journal-display text-3xl font-semibold text-[var(--text-primary)]">
            {completedTodayCount > 0
              ? 'Everything active is complete.'
              : 'Your notebook page is clear and calm.'}
          </h2>
          <p className="font-journal-serif text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            {completedTodayCount > 0
              ? `You completed ${completedTodayCount} ${
                  completedTodayCount === 1 ? 'task' : 'tasks'
                }. Add more whenever you are ready, or take a breather.`
              : 'Dump whatever is on your mind and let LUMO+ match the next small step to your current capacity.'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <JournalButton variant="leather" onClick={onGoToBrainDump}>
              <Brain className="w-4 h-4" aria-hidden="true" />
              <span>Open Brain Dump</span>
            </JournalButton>
            {plan.deferred.length > 0 && (
              <JournalButton variant="parchment" onClick={onOpenCapacitySwitch}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Review {plan.deferred.length} deferred tasks</span>
              </JournalButton>
            )}
          </div>
        </PaperCard>
      )}

      {/* MODE 1: ONE THING MODE */}
      {isOneThing && primaryRec && (
        <section aria-label="One Thing Mode focal task" className="space-y-6">
          <motion.article
            key={primaryRec.task.id}
            initial={accessibility.reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransition}
            className="p-6 sm:p-9 rounded-sm journal-paper-card-elevated cream-page-ruled space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-strong)] font-mono-tabular text-xs font-semibold text-[var(--accent-plum)]">
                  {primaryRec.fitLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-journal-sans">{primaryRec.task.category}</span>
                <span aria-hidden="true">·</span>
                <PriorityStamp priority={primaryRec.task.priority} />
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{getRemainingMinutes(primaryRec.task)} min</span>
              </div>

              {pinnedTaskId === primaryRec.task.id && (
                <button
                  type="button"
                  onClick={() => onPinOverride(null)}
                  className="text-xs font-medium text-[var(--accent-plum)] underline underline-offset-4"
                >
                  Clear override
                </button>
              )}
            </div>

            <div className="flex items-start gap-3.5">
              <div className="pt-1.5">
                <PaperCheckbox
                  checked={false}
                  onToggle={() => onCompleteTask(primaryRec.task.id)}
                  ariaLabel={`Complete ${primaryRec.task.title}`}
                />
              </div>
              <div className="space-y-2.5 min-w-0">
                <h2 className="font-journal-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight headline-balance">
                  {primaryRec.task.title}
                </h2>
                {primaryRec.task.description && (
                  <p className="font-journal-serif text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                    {primaryRec.task.description}
                  </p>
                )}
              </div>
            </div>

            {(primaryRec.task.status === 'paused' || primaryRec.task.id === lastActiveTask?.id) &&
              (primaryRec.task.nextAction || primaryRec.task.notes) && (
                <div className="p-4 rounded-sm bg-[var(--bg-peach)] border border-[var(--border-strong)] space-y-1.5">
                  <Bookmark label="Pick up where you left off" />
                  {primaryRec.task.nextAction && (
                    <div className="font-journal-serif text-base font-medium text-[var(--text-primary)]">
                      Next saved step: {primaryRec.task.nextAction}
                    </div>
                  )}
                  {primaryRec.task.notes && (
                    <div className="font-journal-serif text-xs text-[var(--text-secondary)]">
                      Saved note: {primaryRec.task.notes}
                    </div>
                  )}
                </div>
              )}

            {primaryRec.task.subtasks.length > 0 && (
              <div className="p-4 rounded-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-1.5">
                <div className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  Next micro-step (
                  {primaryRec.task.subtasks.filter((s) => s.completed).length}/
                  {primaryRec.task.subtasks.length} done)
                </div>
                <div className="font-journal-serif text-base font-medium text-[var(--text-primary)]">
                  {primaryRec.task.subtasks.find((s) => !s.completed)?.title ??
                    'All micro-steps checked off — ready to mark complete!'}
                </div>
              </div>
            )}

            <div className="space-y-1.5 pt-1 border-t border-dashed border-[var(--border-hairline)]">
              <div className="font-journal-hand text-lg text-[var(--journal-olive-dark)] pt-1">
                Why LUMO+ picked this for right now:
              </div>
              <ul className="space-y-1 text-sm font-journal-serif text-[var(--text-secondary)]">
                {primaryRec.reasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span aria-hidden="true">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary Accessible Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <JournalButton
                variant="leather"
                size="lg"
                onClick={() => onStartTask(primaryRec.task.id)}
              >
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{primaryRec.task.status === 'paused' ? 'Resume' : 'Start'}</span>
              </JournalButton>

              <JournalButton
                variant="parchment"
                size="lg"
                onClick={() => onCompleteTask(primaryRec.task.id)}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Complete</span>
              </JournalButton>

              <JournalButton
                variant="parchment"
                size="lg"
                onClick={() => onOpenTaskDetail(primaryRec.task.id, true)}
                className="!bg-[var(--bg-peach)]"
              >
                <Scissors className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Make It Smaller</span>
              </JournalButton>

              <JournalButton
                variant="ghost"
                size="lg"
                onClick={() => onSkipTask(primaryRec.task.id)}
              >
                <SkipForward className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Skip for now</span>
              </JournalButton>
            </div>
          </motion.article>

          {/* Keep urgent tasks visible even if another task is primary */}
          {urgentVisibleTasks
            .filter((u) => u.id !== primaryRec.task.id)
            .map((urgentTask) => (
              <PaperCard
                key={urgentTask.id}
                elevated
                className="!p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-l-[#8c2a22]"
              >
                <div className="space-y-0.5">
                  <div className="font-mono-tabular text-[11px] uppercase tracking-wider font-semibold text-[#8c2a22]">
                    Urgent deadline kept visible
                  </div>
                  <div className="font-journal-serif text-sm font-medium text-[var(--text-primary)]">
                    {urgentTask.title}
                  </div>
                </div>
                <JournalButton
                  variant="parchment"
                  size="sm"
                  onClick={() => onStartTask(urgentTask.id)}
                >
                  Open Urgent Task
                </JournalButton>
              </PaperCard>
            ))}

          {/* Reveal remaining tasks & Reality Mode toggle in One Thing Mode */}
          {(plan.remaining.length > 0 || plan.deferred.length > 0 || missedTasks.length > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {plan.remaining.length > 0 || plan.deferred.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setRevealRemaining(!revealRemaining)}
                  aria-expanded={revealRemaining}
                  className="inline-flex items-center gap-2 text-sm font-journal-sans font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 min-h-[40px]"
                >
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {revealRemaining
                      ? 'Hide remaining tasks'
                      : `Reveal remaining tasks (${plan.remaining.length + plan.deferred.length})`}
                  </span>
                </button>
              ) : (
                <span />
              )}

              {missedTasks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRealityOpen(!realityOpen)}
                  aria-expanded={realityOpen}
                  className="text-xs font-journal-sans font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 min-h-[40px]"
                >
                  {realityOpen ? 'Hide Reality Mode' : `Reality Mode (${missedTasks.length})`}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* MODE 2 & 3: MANAGEABLE TRIO OR DEEP FOCUS QUEUE */}
      {!isOneThing && plan.recommended.length > 0 && (
        <section aria-label="Recommended tasks for your capacity" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
              {plan.mode === 'deep_focus'
                ? 'Prioritized deep-work queue'
                : 'Recommended right now'}
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
              Showing {plan.recommended.length} of {plan.recommended.length + plan.remaining.length}{' '}
              active
            </span>
          </div>

          <div
            className={
              plan.mode === 'deep_focus'
                ? 'space-y-4'
                : 'grid grid-cols-1 md:grid-cols-3 gap-4'
            }
          >
            {plan.recommended.map((rec, index) => {
              const { task } = rec;
              const remMin = getRemainingMinutes(task);
              const doneSteps = task.subtasks.filter((s) => s.completed).length;
              const isOverwhelming =
                task.perceivedDifficulty === 'overwhelming' && task.subtasks.length === 0;

              return (
                <motion.article
                  key={task.id}
                  initial={accessibility.reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={motionTransition}
                  className={`p-5 rounded-sm flex flex-col justify-between gap-4 journal-paper-hover ${
                    plan.mode === 'deep_focus' && index === 0
                      ? 'journal-paper-card-elevated cream-page-ruled'
                      : 'journal-paper-card'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="px-1.5 py-0.5 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono-tabular text-[11px] font-semibold text-[var(--accent-plum)]">
                          {rec.fitLabel}
                        </span>
                        <span>{task.category}</span>
                        <PriorityStamp priority={task.priority} />
                        <span className="inline-flex items-center gap-1 font-mono-tabular">
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {remMin}m
                        </span>
                      </div>
                      {pinnedTaskId === task.id && (
                        <button
                          type="button"
                          onClick={() => onPinOverride(null)}
                          className="text-xs underline underline-offset-4 text-[var(--accent-plum)]"
                        >
                          Unpin
                        </button>
                      )}
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="pt-0.5">
                        <PaperCheckbox
                          size="sm"
                          checked={false}
                          onToggle={() => onCompleteTask(task.id)}
                          ariaLabel={`Complete ${task.title}`}
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-journal-display text-xl font-semibold text-[var(--text-primary)] leading-snug">
                          <button
                            type="button"
                            onClick={() => onOpenTaskDetail(task.id)}
                            className="text-left hover:underline underline-offset-4"
                          >
                            {task.title}
                          </button>
                        </h3>
                        {task.description && (
                          <p className="font-journal-serif text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {task.subtasks.length > 0 && (
                      <div className="font-mono-tabular text-xs font-medium text-[var(--accent-plum)]">
                        {doneSteps}/{task.subtasks.length} micro-steps complete
                      </div>
                    )}

                    <div className="pt-2 border-t border-dashed border-[var(--border-hairline)] text-xs font-journal-serif text-[var(--text-secondary)] space-y-0.5">
                      {rec.reasons.slice(0, 2).map((reason, rIdx) => (
                        <div key={rIdx}>• {reason}</div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <JournalButton
                      variant="leather"
                      size="sm"
                      onClick={() => onStartTask(task.id)}
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{task.status === 'paused' ? 'Resume' : 'Start'}</span>
                    </JournalButton>

                    <JournalButton
                      variant="parchment"
                      size="sm"
                      onClick={() => onCompleteTask(task.id)}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Done</span>
                    </JournalButton>

                    <JournalButton
                      variant={isOverwhelming ? 'parchment' : 'ghost'}
                      size="sm"
                      onClick={() => onOpenTaskDetail(task.id, isOverwhelming)}
                      className={isOverwhelming ? '!bg-[var(--bg-peach)]' : ''}
                    >
                      {isOverwhelming ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Make It Smaller</span>
                        </>
                      ) : (
                        <>
                          <span>Steps & Notes</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </>
                      )}
                    </JournalButton>

                    <button
                      type="button"
                      onClick={() => onSkipTask(task.id)}
                      aria-label={`Skip ${task.title} for now`}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm text-xs font-journal-sans font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] min-h-[38px] whitespace-nowrap"
                    >
                      <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Skip</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      )}

      {/* Remaining & Deferred Tasks */}
      {(!isOneThing || revealRemaining) && (plan.remaining.length > 0 || plan.deferred.length > 0) && (
        <section
          aria-label="Other tasks in your workspace"
          className="space-y-4 pt-5 border-t border-[var(--border-hairline)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
              Other tasks ({plan.remaining.length} active · {plan.deferred.length} deferred)
            </h2>

            {allCategories.length > 2 && (
              <div
                className="flex flex-wrap items-center gap-1 p-1 rounded-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                role="tablist"
                aria-label="Filter remaining tasks by category"
              >
                {allCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xs text-xs font-journal-sans font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                      activeCategory === cat
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredRemaining.length > 0 && (
            <div className="rounded-sm journal-paper-card divide-y divide-[var(--border-hairline)]">
              {filteredRemaining.map((task) => (
                <div
                  key={task.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--bg-canvas)]/55 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <PriorityStamp priority={task.priority} />
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{getRemainingMinutes(task)} min</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{task.perceivedDifficulty} start</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTaskDetail(task.id)}
                      className="text-left font-journal-serif font-medium text-sm sm:text-base text-[var(--text-primary)] hover:underline underline-offset-4"
                    >
                      {task.title}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <JournalButton
                      variant="parchment"
                      size="sm"
                      onClick={() => onPinOverride(task.id)}
                    >
                      <Pin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Do this instead</span>
                    </JournalButton>
                    <JournalButton
                      variant="parchment"
                      size="sm"
                      onClick={() =>
                        onOpenTaskDetail(task.id, task.perceivedDifficulty === 'overwhelming')
                      }
                    >
                      {task.perceivedDifficulty === 'overwhelming' && task.subtasks.length === 0
                        ? 'Make It Smaller'
                        : 'Open'}
                    </JournalButton>
                    <JournalButton
                      variant="leather"
                      size="sm"
                      onClick={() => onStartTask(task.id)}
                    >
                      Start
                    </JournalButton>
                  </div>
                </div>
              ))}
            </div>
          )}

          {plan.deferred.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Set aside for higher capacity ({plan.deferred.length})
              </div>
              <div className="rounded-sm bg-[var(--bg-subtle)]/75 border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
                {plan.deferred.map((task) => (
                  <div
                    key={task.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-journal-serif text-sm font-medium text-[var(--text-secondary)] truncate">
                        {task.title}
                      </div>
                      <div className="text-xs font-mono-tabular text-[var(--text-muted)]">
                        {task.category} · {getRemainingMinutes(task)} min
                      </div>
                    </div>
                    <JournalButton
                      variant="parchment"
                      size="sm"
                      onClick={() => onRealityAction(task.id, 'keep')}
                      className="shrink-0"
                    >
                      Bring back
                    </JournalButton>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Honest non-medical pacing note */}
      <p className="text-xs font-journal-sans text-[var(--text-muted)] pt-2">{plan.paceNote}</p>
    </div>
  );
};

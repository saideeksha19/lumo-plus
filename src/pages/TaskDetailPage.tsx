import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Loader2,
  Play,
  Plus,
  Scissors,
  Trash2,
} from 'lucide-react';
import { JournalButton, PaperCard } from '../components/journal/JournalPrimitives';
import { generateMicroSteps } from '../services/aiService';
import {
  CapacityCheckIn,
  StartingDifficulty,
  Subtask,
  Task,
  TaskCategory,
  TaskPriority,
} from '../types/lumo';

interface TaskDetailPageProps {
  task: Task | null;
  capacity: CapacityCheckIn;
  autoBreakOnMount: boolean;
  onAutoBreakConsumed: () => void;
  onUpdateTask: (taskId: string, patch: Partial<Task>) => void;
  onDeleteTask: (taskId: string) => void;
  onStartTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onRecordMakeSmaller: (taskTitle: string, count: number) => void;
  onBack: () => void;
}

export const TaskDetailPage: React.FC<TaskDetailPageProps> = ({
  task,
  capacity,
  autoBreakOnMount,
  onAutoBreakConsumed,
  onUpdateTask,
  onDeleteTask,
  onStartTask,
  onCompleteTask,
  onRecordMakeSmaller,
  onBack,
}) => {
  const [isBreaking, setIsBreaking] = useState(false);
  const [sourceMessage, setSourceMessage] = useState<string | null>(null);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepMinutes, setNewStepMinutes] = useState(5);
  const autoTriggeredRef = useRef(false);

  const handleMakeItSmaller = async () => {
    if (!task) return;
    setIsBreaking(true);
    setSourceMessage(null);
    const result = await generateMicroSteps({
      title: task.title,
      description: task.description,
      notes: task.notes,
      capacity,
    });
    setIsBreaking(false);

    const updatedSubtasks =
      task.subtasks.length > 0 ? [...task.subtasks, ...result.subtasks] : result.subtasks;
    onUpdateTask(task.id, {
      subtasks: updatedSubtasks,
      nextAction: updatedSubtasks.find((s) => !s.completed)?.title ?? task.nextAction,
    });
    onRecordMakeSmaller(task.title, result.subtasks.length);
    setSourceMessage(
      result.source === 'gemini'
        ? `Generated ${result.subtasks.length} micro-steps with Gemini AI (${result.model}). Edit or reorder anytime.`
        : result.notice ??
            `Generated ${result.subtasks.length} micro-steps using deterministic local breakdown.`
    );
  };

  useEffect(() => {
    if (autoBreakOnMount && task && task.subtasks.length === 0 && !autoTriggeredRef.current) {
      autoTriggeredRef.current = true;
      onAutoBreakConsumed();
      void handleMakeItSmaller();
    } else if (autoBreakOnMount) {
      onAutoBreakConsumed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoBreakOnMount, task?.id]);

  if (!task) {
    return (
      <PaperCard className="p-8 text-center space-y-4">
        <h1 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
          Task not found
        </h1>
        <div>
          <JournalButton variant="leather" onClick={onBack}>
            Back to Dashboard
          </JournalButton>
        </div>
      </PaperCard>
    );
  }

  const toggleSubtask = (subId: string) => {
    const updated = task.subtasks.map((s) =>
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    const nextPending = updated.find((s) => !s.completed);
    onUpdateTask(task.id, {
      subtasks: updated,
      nextAction: nextPending ? nextPending.title : task.nextAction,
    });
  };

  const updateSubtask = (subId: string, patch: Partial<Subtask>) => {
    onUpdateTask(task.id, {
      subtasks: task.subtasks.map((s) => (s.id === subId ? { ...s, ...patch } : s)),
    });
  };

  const moveSubtask = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= task.subtasks.length) return;
    const copy = [...task.subtasks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onUpdateTask(task.id, { subtasks: copy });
  };

  const removeSubtask = (subId: string) => {
    onUpdateTask(task.id, {
      subtasks: task.subtasks.filter((s) => s.id !== subId),
    });
  };

  const addCustomSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newStepTitle.trim();
    if (!title) return;
    const newStep: Subtask = {
      id: `sub_custom_${Date.now()}`,
      title,
      estimatedMinutes: Math.max(1, Math.min(60, newStepMinutes)),
      completed: false,
    };
    onUpdateTask(task.id, {
      subtasks: [...task.subtasks, newStep],
      nextAction: task.nextAction || title,
    });
    setNewStepTitle('');
    setNewStepMinutes(5);
  };

  const doneCount = task.subtasks.filter((s) => s.completed).length;

  return (
    <div className="max-w-4xl space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <JournalButton variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </JournalButton>

        <div className="flex flex-wrap items-center gap-2.5">
          <JournalButton variant="leather" onClick={() => onStartTask(task.id)}>
            <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Open Focus Workspace</span>
          </JournalButton>

          {task.status !== 'completed' && (
            <JournalButton variant="parchment" onClick={() => onCompleteTask(task.id)}>
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mark Complete</span>
            </JournalButton>
          )}
        </div>
      </div>

      {/* Task Metadata & Editable Folio */}
      <PaperCard className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="detail-title"
            className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)]"
          >
            Task folio title
          </label>
          <input
            id="detail-title"
            type="text"
            value={task.title}
            onChange={(e) => onUpdateTask(task.id, { title: e.target.value })}
            className="w-full font-journal-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] bg-transparent border-b border-[var(--border-hairline)] focus:border-[var(--accent-plum)] pb-2"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="detail-desc"
            className="text-xs font-journal-sans font-medium text-[var(--text-muted)]"
          >
            Description
          </label>
          <textarea
            id="detail-desc"
            rows={2}
            value={task.description}
            onChange={(e) => onUpdateTask(task.id, { description: e.target.value })}
            placeholder="Add context or helpful links..."
            className="w-full rounded-sm journal-paper-input px-3.5 py-2.5 text-sm font-journal-serif"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor="detail-cat"
              className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
            >
              Category
            </label>
            <select
              id="detail-cat"
              value={task.category}
              onChange={(e) => onUpdateTask(task.id, { category: e.target.value as TaskCategory })}
              className="w-full rounded-sm journal-paper-input px-3 py-2 text-sm min-h-[42px]"
            >
              {['Study', 'Work', 'Personal', 'Admin', 'Health', 'Creative'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="detail-pri"
              className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
            >
              Priority
            </label>
            <select
              id="detail-pri"
              value={task.priority}
              onChange={(e) => onUpdateTask(task.id, { priority: e.target.value as TaskPriority })}
              className="w-full rounded-sm journal-paper-input px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="detail-diff"
              className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
            >
              Starting difficulty
            </label>
            <select
              id="detail-diff"
              value={task.perceivedDifficulty}
              onChange={(e) =>
                onUpdateTask(task.id, {
                  perceivedDifficulty: e.target.value as StartingDifficulty,
                })
              }
              className="w-full rounded-sm journal-paper-input px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="easy">Easy</option>
              <option value="manageable">Manageable</option>
              <option value="overwhelming">Overwhelming</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="detail-min"
              className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
            >
              Estimated minutes
            </label>
            <input
              id="detail-min"
              type="number"
              min={2}
              max={240}
              value={task.estimatedMinutes}
              onChange={(e) =>
                onUpdateTask(task.id, {
                  estimatedMinutes: Math.max(2, Number(e.target.value) || 10),
                })
              }
              className="w-full rounded-sm journal-paper-input px-3 py-2 text-sm font-mono-tabular min-h-[42px]"
            />
          </div>
        </div>
      </PaperCard>

      {/* MAKE IT SMALLER Section */}
      <PaperCard
        elevated
        ruled
        ariaLabel="Make It Smaller micro-step breakdown"
        className="space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
              Micro-step breakdown ({doneCount}/{task.subtasks.length} complete)
            </h2>
            <p className="font-journal-serif text-sm text-[var(--text-secondary)]">
              Turn an overwhelming task into gentle, independently completable steps. Edit or
              reorder anything below.
            </p>
          </div>

          <JournalButton
            type="button"
            variant="parchment"
            onClick={handleMakeItSmaller}
            disabled={isBreaking}
            className="!bg-[var(--bg-peach)] shrink-0"
          >
            {isBreaking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Creating smaller steps...</span>
              </>
            ) : (
              <>
                <Scissors className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {task.subtasks.length > 0 ? 'Generate more micro-steps' : 'Make It Smaller'}
                </span>
              </>
            )}
          </JournalButton>
        </div>

        {sourceMessage && (
          <p
            role="status"
            aria-live="polite"
            className="text-xs font-journal-sans font-medium text-[var(--text-secondary)]"
          >
            {sourceMessage}
          </p>
        )}

        {task.subtasks.length > 0 ? (
          <ul className="space-y-2.5">
            {task.subtasks.map((sub, index) => (
              <li
                key={sub.id}
                className={`p-3.5 rounded-sm border flex flex-col sm:flex-row sm:items-center gap-3 ${
                  sub.completed
                    ? 'bg-[var(--bg-subtle)]/80 border-[var(--border-hairline)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={sub.completed}
                    aria-label={`Mark step "${sub.title}" complete`}
                    onClick={() => toggleSubtask(sub.id)}
                    className={`w-6 h-6 rounded-xs border flex items-center justify-center shrink-0 ${
                      sub.completed
                        ? 'bg-[#513521] border-[#302016] text-[#f5ebd8]'
                        : 'bg-[#fffdf8] border-[#513521]/65'
                    }`}
                  >
                    {sub.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                  </button>

                  <span className="text-xs font-mono-tabular text-[var(--text-muted)] w-5 shrink-0">
                    {index + 1}.
                  </span>

                  <input
                    type="text"
                    aria-label={`Edit step ${index + 1} title`}
                    value={sub.title}
                    onChange={(e) => updateSubtask(sub.id, { title: e.target.value })}
                    className={`flex-1 min-w-0 bg-transparent font-journal-serif text-sm sm:text-base ${
                      sub.completed
                        ? 'line-through text-[var(--text-muted)]'
                        : 'font-medium text-[var(--text-primary)]'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <label htmlFor={`sub-min-${sub.id}`} className="sr-only">
                    Minutes for step {index + 1}
                  </label>
                  <input
                    id={`sub-min-${sub.id}`}
                    type="number"
                    min={1}
                    max={60}
                    value={sub.estimatedMinutes}
                    onChange={(e) =>
                      updateSubtask(sub.id, {
                        estimatedMinutes: Math.max(1, Number(e.target.value) || 2),
                      })
                    }
                    className="w-14 rounded-sm journal-paper-input px-2 py-1.5 text-xs text-right font-mono-tabular"
                  />
                  <span className="text-xs font-mono-tabular text-[var(--text-muted)]">min</span>

                  <button
                    type="button"
                    onClick={() => moveSubtask(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move step ${index + 1} up`}
                    className="p-2 rounded-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] disabled:opacity-30 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSubtask(index, 1)}
                    disabled={index === task.subtasks.length - 1}
                    aria-label={`Move step ${index + 1} down`}
                    className="p-2 rounded-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] disabled:opacity-30 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSubtask(sub.id)}
                    aria-label={`Delete step ${index + 1}`}
                    className="p-2 rounded-sm text-[var(--text-muted)] hover:text-[#8c2a22] min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5 rounded-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] font-journal-serif text-sm text-[var(--text-secondary)]">
            No micro-steps yet. Click <strong>Make It Smaller</strong> above to generate 3–7 gentle
            starting steps, or add your own step below.
          </div>
        )}

        {/* Add custom step */}
        <form onSubmit={addCustomSubtask} className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <label htmlFor="new-step-input" className="sr-only">
            Add a custom micro-step
          </label>
          <input
            id="new-step-input"
            type="text"
            value={newStepTitle}
            onChange={(e) => setNewStepTitle(e.target.value)}
            placeholder="Add your own tiny step (e.g., Open document and write heading)"
            className="flex-1 rounded-sm journal-paper-input px-3.5 py-2.5 text-sm min-h-[44px]"
          />
          <div className="flex items-center gap-2">
            <label htmlFor="new-step-min" className="sr-only">
              Minutes
            </label>
            <input
              id="new-step-min"
              type="number"
              min={1}
              max={60}
              value={newStepMinutes}
              onChange={(e) => setNewStepMinutes(Math.max(1, Number(e.target.value) || 5))}
              className="w-20 rounded-sm journal-paper-input px-3 py-2.5 text-sm font-mono-tabular min-h-[44px]"
            />
            <JournalButton type="submit" variant="parchment">
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add Step</span>
            </JournalButton>
          </div>
        </form>
      </PaperCard>

      {/* Saved Resume Notes & Delete */}
      <PaperCard className="space-y-4">
        <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
          Saved context for resuming later
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label
              htmlFor="detail-next"
              className="text-xs font-journal-sans font-medium text-[var(--text-muted)]"
            >
              Next action
            </label>
            <input
              id="detail-next"
              type="text"
              value={task.nextAction}
              onChange={(e) => onUpdateTask(task.id, { nextAction: e.target.value })}
              placeholder="What is the very next thing to do?"
              className="w-full rounded-sm journal-paper-input px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="detail-notes"
              className="text-xs font-journal-sans font-medium text-[var(--text-muted)]"
            >
              Notes
            </label>
            <input
              id="detail-notes"
              type="text"
              value={task.notes}
              onChange={(e) => onUpdateTask(task.id, { notes: e.target.value })}
              placeholder="Links, page numbers, reminders..."
              className="w-full rounded-sm journal-paper-input px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <JournalButton
            type="button"
            variant="danger"
            size="sm"
            onClick={() => onDeleteTask(task.id)}
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Delete Task</span>
          </JournalButton>
        </div>
      </PaperCard>
    </div>
  );
};

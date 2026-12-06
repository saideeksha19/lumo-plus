import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { applyCapacitySwitch } from '../engine/adaptiveEngine';
import {
  JournalButton,
  JournalHeader,
  PaperCard,
  StickyNote,
  TactileSlider,
} from '../components/journal/JournalPrimitives';
import {
  AvailableMinutes,
  CapacityCheckIn,
  EnergyLevel,
  FocusLevel,
  StartingDifficulty,
  Task,
} from '../types/lumo';

interface CheckInPageProps {
  currentCapacity: CapacityCheckIn;
  isSwitchFlow: boolean;
  tasks?: Task[];
  lastActiveTaskId?: string | null;
  onSubmitCheckIn: (values: {
    energy: EnergyLevel;
    focus: FocusLevel;
    availableMinutes: AvailableMinutes;
    startingDifficulty: StartingDifficulty;
  }) => void;
  onCancel?: () => void;
}

const ENERGY_OPTIONS: Array<{ value: EnergyLevel; label: string; hint: string }> = [
  { value: 'low', label: 'Low', hint: 'Running on fumes—keep steps small and gentle.' },
  { value: 'medium', label: 'Medium', hint: 'Steady enough for a few manageable tasks.' },
  { value: 'high', label: 'High', hint: 'Charged up and ready for heavier work.' },
];

const FOCUS_OPTIONS: Array<{ value: FocusLevel; label: string; hint: string }> = [
  { value: 'scattered', label: 'Scattered', hint: 'Prefer short, concrete, low-friction actions.' },
  { value: 'moderate', label: 'Moderate', hint: 'Can stay with structured tasks for a bit.' },
  { value: 'deep', label: 'Deep', hint: 'Ready for sustained, single-topic concentration.' },
];

const TIME_OPTIONS: Array<{ value: AvailableMinutes; label: string; hint: string }> = [
  { value: 5, label: '5 minutes', hint: 'One quick micro-step or admin win.' },
  { value: 15, label: '15 minutes', hint: 'A light sprint or opening step.' },
  { value: 30, label: '30 minutes', hint: 'Room for real forward momentum.' },
  { value: 60, label: '60 minutes', hint: 'Space for deeper progress.' },
];

const DIFFICULTY_OPTIONS: Array<{ value: StartingDifficulty; label: string; hint: string }> = [
  { value: 'easy', label: 'Easy', hint: 'Getting started feels smooth right now.' },
  { value: 'manageable', label: 'Manageable', hint: 'Takes a small nudge, then I am moving.' },
  { value: 'overwhelming', label: 'Overwhelming', hint: 'Even opening a task feels heavy.' },
];

export const CheckInPage: React.FC<CheckInPageProps> = ({
  currentCapacity,
  isSwitchFlow,
  tasks = [],
  lastActiveTaskId = null,
  onSubmitCheckIn,
  onCancel,
}) => {
  const [energy, setEnergy] = useState<EnergyLevel>(currentCapacity.energy);
  const [focus, setFocus] = useState<FocusLevel>(currentCapacity.focus);
  const [availableMinutes, setAvailableMinutes] = useState<AvailableMinutes>(
    currentCapacity.availableMinutes
  );
  const [startingDifficulty, setStartingDifficulty] = useState<StartingDifficulty>(
    currentCapacity.startingDifficulty
  );

  const previewMode =
    energy === 'low' ||
    availableMinutes <= 5 ||
    (startingDifficulty === 'overwhelming' && focus === 'scattered')
      ? 'One Thing Mode — showing 1 calm, achievable step at a time while keeping urgent deadlines visible.'
      : energy === 'high' && focus === 'deep' && availableMinutes >= 30
        ? 'Deep Focus Queue — prioritizing meaningful deep-work tasks suited to your high momentum.'
        : 'Manageable Trio — showing up to 3 balanced tasks tailored to your current pace.';

  const switchPreview = useMemo(() => {
    if (!isSwitchFlow || tasks.length === 0) return null;
    const candidateCheckIn: CapacityCheckIn = {
      ...currentCapacity,
      energy,
      focus,
      availableMinutes,
      startingDifficulty,
      timestamp: new Date().toISOString(),
    };
    return applyCapacitySwitch(tasks, currentCapacity, candidateCheckIn, lastActiveTaskId);
  }, [isSwitchFlow, tasks, currentCapacity, energy, focus, availableMinutes, startingDifficulty, lastActiveTaskId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitCheckIn({
      energy,
      focus,
      availableMinutes,
      startingDifficulty,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7 max-w-3xl">
      <JournalHeader
        kicker={isSwitchFlow ? 'Folio III · Mid-Day Capacity Switch' : 'Folio III · Adaptive Check-In'}
        title={isSwitchFlow ? 'How has your capacity shifted?' : 'How are things feeling right now?'}
        subtitle={
          isSwitchFlow
            ? 'Your active task notes and completed steps stay safe. LUMO+ will recalculate your recommendations and gently set aside heavier non-urgent items.'
            : 'Four honest planner signals let LUMO+ adapt both what you see and how much is on the page.'
        }
      />

      {/* Q1: Energy */}
      <PaperCard className="space-y-4">
        <fieldset className="space-y-3">
          <legend
            id="legend-energy"
            className="font-journal-display text-xl font-semibold text-[var(--text-primary)]"
          >
            1. How is your energy?
          </legend>
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="radiogroup"
            aria-labelledby="legend-energy"
          >
            {ENERGY_OPTIONS.map((opt) => {
              const selected = energy === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setEnergy(opt.value)}
                  className={`text-left p-4 rounded-sm border min-h-[84px] flex flex-col justify-between gap-1.5 ${
                    selected
                      ? 'bg-[#513521] text-[#f5ebd8] border-[#302016] shadow-sm'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-journal-display text-lg font-semibold">{opt.label}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </div>
                  <span
                    className={`text-xs font-journal-sans leading-snug ${
                      selected ? 'text-[#e9d9b9]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
          <TactileSlider
            id="slider-energy"
            label="Slide energy dial"
            steps={ENERGY_OPTIONS.map((o) => o.label)}
            valueIndex={Math.max(
              0,
              ENERGY_OPTIONS.findIndex((o) => o.value === energy)
            )}
            onChangeIndex={(idx) => {
              const found = ENERGY_OPTIONS[idx];
              if (found) setEnergy(found.value);
            }}
          />
        </fieldset>
      </PaperCard>

      {/* Q2: Focus */}
      <PaperCard className="space-y-4">
        <fieldset className="space-y-3">
          <legend
            id="legend-focus"
            className="font-journal-display text-xl font-semibold text-[var(--text-primary)]"
          >
            2. How is your focus?
          </legend>
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="radiogroup"
            aria-labelledby="legend-focus"
          >
            {FOCUS_OPTIONS.map((opt) => {
              const selected = focus === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setFocus(opt.value)}
                  className={`text-left p-4 rounded-sm border min-h-[84px] flex flex-col justify-between gap-1.5 ${
                    selected
                      ? 'bg-[#513521] text-[#f5ebd8] border-[#302016] shadow-sm'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-journal-display text-lg font-semibold">{opt.label}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </div>
                  <span
                    className={`text-xs font-journal-sans leading-snug ${
                      selected ? 'text-[#e9d9b9]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
          <TactileSlider
            id="slider-focus"
            label="Slide focus dial"
            steps={FOCUS_OPTIONS.map((o) => o.label)}
            valueIndex={Math.max(
              0,
              FOCUS_OPTIONS.findIndex((o) => o.value === focus)
            )}
            onChangeIndex={(idx) => {
              const found = FOCUS_OPTIONS[idx];
              if (found) setFocus(found.value);
            }}
          />
        </fieldset>
      </PaperCard>

      {/* Q3: Time */}
      <PaperCard className="space-y-4">
        <fieldset className="space-y-3">
          <legend
            id="legend-time"
            className="font-journal-display text-xl font-semibold text-[var(--text-primary)]"
          >
            3. How much time do you have?
          </legend>
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
            role="radiogroup"
            aria-labelledby="legend-time"
          >
            {TIME_OPTIONS.map((opt) => {
              const selected = availableMinutes === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAvailableMinutes(opt.value)}
                  className={`text-left p-4 rounded-sm border min-h-[84px] flex flex-col justify-between gap-1.5 ${
                    selected
                      ? 'bg-[#513521] text-[#f5ebd8] border-[#302016] shadow-sm'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-journal-display text-lg font-semibold font-mono-tabular">
                      {opt.label}
                    </span>
                    {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </div>
                  <span
                    className={`text-xs font-journal-sans leading-snug ${
                      selected ? 'text-[#e9d9b9]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
          <TactileSlider
            id="slider-time"
            label="Slide time window"
            steps={TIME_OPTIONS.map((o) => `${o.value}m`)}
            valueIndex={Math.max(
              0,
              TIME_OPTIONS.findIndex((o) => o.value === availableMinutes)
            )}
            onChangeIndex={(idx) => {
              const found = TIME_OPTIONS[idx];
              if (found) setAvailableMinutes(found.value);
            }}
          />
        </fieldset>
      </PaperCard>

      {/* Q4: Starting difficulty */}
      <PaperCard className="space-y-4">
        <fieldset className="space-y-3">
          <legend
            id="legend-difficulty"
            className="font-journal-display text-xl font-semibold text-[var(--text-primary)]"
          >
            4. How difficult does starting feel?
          </legend>
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="radiogroup"
            aria-labelledby="legend-difficulty"
          >
            {DIFFICULTY_OPTIONS.map((opt) => {
              const selected = startingDifficulty === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setStartingDifficulty(opt.value)}
                  className={`text-left p-4 rounded-sm border min-h-[84px] flex flex-col justify-between gap-1.5 ${
                    selected
                      ? 'bg-[#513521] text-[#f5ebd8] border-[#302016] shadow-sm'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-journal-display text-lg font-semibold">{opt.label}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </div>
                  <span
                    className={`text-xs font-journal-sans leading-snug ${
                      selected ? 'text-[#e9d9b9]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
          <TactileSlider
            id="slider-difficulty"
            label="Slide starting friction"
            steps={DIFFICULTY_OPTIONS.map((o) => o.label)}
            valueIndex={Math.max(
              0,
              DIFFICULTY_OPTIONS.findIndex((o) => o.value === startingDifficulty)
            )}
            onChangeIndex={(idx) => {
              const found = DIFFICULTY_OPTIONS[idx];
              if (found) setStartingDifficulty(found.value);
            }}
          />
        </fieldset>
      </PaperCard>

      {/* Live Preview Sticky Note */}
      <StickyNote tilt="none" label="Workspace adaptation preview">
        <div className="space-y-2">
          <div className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[var(--accent-plum)] font-semibold">
            Workspace adaptation preview
          </div>
          <p className="font-journal-serif text-sm text-[var(--text-primary)] leading-relaxed">
            {previewMode}
          </p>

          {switchPreview && (
            <div className="pt-2 border-t border-dashed border-[var(--border-hairline)] space-y-1 text-xs font-journal-sans text-[var(--text-secondary)]">
              <div className="font-medium text-[var(--text-primary)]">
                {switchPreview.summary.explanation}
              </div>
              {switchPreview.summary.preservedActiveTaskTitle && (
                <div>
                  Saved place preserved: <strong className="text-[var(--text-primary)]">{switchPreview.summary.preservedActiveTaskTitle}</strong>
                </div>
              )}
              {switchPreview.summary.protectedUrgentTitles.length > 0 && (
                <div>
                  Urgent kept visible: {switchPreview.summary.protectedUrgentTitles.join(', ')}
                </div>
              )}
              {switchPreview.summary.deferredTaskTitles.length > 0 && (
                <div>
                  Gently deferred for later: {switchPreview.summary.deferredTaskTitles.join(', ')}
                </div>
              )}
            </div>
          )}
        </div>
      </StickyNote>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <JournalButton type="submit" variant="leather" size="lg">
          <span>{isSwitchFlow ? 'Adapt My Workspace Now' : 'Apply Capacity & View Tasks'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </JournalButton>

        {onCancel && (
          <JournalButton type="button" variant="parchment" size="lg" onClick={onCancel}>
            Cancel
          </JournalButton>
        )}
      </div>
    </form>
  );
};

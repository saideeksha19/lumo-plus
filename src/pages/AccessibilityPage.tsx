import React, { useState } from 'react';
import { Check, RotateCcw, Trash2 } from 'lucide-react';
import {
  JournalButton,
  JournalHeader,
  PaperCard,
} from '../components/journal/JournalPrimitives';
import { AccessibilitySettings } from '../types/lumo';

interface AccessibilityPageProps {
  settings: AccessibilitySettings;
  onUpdateSettings: (patch: Partial<AccessibilitySettings>) => void;
  onLoadSampleDay: () => void;
  onClearAllData: () => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  label,
  description,
  checked,
  onChange,
}) => (
  <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
    <div className="space-y-0.5">
      <label
        htmlFor={id}
        className="font-journal-display text-xl font-semibold text-[var(--text-primary)] cursor-pointer"
      >
        {label}
      </label>
      <p className="font-journal-serif text-sm text-[var(--text-secondary)]">{description}</p>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`px-4 py-2 rounded-sm border text-xs font-journal-sans font-semibold min-h-[44px] min-w-[88px] inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
        checked
          ? 'bg-[#513521] text-[#f5ebd8] border-[#302016] shadow-xs'
          : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]'
      }`}
    >
      {checked && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{checked ? 'On' : 'Off'}</span>
    </button>
  </div>
);

export const AccessibilityPage: React.FC<AccessibilityPageProps> = ({
  settings,
  onUpdateSettings,
  onLoadSampleDay,
  onClearAllData,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-7 max-w-3xl">
      <JournalHeader
        kicker="Folio VI · Notebook Preferences"
        title="Make the workspace comfortable for your eyes and mind."
        subtitle="All adjustments apply immediately across every journal page and are saved on your device."
      />

      {/* Text Size */}
      <PaperCard ariaLabel="Text size preference" className="space-y-3">
        <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
          Text size
        </h2>
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          role="radiogroup"
          aria-label="Select text size"
        >
          {(
            [
              { value: 'standard', label: 'Standard', sample: '16px' },
              { value: 'large', label: 'Large', sample: '18px' },
              { value: 'xlarge', label: 'Extra Large', sample: '20px' },
            ] as const
          ).map((opt) => {
            const active = settings.textSize === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onUpdateSettings({ textSize: opt.value })}
                className={`p-3.5 rounded-sm border text-left transition-colors min-h-[64px] ${
                  active
                    ? 'bg-[#513521] text-[#f5ebd8] border-[#302016] shadow-xs'
                    : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-journal-display text-lg font-semibold">{opt.label}</span>
                  {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </div>
                <div
                  className={`font-mono-tabular text-xs ${
                    active ? 'text-[#e9d9b9]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Base {opt.sample}
                </div>
              </button>
            );
          })}
        </div>
      </PaperCard>

      {/* Core Accessibility Switches */}
      <section
        aria-label="Visual and cognitive accessibility toggles"
        className="rounded-sm journal-paper-card divide-y divide-[var(--border-hairline)]"
      >
        <ToggleRow
          id="a11y-high-contrast"
          label="High-contrast theme"
          description="Increases ink darkness, border clarity, and parchment contrast across all screens."
          checked={settings.highContrast}
          onChange={(highContrast) => onUpdateSettings({ highContrast })}
        />
        <ToggleRow
          id="a11y-dyslexia"
          label="Dyslexia-friendly font (Atkinson Hyperlegible)"
          description="Switches typography to Atkinson Hyperlegible with wider letter spacing and generous line height."
          checked={settings.dyslexiaFont}
          onChange={(dyslexiaFont) => onUpdateSettings({ dyslexiaFont })}
        />
        <ToggleRow
          id="a11y-reduced-motion"
          label="Reduced motion"
          description="Removes page-turn animations and movement effects across the notebook."
          checked={settings.reducedMotion}
          onChange={(reducedMotion) => onUpdateSettings({ reducedMotion })}
        />
        <ToggleRow
          id="a11y-low-stim"
          label="Calm low-stimulation mode"
          description="Softens contrast accents, adds extra breathing room, and hides active focus timers."
          checked={settings.lowStimulation}
          onChange={(lowStimulation) => onUpdateSettings({ lowStimulation })}
        />
        <ToggleRow
          id="a11y-one-thing"
          label="Always prefer One Thing Mode"
          description="Keeps the daily spread in single-task focus regardless of energy level."
          checked={settings.preferOneThingDefault}
          onChange={(preferOneThingDefault) => onUpdateSettings({ preferOneThingDefault })}
        />
      </section>

      {/* Keyboard Navigation Guide */}
      <PaperCard className="space-y-2.5">
        <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
          Keyboard & Screen Reader Support
        </h2>
        <ul className="font-journal-serif text-sm text-[var(--text-secondary)] space-y-1.5">
          <li>
            • Press Tab from the top of any page to jump directly to &ldquo;Skip to main
            content&rdquo;.
          </li>
          <li>
            • All check-in controls, task steps, and toggles use semantic radio, switch, and
            checkbox roles.
          </li>
          <li>
            • Status and priority never rely on color alone—explicit labels and stamps accompany
            every state.
          </li>
        </ul>
      </PaperCard>

      {/* Local Data Controls */}
      <PaperCard className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
            Workspace Data
          </h2>
          <p className="font-journal-serif text-sm text-[var(--text-secondary)]">
            Your tasks, check-ins, and preferences are stored locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <JournalButton type="button" variant="parchment" onClick={onLoadSampleDay}>
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Load Sample Student Day</span>
          </JournalButton>

          {!confirmClear ? (
            <JournalButton
              type="button"
              variant="danger"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset All Local Data</span>
            </JournalButton>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  onClearAllData();
                }}
                className="px-4 py-2.5 rounded-sm bg-[#8c2a22] text-[#fffdf8] text-sm font-journal-sans font-medium min-h-[44px]"
              >
                Confirm Clear Everything
              </button>
              <JournalButton
                type="button"
                variant="parchment"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </JournalButton>
            </div>
          )}
        </div>
      </PaperCard>
    </div>
  );
};

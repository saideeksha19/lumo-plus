import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';

export interface JournalPageProps {
  children: React.ReactNode;
  ruled?: boolean;
  className?: string;
}

export const JournalPage: React.FC<JournalPageProps> = ({
  children,
  ruled = false,
  className = '',
}) => (
  <div
    className={`relative rounded-sm border border-[var(--border-hairline)] p-5 sm:p-7 text-[var(--text-primary)] ${
      ruled ? 'cream-page-ruled' : 'cream-page-surface'
    } ${className}`}
  >
    {children}
  </div>
);

export interface JournalHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  handwrittenNote?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const JournalHeader: React.FC<JournalHeaderProps> = ({
  kicker,
  title,
  subtitle,
  handwrittenNote,
  actions,
  className = '',
}) => (
  <section
    className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--border-hairline)] ${className}`}
  >
    <div className="space-y-1.5 min-w-0">
      {kicker && (
        <div className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]">
          {kicker}
        </div>
      )}
      <h1 className="font-journal-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] headline-balance leading-[1.1]">
        {title}
      </h1>
      {subtitle && (
        <p className="font-journal-serif text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
      {handwrittenNote && (
        <p className="font-journal-hand text-lg sm:text-xl text-[var(--journal-olive-dark)] pt-0.5">
          {handwrittenNote}
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </section>
);

export interface LeatherTabProps {
  label: string;
  icon?: React.ReactNode;
  active: boolean;
  onClick: () => void;
  badge?: string;
  ariaCurrent?: 'page' | 'step' | undefined;
}

export const LeatherTab: React.FC<LeatherTabProps> = ({
  label,
  icon,
  active,
  onClick,
  badge,
  ariaCurrent,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={ariaCurrent ?? (active ? 'page' : undefined)}
    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-l-sm rounded-r-sm text-sm font-journal-sans font-medium transition-colors whitespace-nowrap min-h-[44px] border ${
      active
        ? 'bg-[#f5ebd8] text-[#33251d] border-[#c9a368] shadow-[0_3px_10px_rgba(12,6,2,0.35)] lg:translate-x-2'
        : 'bg-[#3d281a]/75 text-[#e9d9b9] border-dashed border-[#b38a61]/30 hover:bg-[#513521] hover:text-[#f5ebd8]'
    }`}
  >
    <span className="flex items-center gap-2.5 min-w-0">
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>
    </span>
    {badge && (
      <span
        className={`text-[11px] font-mono-tabular px-1.5 py-0.5 rounded-sm ${
          active ? 'bg-[#e9d9b9] text-[#513521]' : 'bg-[#302016]/70 text-[#c9a368]'
        }`}
      >
        {badge}
      </span>
    )}
  </button>
);

export interface PaperCardProps {
  children: React.ReactNode;
  elevated?: boolean;
  interactive?: boolean;
  ruled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  children,
  elevated = false,
  interactive = false,
  ruled = false,
  className = '',
  ariaLabel,
}) => (
  <div
    aria-label={ariaLabel}
    className={`rounded-sm p-5 sm:p-6 ${
      elevated ? 'journal-paper-card-elevated' : 'journal-paper-card'
    } ${interactive ? 'journal-paper-hover' : ''} ${ruled ? 'cream-page-ruled' : ''} ${className}`}
  >
    {children}
  </div>
);

export interface StickyNoteProps {
  children: React.ReactNode;
  tilt?: 'left' | 'right' | 'none';
  label?: string;
  className?: string;
}

export const StickyNote: React.FC<StickyNoteProps> = ({
  children,
  tilt = 'left',
  label,
  className = '',
}) => {
  const rotateClass =
    tilt === 'left' ? '-rotate-[0.6deg]' : tilt === 'right' ? 'rotate-[0.7deg]' : '';
  return (
    <aside
      aria-label={label}
      className={`relative bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded-sm p-4 sm:p-5 shadow-[0_8px_18px_-6px_rgba(48,32,22,0.22)] ${rotateClass} ${className}`}
    >
      <div
        aria-hidden="true"
        className="w-14 h-2.5 bg-[#c9a368]/45 mx-auto -mt-6 mb-2.5 rounded-xs"
      />
      {children}
    </aside>
  );
};

export interface JournalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'leather' | 'parchment' | 'olive' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const JournalButton: React.FC<JournalButtonProps> = ({
  variant = 'leather',
  size = 'md',
  className = '',
  children,
  ...rest
}) => {
  const sizeClass =
    size === 'sm'
      ? 'px-3 py-2 text-xs min-h-[38px]'
      : size === 'lg'
        ? 'px-6 py-3.5 text-base min-h-[48px]'
        : 'px-4 py-2.5 text-sm min-h-[44px]';

  const variantClass =
    variant === 'leather'
      ? 'journal-leather-btn'
      : variant === 'parchment'
        ? 'journal-parchment-btn'
        : variant === 'olive'
          ? 'bg-[#4c462e] hover:bg-[#3d3824] text-[#f5ebd8] border border-[#302016] shadow-sm'
          : variant === 'danger'
            ? 'border border-[#8c2a22]/50 bg-[#fbf5ea] hover:bg-[#f4e0db] text-[#8c2a22]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/75 border border-transparent';

  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-journal-sans font-medium whitespace-nowrap disabled:opacity-50 transition-colors ${sizeClass} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
};

export interface PaperCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
}

export const PaperCheckbox: React.FC<PaperCheckboxProps> = ({
  checked,
  onToggle,
  ariaLabel,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`${dim} rounded-xs border flex items-center justify-center shrink-0 transition-colors ${
        checked
          ? 'bg-[#513521] border-[#302016] text-[#f5ebd8]'
          : 'bg-[#fffdf8] border-[#513521]/65 hover:border-[#302016]'
      }`}
    >
      {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
    </button>
  );
};

export interface TactileSliderProps {
  id: string;
  label: string;
  steps: string[];
  valueIndex: number;
  onChangeIndex: (index: number) => void;
}

export const TactileSlider: React.FC<TactileSliderProps> = ({
  id,
  label,
  steps,
  valueIndex,
  onChangeIndex,
}) => (
  <div className="space-y-1.5 pt-1">
    <div className="flex items-center justify-between text-xs font-journal-sans text-[var(--text-secondary)]">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
        {steps[valueIndex]}
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={0}
      max={Math.max(0, steps.length - 1)}
      step={1}
      value={valueIndex}
      onChange={(e) => onChangeIndex(Number(e.target.value))}
      className="journal-slider"
    />
    <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--text-muted)] px-0.5">
      {steps.map((s) => (
        <span key={s}>{s}</span>
      ))}
    </div>
  </div>
);

export interface BookmarkProps {
  label?: string;
  className?: string;
}

export const Bookmark: React.FC<BookmarkProps> = ({ label, className = '' }) => (
  <div className={`inline-flex items-center gap-2 ${className}`}>
    <span
      aria-hidden="true"
      className="inline-block w-4 h-7 bg-[#77704e] shadow-sm shrink-0"
      style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)' }}
    />
    {label && (
      <span className="font-mono-tabular text-xs uppercase tracking-wider font-semibold text-[var(--journal-olive-dark)]">
        {label}
      </span>
    )}
  </div>
);

export interface JournalProgressProps {
  value: number;
  max: number;
  label: string;
}

export const JournalProgress: React.FC<JournalProgressProps> = ({ value, max, label }) => {
  const safeMax = Math.max(1, max);
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs font-journal-sans">
        <span className="font-medium text-[var(--text-secondary)]">{label}</span>
        <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
          {value}/{max} ({pct}%)
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label}
        className="h-2.5 w-full rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] overflow-hidden p-[1px]"
      >
        <div
          className="h-full bg-[#513521] rounded-xs transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export interface PageTransitionProps {
  pageKey: string;
  reducedMotion: boolean;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  pageKey,
  reducedMotion,
  children,
}) => {
  if (reducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};


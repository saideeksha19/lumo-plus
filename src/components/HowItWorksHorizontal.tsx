import React, { useEffect, useRef, useState } from 'react';
import { MotionValue, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Bookmark,
  Brain,
  Check,
  Clock,
  Compass,
  Mic,
  PauseCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

interface HowItWorksHorizontalProps {
  reducedMotion: boolean;
  onOpenApp: () => void;
}

interface SpreadMeta {
  index: number;
  code: string;
  label: string;
  title: string;
  subtitle: string;
  marginNote: string;
}

const SPREADS: SpreadMeta[] = [
  {
    index: 0,
    code: '01',
    label: 'Brain Dump',
    title: 'Get everything out of your head.',
    subtitle:
      'Write or speak messy, unstructured thoughts onto paper. LUMO+ extracts individual tasks, estimated durations, and starting difficulty for your review before saving.',
    marginNote: 'Even half-formed voice notes belong on this page.',
  },
  {
    index: 1,
    code: '02',
    label: 'Check In',
    title: 'Measure capacity before your tasks.',
    subtitle:
      'Instead of facing a rigid backlog, answer four calm questions about your energy, focus, available time window, and how heavy starting feels right now.',
    marginNote: 'Energy shifts throughout the day. Honesty beats perfection.',
  },
  {
    index: 2,
    code: '03',
    label: 'Adaptive Engine',
    title: 'Your pages reorganize around right now.',
    subtitle:
      'The Adaptive Capacity Engine sets heavy work gently aside when your bandwidth is low, keeps urgent deadlines pinned in sight, and explains why every task fits.',
    marginNote: 'Plain reasons, zero mystery, and you can override anytime.',
  },
  {
    index: 3,
    code: '04',
    label: 'One Small Step',
    title: 'Focus on one calm line at a time.',
    subtitle:
      'One Thing Mode clears clutter around your top priority, while Make It Smaller turns intimidating projects into editable 2 to 10 minute micro-steps.',
    marginNote: 'Starting small still counts as real momentum.',
  },
  {
    index: 4,
    code: '05',
    label: 'Keep Moving',
    title: 'Life changes. Your journal adapts.',
    subtitle:
      'Switch capacity mid-day without losing notes or focus time, resume paused work from your saved next step, and recover missed days safely in Reality Mode.',
    marginNote: 'Your bookmark holds your place until you return.',
  },
];

function LeftChapterPage({
  spread,
  total,
}: {
  spread: SpreadMeta;
  total: number;
}) {
  return (
    <div className="h-full w-full cream-page-ruled p-5 sm:p-7 lg:p-9 flex flex-col justify-between text-[var(--journal-ink)] relative select-none">
      {/* Subtle vertical red-brown margin line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-7 sm:left-10 w-px bg-[#9d5c46]/25"
      />

      <div className="pl-4 sm:pl-6 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--journal-ink-soft)] border-b border-[#805638]/20 pb-2">
          <span>
            Chapter {spread.code} · {spread.label}
          </span>
          <span>
            Page {spread.code} / 0{total}
          </span>
        </div>

        <div className="pt-1 space-y-3">
          <div className="font-journal-display text-4xl sm:text-5xl font-semibold text-[#805638]/35 leading-none">
            {spread.code}
          </div>
          <h3 className="font-journal-display text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold text-[var(--journal-ink)] leading-[1.12] headline-balance">
            {spread.title}
          </h3>
          <p className="font-journal-serif text-sm sm:text-base text-[var(--journal-ink-soft)] leading-relaxed">
            {spread.subtitle}
          </p>
        </div>
      </div>

      <div className="pl-4 sm:pl-6 pt-4">
        <div className="inline-block border border-[#805638]/30 bg-[#e9d9b9]/75 px-3.5 py-2.5 rounded-sm -rotate-1">
          <p className="font-journal-hand text-lg sm:text-xl text-[var(--journal-ink)] leading-snug">
            &ldquo;{spread.marginNote}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}

function RightSpreadPage({
  panelIndex,
  onOpenApp,
  interactiveEnergy,
  setInteractiveEnergy,
  interactiveTime,
  setInteractiveTime,
}: {
  panelIndex: number;
  onOpenApp: () => void;
  interactiveEnergy: 'Low' | 'Medium' | 'High';
  setInteractiveEnergy: React.Dispatch<React.SetStateAction<'Low' | 'Medium' | 'High'>>;
  interactiveTime: '5m' | '15m' | '30m' | '60m';
  setInteractiveTime: React.Dispatch<React.SetStateAction<'5m' | '15m' | '30m' | '60m'>>;
}) {
  switch (panelIndex) {
    case 0:
      return (
        <div className="h-full w-full cream-page-ruled p-5 sm:p-7 lg:p-8 flex flex-col justify-between text-[var(--journal-ink)]">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-[#805638]/20 pb-2 text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                Unstructured Notes
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--journal-olive-dark)]">
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                Text or Voice
              </span>
            </div>

            <div className="bg-[#e9d9b9]/70 border border-[#805638]/25 rounded-sm p-3 -rotate-[0.4deg]">
              <p className="font-journal-hand text-lg sm:text-xl text-[var(--journal-ink)] leading-snug">
                &ldquo;prepare Friday slides, submit urgent grant pdf before 5, reply Maya on lab
                notes...&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-journal-sans font-medium text-[var(--journal-ink-soft)]">
              <ArrowDown className="w-3.5 h-3.5 text-[#805638]" aria-hidden="true" />
              <span>Extracted for review before saving</span>
            </div>

            <div className="space-y-2">
              {[
                { title: 'Submit student grant confirmation', meta: 'Admin · Urgent · 10 min' },
                { title: 'Reply to Maya about lab notes', meta: 'Study · Medium · 5 min' },
                { title: 'Prepare Friday presentation', meta: 'Study · High · 45 min' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start justify-between gap-2.5 border-b border-[#805638]/20 pb-2"
                >
                  <div>
                    <div className="font-journal-serif text-sm font-semibold text-[var(--journal-ink)]">
                      {item.title}
                    </div>
                    <div className="font-journal-sans text-xs text-[var(--journal-ink-soft)]">
                      {item.meta}
                    </div>
                  </div>
                  <span className="w-5 h-5 rounded-sm border border-[#513521]/45 flex items-center justify-center shrink-0 mt-0.5 bg-[#f5ebd8]">
                    <Check className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="font-journal-hand text-base text-[var(--journal-olive-dark)] pt-2">
            Nothing lost. Everything tidy enough to review.
          </div>
        </div>
      );

    case 1:
      return (
        <div className="h-full w-full cream-page-ruled p-5 sm:p-7 lg:p-8 flex flex-col justify-between text-[var(--journal-ink)]">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-[#805638]/20 pb-2 text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                Daily Check-In Scale
              </span>
              <span className="font-mono-tabular">4 axes</span>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
                  Energy today
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Low', 'Medium', 'High'] as const).map((lvl) => {
                    const active = interactiveEnergy === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setInteractiveEnergy(lvl)}
                        className={`py-1.5 px-2 text-xs font-journal-sans font-medium rounded-sm border transition-colors min-h-[36px] ${
                          active
                            ? 'bg-[#513521] text-[#f5ebd8] border-[#302016]'
                            : 'bg-[#e9d9b9]/55 text-[var(--journal-ink)] border-[#805638]/30 hover:bg-[#e9d9b9]'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
                  Available time
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['5m', '15m', '30m', '60m'] as const).map((win) => {
                    const active = interactiveTime === win;
                    return (
                      <button
                        key={win}
                        type="button"
                        onClick={() => setInteractiveTime(win)}
                        className={`py-1.5 px-2 text-xs font-mono-tabular font-medium rounded-sm border transition-colors min-h-[36px] ${
                          active
                            ? 'bg-[#4c462e] text-[#f5ebd8] border-[#302016]'
                            : 'bg-[#e9d9b9]/55 text-[var(--journal-ink)] border-[#805638]/30 hover:bg-[#e9d9b9]'
                        }`}
                      >
                        {win}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="p-2.5 rounded-sm bg-[#e9d9b9]/65 border border-[#805638]/25">
                  <div className="text-[11px] font-journal-sans uppercase tracking-wider text-[var(--journal-ink-soft)]">
                    Focus
                  </div>
                  <div className="font-journal-serif text-sm font-semibold">
                    {interactiveEnergy === 'Low' ? 'Scattered' : interactiveEnergy === 'Medium' ? 'Moderate' : 'Deep'}
                  </div>
                </div>
                <div className="p-2.5 rounded-sm bg-[#e9d9b9]/65 border border-[#805638]/25">
                  <div className="text-[11px] font-journal-sans uppercase tracking-wider text-[var(--journal-ink-soft)]">
                    Friction
                  </div>
                  <div className="font-journal-serif text-sm font-semibold">
                    {interactiveEnergy === 'Low' ? 'Overwhelming' : 'Manageable'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#805638]/20 pt-2.5">
            <p className="font-journal-hand text-lg text-[var(--journal-ink)]">
              Noted: {interactiveEnergy} energy with a {interactiveTime} window.
            </p>
          </div>
        </div>
      );

    case 2:
      return (
        <div className="h-full w-full cream-page-ruled p-5 sm:p-7 lg:p-8 flex flex-col justify-between text-[var(--journal-ink)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#805638]/20 pb-2 text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                Adaptive Sort
              </span>
              <span className="text-[var(--journal-olive-dark)]">One Thing Mode</span>
            </div>

            <div className="p-3.5 rounded-sm bg-[#e9d9b9]/90 border border-[#513521]/45 space-y-1.5">
              <div className="text-[11px] font-journal-sans font-semibold uppercase tracking-wider text-[#513521]">
                Urgent · Recommended First
              </div>
              <div className="font-journal-serif text-base font-semibold text-[var(--journal-ink)]">
                Submit student grant confirmation
              </div>
              <div className="font-journal-sans text-xs text-[var(--journal-ink-soft)]">
                10 min · Fits your 15-minute window · Urgent deadline stays visible even on low
                energy days.
              </div>
            </div>

            <div className="p-3 rounded-sm border border-dashed border-[#805638]/35 bg-[#f5ebd8]/75 space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs font-journal-sans text-[var(--journal-ink-soft)]">
                <span className="font-medium">Prepare Friday presentation</span>
                <span className="italic">Held gently</span>
              </div>
              <p className="text-xs font-journal-serif text-[var(--journal-ink-soft)]">
                45 min · Deep focus required · Saved for when energy rises.
              </p>
            </div>
          </div>

          <div className="font-journal-hand text-base text-[var(--journal-olive-dark)] pt-2">
            Priority stays clear without shouting.
          </div>
        </div>
      );

    case 3:
      return (
        <div className="h-full w-full cream-page-ruled p-5 sm:p-7 lg:p-8 flex flex-col justify-between text-[var(--journal-ink)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#805638]/20 pb-2 text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                Make It Smaller
              </span>
              <span className="font-mono-tabular">05:20 elapsed</span>
            </div>

            <div className="inline-block bg-[#e9d9b9] border border-[#b38a61]/55 px-3 py-2 rounded-sm rotate-[0.8deg]">
              <p className="font-journal-hand text-base sm:text-lg text-[var(--journal-ink)] leading-tight">
                Sticky reminder: just start the 2-minute step.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              {[
                { step: 'Open slides and write title page', mins: '2m', done: true },
                { step: 'List 3 key bullets in rough ink', mins: '5m', done: false },
                { step: 'Sketch adaptive example diagram', mins: '8m', done: false },
              ].map((s) => (
                <div
                  key={s.step}
                  className="flex items-center justify-between gap-2 border-b border-[#805638]/20 pb-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                        s.done
                          ? 'bg-[#513521] border-[#302016] text-[#f5ebd8]'
                          : 'border-[#513521]/50 bg-[#f5ebd8]'
                      }`}
                    >
                      {s.done && <Check className="w-3 h-3" aria-hidden="true" />}
                    </span>
                    <span
                      className={`font-journal-serif text-sm truncate ${
                        s.done ? 'line-through text-[var(--journal-ink-soft)]' : 'text-[var(--journal-ink)]'
                      }`}
                    >
                      {s.step}
                    </span>
                  </div>
                  <span className="font-mono-tabular text-xs text-[var(--journal-ink-soft)] shrink-0">
                    {s.mins}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="font-journal-hand text-base text-[var(--journal-olive-dark)] pt-2">
            Every step is editable before or during focus.
          </div>
        </div>
      );

    case 4:
    default:
      return (
        <div className="h-full w-full cream-page-ruled p-5 sm:p-7 lg:p-8 flex flex-col justify-between text-[var(--journal-ink)] relative">
          {/* Olive woven ribbon bookmark */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute top-0 right-7 w-5 h-16 bg-[#77704e] shadow-md rounded-b-sm"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
          />

          <div className="space-y-3 pr-2 sm:pr-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#805638]/20 pb-2 text-xs font-journal-sans font-semibold text-[var(--journal-ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                Saved Place &amp; Reality Mode
              </span>
            </div>

            <div className="p-3 rounded-sm bg-[#e9d9b9]/85 border border-[#805638]/30 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-journal-sans font-semibold text-[#513521]">
                <PauseCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Pick Up Where I Left Off</span>
              </div>
              <div className="font-journal-serif text-sm font-semibold">
                Read Chapter 4 cellular respiration summary
              </div>
              <div className="font-journal-sans text-xs text-[var(--journal-ink-soft)]">
                Next step saved: &ldquo;Glycolysis overview (12 min)&rdquo; · 1/3 complete
              </div>
            </div>

            <div className="p-2.5 rounded-sm border border-[#805638]/25 bg-[#f5ebd8]/75 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-journal-sans font-semibold text-[var(--journal-olive-dark)]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reality Mode</span>
              </div>
              <p className="font-journal-serif text-xs text-[var(--journal-ink-soft)] leading-relaxed">
                Keep for today, defer gently, or let go — zero streak shame.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-journal-sans text-[var(--journal-ink-soft)]">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Saved locally in browser
            </span>
            <button
              type="button"
              onClick={onOpenApp}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#513521] hover:bg-[#302016] text-[#f5ebd8] text-xs font-journal-sans font-medium transition-colors min-h-[38px] whitespace-nowrap"
            >
              <span>Open Your Journal App</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
  }
}

interface BookLeafProps {
  leafIndex: number;
  scrollYProgress: MotionValue<number>;
  frontSpreadIndex: number;
  backSpread: SpreadMeta;
  totalSpreads: number;
  onOpenApp: () => void;
  interactiveEnergy: 'Low' | 'Medium' | 'High';
  setInteractiveEnergy: React.Dispatch<React.SetStateAction<'Low' | 'Medium' | 'High'>>;
  interactiveTime: '5m' | '15m' | '30m' | '60m';
  setInteractiveTime: React.Dispatch<React.SetStateAction<'5m' | '15m' | '30m' | '60m'>>;
}

const BookLeaf: React.FC<BookLeafProps> = ({
  leafIndex,
  scrollYProgress,
  frontSpreadIndex,
  backSpread,
  totalSpreads,
  onOpenApp,
  interactiveEnergy,
  setInteractiveEnergy,
  interactiveTime,
  setInteractiveTime,
}) => {
  const leafSpan = 1 / (totalSpreads - 1);
  const start = leafIndex * leafSpan;
  const end = (leafIndex + 1) * leafSpan;

  const rotateY = useTransform(scrollYProgress, [start, end], [0, -180], { clamp: true });
  const zIndex = useTransform(scrollYProgress, (val) => {
    const local = (val - start) / leafSpan;
    return local < 0.5 ? 30 - leafIndex : 30 + leafIndex;
  });
  const shadowOpacity = useTransform(
    scrollYProgress,
    [start, start + leafSpan * 0.5, end],
    [0.02, 0.22, 0.04],
    { clamp: true }
  );

  return (
    <motion.div
      style={{
        rotateY,
        zIndex,
        transformOrigin: 'left center',
      }}
      className="journal-3d-preserve absolute top-0 bottom-0 left-1/2 w-1/2 will-change-transform"
    >
      {/* Front Face (Right page of spread k) */}
      <div className="journal-3d-face absolute inset-0 rounded-r-md overflow-hidden border-l border-[#805638]/25 shadow-sm">
        <RightSpreadPage
          panelIndex={frontSpreadIndex}
          onOpenApp={onOpenApp}
          interactiveEnergy={interactiveEnergy}
          setInteractiveEnergy={setInteractiveEnergy}
          interactiveTime={interactiveTime}
          setInteractiveTime={setInteractiveTime}
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: shadowOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#1f120a]"
        />
      </div>

      {/* Back Face (Left page of spread k + 1) */}
      <div
        style={{ transform: 'rotateY(180deg)' }}
        className="journal-3d-face absolute inset-0 rounded-l-md overflow-hidden border-r border-[#805638]/25 shadow-sm"
      >
        <LeftChapterPage spread={backSpread} total={totalSpreads} />
        <motion.div
          aria-hidden="true"
          style={{ opacity: shadowOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#1f120a]"
        />
      </div>
    </motion.div>
  );
};

export const HowItWorksHorizontal: React.FC<HowItWorksHorizontalProps> = ({
  reducedMotion,
  onOpenApp,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [prefersSystemReducedMotion, setPrefersSystemReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [interactiveEnergy, setInteractiveEnergy] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [interactiveTime, setInteractiveTime] = useState<'5m' | '15m' | '30m' | '60m'>('15m');

  useEffect(() => {
    const widthQuery = window.matchMedia('(min-width: 768px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncWidth = () => setIsDesktopOrTablet(widthQuery.matches);
    const syncMotion = () => setPrefersSystemReducedMotion(motionQuery.matches);

    syncWidth();
    syncMotion();

    widthQuery.addEventListener('change', syncWidth);
    motionQuery.addEventListener('change', syncMotion);
    return () => {
      widthQuery.removeEventListener('change', syncWidth);
      motionQuery.removeEventListener('change', syncMotion);
    };
  }, []);

  const disable3DFlip = reducedMotion || prefersSystemReducedMotion || !isDesktopOrTablet;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 56px', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(SPREADS.length - 1, Math.max(0, Math.round(latest * (SPREADS.length - 1))));
    setActiveIndex(idx);
  });

  const scrollToSpread = (targetIndex: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(SPREADS.length - 1, targetIndex));
    const rect = el.getBoundingClientRect();
    const headerOffset = 56;
    const trackTop = window.scrollY + rect.top - headerOffset;
    const stickyHeight = window.innerHeight - headerOffset;
    const scrollableDistance = Math.max(1, el.offsetHeight - stickyHeight);
    const targetY = trackTop + (clamped / (SPREADS.length - 1)) * scrollableDistance;
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion || prefersSystemReducedMotion ? 'auto' : 'smooth',
    });
  };

  if (disable3DFlip) {
    return (
      <section
        id="how-it-works"
        aria-label="How LUMO+ works notebook pages"
        className="scroll-mt-[56px] py-14 sm:py-20 px-4 sm:px-8 desk-wood-surface border-y border-[#b38a61]/25"
      >
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-2.5 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-journal-sans font-semibold uppercase tracking-widest text-[#e9d9b9]">
              <Bookmark className="w-3.5 h-3.5 text-[#c9a368]" aria-hidden="true" />
              <span>How the Journal Works</span>
            </div>
            <h2 className="fluid-journal-section text-[#f5ebd8] headline-balance">
              Five pages from crowded thoughts to calm momentum.
            </h2>
          </div>

          <div className="space-y-7">
            {SPREADS.map((spread) => (
              <article
                key={spread.code}
                className="leather-cover-surface rounded-xl p-2.5 sm:p-3.5 border border-[#b38a61]/30"
              >
                <div className="rounded-md overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-[#805638]/40">
                  <div className="border-b md:border-b-0 md:border-r border-[#805638]/25">
                    <LeftChapterPage spread={spread} total={SPREADS.length} />
                  </div>
                  <div>
                    <RightSpreadPage
                      panelIndex={spread.index}
                      onOpenApp={onOpenApp}
                      interactiveEnergy={interactiveEnergy}
                      setInteractiveEnergy={setInteractiveEnergy}
                      interactiveTime={interactiveTime}
                      setInteractiveTime={setInteractiveTime}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="how-it-works"
      ref={trackRef}
      aria-label="How LUMO+ works 3D page-turning notebook"
      className="scroll-mt-[56px] relative h-[460vh] overflow-x-clip desk-wood-surface border-y border-[#b38a61]/25"
    >
      <div className="sticky top-[56px] h-[calc(100vh-56px)] w-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 py-3">
        {/* Top Bookmark Tabs & Page Counter */}
        <div className="max-w-5xl w-full mx-auto space-y-2 z-20">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[#f5ebd8]">
              <Bookmark className="w-4 h-4 text-[#c9a368] shrink-0" aria-hidden="true" />
              <span className="font-journal-display text-lg sm:text-xl font-semibold">
                How the Journal Works
              </span>
              <span className="text-[#b38a61]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-tabular text-xs font-medium text-[#e9d9b9]">
                Page {SPREADS[activeIndex].code} / 05
              </span>
            </div>

            <nav aria-label="Journal chapters" className="flex items-center gap-1.5">
              {SPREADS.map((spread) => {
                const isCurrent = spread.index === activeIndex;
                return (
                  <button
                    key={spread.code}
                    type="button"
                    aria-label={`${spread.code} ${spread.label}`}
                    onClick={() => scrollToSpread(spread.index)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`px-3 py-1.5 rounded-t-md text-xs font-journal-sans font-medium transition-colors whitespace-nowrap min-h-[36px] border border-b-0 ${
                      isCurrent
                        ? 'bg-[#f5ebd8] text-[#33251d] border-[#e9d9b9]'
                        : 'bg-[#513521] text-[#e9d9b9] border-[#b38a61]/30 hover:bg-[#805638]'
                    }`}
                  >
                    <span>{spread.code}</span>
                    <span className="hidden lg:inline"> · {spread.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="h-[3px] w-full bg-[#513521] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#c9a368] origin-left"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
        </div>

        {/* 3D Open Leather Journal Stage */}
        <div className="max-w-5xl w-full mx-auto flex-1 min-h-0 my-2 flex items-center justify-center">
          <div className="w-full h-full max-h-[540px] leather-cover-surface rounded-xl p-2.5 sm:p-3.5 border border-[#b38a61]/40 relative flex flex-col">
            {/* Inner stitched leather edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-lg border border-dashed border-[#b38a61]/30"
            />

            {/* Stacked parchment edges + 3D flipping book */}
            <div className="relative flex-1 min-h-0 rounded-md journal-page-stack-left journal-page-stack-right">
              <div className="journal-3d-stage relative w-full h-full">
                {/* Base Left Page (Spread 01 Left) */}
                <div className="absolute top-0 bottom-0 left-0 w-1/2 rounded-l-md overflow-hidden border-r border-[#805638]/25">
                  <LeftChapterPage spread={SPREADS[0]} total={SPREADS.length} />
                </div>

                {/* Base Right Page (Spread 05 Right) */}
                <div className="absolute top-0 bottom-0 right-0 w-1/2 rounded-r-md overflow-hidden border-l border-[#805638]/25">
                  <RightSpreadPage
                    panelIndex={4}
                    onOpenApp={onOpenApp}
                    interactiveEnergy={interactiveEnergy}
                    setInteractiveEnergy={setInteractiveEnergy}
                    interactiveTime={interactiveTime}
                    setInteractiveTime={setInteractiveTime}
                  />
                </div>

                {/* 4 Double-Sided 3D Turning Leaves connecting Spreads 01->05 */}
                {[0, 1, 2, 3].map((leafIndex) => (
                  <BookLeaf
                    key={leafIndex}
                    leafIndex={leafIndex}
                    scrollYProgress={scrollYProgress}
                    frontSpreadIndex={leafIndex}
                    backSpread={SPREADS[leafIndex + 1]}
                    totalSpreads={SPREADS.length}
                    onOpenApp={onOpenApp}
                    interactiveEnergy={interactiveEnergy}
                    setInteractiveEnergy={setInteractiveEnergy}
                    interactiveTime={interactiveTime}
                    setInteractiveTime={setInteractiveTime}
                  />
                ))}

                {/* Center Recessed Spine Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 z-50 journal-spine-gutter"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Page Turning Controls */}
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 z-20">
          <span className="font-journal-sans text-xs text-[#e9d9b9]">
            {activeIndex < SPREADS.length - 1
              ? 'Scroll down to turn each parchment page smoothly'
              : 'Final chapter reached — scroll onward to inspect desk inserts'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSpread(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous journal page"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-[#b38a61]/45 bg-[#513521] hover:bg-[#805638] text-xs font-journal-sans font-medium text-[#f5ebd8] disabled:opacity-40 min-h-[38px] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Previous Page</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSpread(activeIndex + 1)}
              disabled={activeIndex === SPREADS.length - 1}
              aria-label="Next journal page"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-[#b38a61]/45 bg-[#f5ebd8] hover:bg-[#e9d9b9] text-xs font-journal-sans font-semibold text-[#33251d] disabled:opacity-40 min-h-[38px] transition-colors"
            >
              <span>Turn Page</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

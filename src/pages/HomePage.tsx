import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Accessibility,
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  Brain,
  Check,
  Compass,
  Eye,
  Feather,
  HeartHandshake,
  Layers,
  Menu,
  Mic,
  PauseCircle,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { HowItWorksHorizontal } from '../components/HowItWorksHorizontal';
import { buildAdaptivePlan } from '../engine/adaptiveEngine';
import { createStarterTasks, DEFAULT_ACCESSIBILITY } from '../services/storage';
import { AccessibilitySettings, CapacityCheckIn } from '../types/lumo';

interface HomePageProps {
  onGetStarted: () => void;
  onOpenApp: () => void;
  onOpenAccessibility: () => void;
  accessibility: AccessibilitySettings;
  initialJournalOpen?: boolean;
}

type PreviewPresetId = 'low' | 'medium' | 'high';

interface PreviewPreset {
  id: PreviewPresetId;
  label: string;
  sublabel: string;
  checkIn: CapacityCheckIn;
}

const PREVIEW_PRESETS: PreviewPreset[] = [
  {
    id: 'low',
    label: 'Low Energy',
    sublabel: 'Scattered · 15 min',
    checkIn: {
      id: 'preview_low',
      energy: 'low',
      focus: 'scattered',
      availableMinutes: 15,
      startingDifficulty: 'overwhelming',
      timestamp: '2026-01-01T09:00:00.000Z',
    },
  },
  {
    id: 'medium',
    label: 'Steady Pace',
    sublabel: 'Moderate · 30 min',
    checkIn: {
      id: 'preview_medium',
      energy: 'medium',
      focus: 'moderate',
      availableMinutes: 30,
      startingDifficulty: 'manageable',
      timestamp: '2026-01-01T09:00:00.000Z',
    },
  },
  {
    id: 'high',
    label: 'Deep Focus',
    sublabel: 'High · 60 min',
    checkIn: {
      id: 'preview_high',
      energy: 'high',
      focus: 'deep',
      availableMinutes: 60,
      startingDifficulty: 'easy',
      timestamp: '2026-01-01T09:00:00.000Z',
    },
  },
];

function FountainPenIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 260"
      className="w-11 h-44 drop-shadow-[0_14px_12px_rgba(10,5,2,0.55)] select-none"
    >
      {/* Pen Body */}
      <rect x="22" y="42" width="20" height="164" rx="8" fill="#23160f" />
      <rect x="24" y="44" width="6" height="158" rx="3" fill="#513521" opacity="0.55" />
      {/* Brass Bands */}
      <rect x="21" y="96" width="22" height="7" rx="1.5" fill="#c9a368" />
      <rect x="21" y="40" width="22" height="5" rx="1.5" fill="#b38a61" />
      {/* Pocket Clip */}
      <rect x="38" y="48" width="4" height="56" rx="2" fill="#d7b67c" />
      {/* Grip Section */}
      <path d="M24 204 L40 204 L37 224 L27 224 Z" fill="#302016" />
      {/* Gold Nib */}
      <path d="M27 224 L37 224 L32 254 Z" fill="#d7b67c" />
      <line x1="32" y1="229" x2="32" y2="253" stroke="#513521" strokeWidth="1.2" />
      <circle cx="32" cy="236" r="1.6" fill="#513521" />
    </svg>
  );
}

function BrassPaperclip() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 74"
      className="w-7 h-14 drop-shadow-sm select-none"
    >
      <path
        d="M12 58 L12 18 C12 9 25 9 25 18 L25 56 C25 65 9 65 9 54 L9 24 C9 17 20 17 20 24 L20 50"
        fill="none"
        stroke="#c9a368"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const HomePage: React.FC<HomePageProps> = ({
  onGetStarted,
  onOpenApp,
  onOpenAccessibility,
  accessibility,
  initialJournalOpen = false,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [previewPresetId, setPreviewPresetId] = useState<PreviewPresetId>('low');
  const [checkedPreviewIds, setCheckedPreviewIds] = useState<string[]>([]);
  const [journalOpened, setJournalOpened] = useState<boolean>(() => {
    if (initialJournalOpen) return true;
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash === '#how-it-works' || hash === '#features' || hash === '#home-accessibility') {
        return true;
      }
    }
    return false;
  });

  const [prefersSystemReducedMotion, setPrefersSystemReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersSystemReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const isReducedMotion = accessibility.reducedMotion || prefersSystemReducedMotion;

  const previewTasks = useMemo(() => createStarterTasks(), []);
  const activePreset = useMemo(
    () => PREVIEW_PRESETS.find((p) => p.id === previewPresetId) ?? PREVIEW_PRESETS[0],
    [previewPresetId]
  );

  // Real Adaptive Capacity Engine running live inside the journal page
  const previewPlan = useMemo(
    () =>
      buildAdaptivePlan(
        previewTasks,
        activePreset.checkIn,
        DEFAULT_ACCESSIBILITY,
        'task_bio_reading',
        null
      ),
    [previewTasks, activePreset]
  );

  const togglePreviewTask = (taskId: string) => {
    setCheckedPreviewIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
    if (!journalOpened) {
      setJournalOpened(true);
    }
    window.setTimeout(
      () => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({
            behavior: isReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      },
      journalOpened ? 0 : 80
    );
  };

  return (
    <div className="min-h-screen overflow-x-clip desk-wood-surface text-[#f5ebd8] flex flex-col journal-focus-light">
      <a href="#home-main" className="skip-link">
        Skip to main content
      </a>

      {/* Notebook Leather Tab & Paper Bookmark Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#b38a61]/30 bg-[#261810]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-[56px] flex items-center justify-between gap-4">
          {/* Brand Spine Emblem */}
          <a
            href="#home-hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home-hero');
            }}
            className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <span className="w-7 h-7 rounded-sm leather-cover-surface border border-[#c9a368]/60 flex items-center justify-center">
              <Feather className="w-3.5 h-3.5 text-[#f5ebd8]" aria-hidden="true" />
            </span>
            <span className="font-journal-display text-2xl font-semibold tracking-wide text-[#f5ebd8] group-hover:text-[#e9d9b9] transition-colors">
              LUMO+
            </span>
          </a>

          {/* Stitched Leather Divider Tabs */}
          <nav
            aria-label="Journal section tabs"
            className="hidden md:flex items-center gap-2 text-xs font-journal-sans"
          >
            {[
              { id: 'home-hero', label: 'Home' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'features', label: 'Features' },
              { id: 'home-accessibility', label: 'Accessibility' },
            ].map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(tab.id);
                }}
                className="px-3.5 py-2 rounded-sm border border-dashed border-[#b38a61]/35 bg-[#3d281a] hover:bg-[#513521] text-[#e9d9b9] hover:text-[#f5ebd8] transition-colors whitespace-nowrap shrink-0"
              >
                {tab.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onGetStarted}
              className="px-3.5 py-2 rounded-sm border border-dashed border-[#b38a61]/35 bg-[#3d281a] hover:bg-[#513521] text-[#e9d9b9] hover:text-[#f5ebd8] transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </nav>

          {/* Bookmark Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenApp}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#f5ebd8] hover:bg-[#e9d9b9] text-[#33251d] text-xs font-journal-sans font-semibold border border-[#b38a61] shadow-sm transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <span>Open App</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
              className="md:hidden p-2 rounded-sm border border-[#b38a61]/45 bg-[#513521] text-[#f5ebd8] min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Stitched Leather Menu */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#b38a61]/30 bg-[#302016] px-5 py-4 space-y-2">
            <nav aria-label="Mobile journal navigation" className="flex flex-col gap-1.5">
              {[
                { id: 'home-hero', label: 'Home' },
                { id: 'how-it-works', label: 'How It Works' },
                { id: 'features', label: 'Features' },
                { id: 'home-accessibility', label: 'Accessibility' },
              ].map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className="px-3.5 py-2.5 rounded-sm border border-[#b38a61]/25 bg-[#3d281a] text-sm font-journal-sans font-medium text-[#f5ebd8] hover:bg-[#513521] min-h-[44px] flex items-center"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onGetStarted();
                }}
                className="px-3.5 py-2.5 rounded-sm border border-[#b38a61]/25 bg-[#3d281a] text-sm font-journal-sans font-medium text-[#f5ebd8] hover:bg-[#513521] min-h-[44px] flex items-center text-left"
              >
                Get Started
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onOpenApp();
                }}
                className="mt-1.5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#f5ebd8] text-[#33251d] text-sm font-journal-sans font-semibold min-h-[44px]"
              >
                <span>Open App</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="home-main" className="flex-1">
        {/* 1. Desk Opening Stage: Closed Leather Journal OR Unfolded Two-Page Notebook */}
        <section
          id="home-hero"
          aria-label="LUMO+ leather journal hero"
          className={`scroll-mt-[56px] px-4 sm:px-8 ${
            !journalOpened
              ? 'min-h-[calc(100vh-56px)] flex items-center py-8 sm:py-12'
              : 'pt-6 sm:pt-9 pb-12 sm:pb-16'
          }`}
        >
          <div className="max-w-6xl w-full mx-auto journal-3d-stage">
            <AnimatePresence mode="wait" initial={false}>
              {!journalOpened ? (
                /* CLOSED BROWN LEATHER JOURNAL COVER */
                <motion.div
                  key="closed-journal"
                  initial={isReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    isReducedMotion
                      ? { opacity: 0 }
                      : {
                          rotateY: -165,
                          opacity: 0,
                          transition: { duration: 0.46, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  style={{ transformOrigin: 'left center' }}
                  className="journal-3d-preserve relative flex items-center justify-center py-4 sm:py-8"
                >
                  {/* Decorative Fountain Pen Beside the Journal on Desk */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:flex flex-col items-center mr-10 -rotate-[14deg] opacity-95"
                  >
                    <FountainPenIllustration />
                  </div>

                  {/* Closed Hardcover Leather Book */}
                  <div className="relative w-full max-w-[430px] journal-page-stack-right rounded-r-2xl rounded-l-md">
                    {/* Woven Olive Ribbon Bookmark Peeking Out Bottom */}
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-8 left-16 w-7 h-12 bg-[#77704e] shadow-lg z-0"
                      style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)' }}
                    />

                    <div className="relative z-10 leather-cover-surface rounded-r-2xl rounded-l-md p-6 sm:p-9 border border-[#b38a61]/45 min-h-[500px] sm:min-h-[545px] flex flex-col justify-between">
                      {/* Left Book Spine Crease & Binding Bands */}
                      <div
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 left-0 w-8 rounded-l-md bg-gradient-to-r from-[#1e120a]/70 via-[#3b2517]/30 to-transparent border-r border-[#1a0f08]/40"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute top-20 left-0 w-8 h-3 bg-[#805638]/25 border-y border-[#c9a368]/20"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute bottom-20 left-0 w-8 h-3 bg-[#805638]/25 border-y border-[#c9a368]/20"
                      />

                      {/* Stitched Leather Perimeter */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3.5 rounded-r-xl rounded-l-sm border border-dashed border-[#b38a61]/45"
                      />

                      {/* Brass Corner Guards */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#c9a368]/75 rounded-tr-lg"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#c9a368]/75 rounded-br-lg"
                      />

                      {/* Top Cover Inscription */}
                      <div className="pl-6 pt-2 flex items-center justify-between gap-3">
                        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#e9d9b9]/75">
                          Vol. I · Adaptive Edition
                        </span>
                        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#c9a368]/85">
                          No. 01
                        </span>
                      </div>

                      {/* Center Debossed LUMO+ Title Medallion */}
                      <div className="pl-6 my-auto py-8 text-center space-y-4">
                        <div className="mx-auto w-14 h-px bg-gradient-to-r from-transparent via-[#c9a368]/75 to-transparent" />
                        <h1 className="font-journal-display text-5xl sm:text-6xl font-semibold tracking-[0.06em] leather-emboss-title">
                          LUMO+
                        </h1>
                        <p className="font-journal-serif italic text-base sm:text-lg text-[#e9d9b9]/90">
                          The Adaptive Task Companion
                        </p>
                        <div className="mx-auto w-20 h-px bg-gradient-to-r from-transparent via-[#c9a368]/60 to-transparent" />

                        {/* Cream Parchment Belly-Band Note */}
                        <div className="mt-5 mx-auto max-w-[270px] cream-page-surface border border-[#b38a61] rounded-sm px-4 py-3 shadow-md -rotate-[0.8deg]">
                          <p className="font-journal-hand text-xl text-[var(--journal-ink)] leading-snug">
                            &ldquo;Your capacity. Your pace. Your progress.&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Brass Clasp Opening CTA */}
                      <div className="pl-6 pb-2 space-y-3 text-center">
                        <button
                          type="button"
                          onClick={() => setJournalOpened(true)}
                          className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-sm bg-[#f5ebd8] hover:bg-[#e9d9b9] text-[#33251d] font-journal-sans font-semibold text-sm sm:text-base border-2 border-[#c9a368] shadow-[0_8px_20px_rgba(12,6,2,0.5)] transition-colors min-h-[48px]"
                        >
                          <BookOpen className="w-4 h-4 text-[#513521] shrink-0" aria-hidden="true" />
                          <span>Open Your Journal</span>
                          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                        </button>

                        <div className="flex items-center justify-center gap-4 text-xs font-journal-sans text-[#e9d9b9]/85">
                          <button
                            type="button"
                            onClick={() => setJournalOpened(true)}
                            className="underline underline-offset-4 hover:text-[#f5ebd8]"
                          >
                            Skip cover &amp; enter
                          </button>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={onGetStarted}
                            className="underline underline-offset-4 hover:text-[#f5ebd8]"
                          >
                            Jump to Onboarding
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* OPEN TWO-PAGE LEATHER JOURNAL SPREAD */
                <motion.div
                  key="open-journal"
                  initial={
                    isReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, rotateY: 16, scale: 0.985 }
                  }
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  transition={{ duration: isReducedMotion ? 0.01 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="relative"
                >
                  {/* Physical Leather Backing Jacket */}
                  <div className="leather-cover-surface rounded-2xl p-3 sm:p-5 border border-[#b38a61]/40 relative">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 rounded-xl border border-dashed border-[#b38a61]/30"
                    />

                    {/* Subtle Clasp Control to Close Journal */}
                    <div className="flex items-center justify-between gap-3 px-2 pb-2.5 text-xs font-journal-sans text-[#e9d9b9]/90">
                      <span className="inline-flex items-center gap-2">
                        <span className="font-mono-tabular uppercase tracking-wider text-[#c9a368]">
                          Open Folio
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Resting on your desk</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setJournalOpened(false)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-[#b38a61]/35 bg-[#302016]/60 hover:bg-[#302016] text-[#e9d9b9] transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Close Cover</span>
                      </button>
                    </div>

                    {/* Stacked Cream Pages */}
                    <div className="relative rounded-md journal-page-stack-left journal-page-stack-right">
                      <div className="grid grid-cols-1 lg:grid-cols-2 rounded-md overflow-hidden border border-[#805638]/40 text-[var(--journal-ink)] relative">
                        {/* Center Recessed Book Spine Shadow */}
                        <div
                          aria-hidden="true"
                          className="hidden lg:block pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 z-20 journal-spine-gutter"
                        />

                        {/* LEFT PAGE: Brand Narrative & Entry Actions */}
                        <div className="cream-page-ruled p-5 sm:p-7 lg:p-9 flex flex-col justify-between relative border-b lg:border-b-0 lg:border-r border-[#805638]/25">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 bottom-0 left-6 sm:left-8 w-px bg-[#9d5c46]/25"
                          />

                          <div className="pl-4 sm:pl-5 space-y-5">
                            <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--journal-ink-soft)] border-b border-[#805638]/20 pb-2">
                              <span>Entry 01 · LUMO+ Companion</span>
                              <span className="whitespace-nowrap">Your Pace</span>
                            </div>

                            <h1 className="fluid-journal-hero text-[var(--journal-ink)] headline-balance">
                              Your productivity, written at your own pace.
                            </h1>

                            <p className="font-journal-serif text-base text-[var(--journal-ink-soft)] leading-relaxed">
                              Some days carry steady focus and room for deep work. Other days,
                              crossing off one gentle two-minute step is victory enough. LUMO+ reads
                              your current energy, attention, and time window—then reshapes your
                              daily plan around reality.
                            </p>

                            <div className="inline-block bg-[#e9d9b9]/85 border border-[#805638]/30 px-4 py-2 rounded-sm -rotate-[0.8deg]">
                              <p className="font-journal-hand text-xl text-[var(--journal-ink)] leading-snug">
                                &ldquo;No red overdue ink. Just today&apos;s honest capacity.&rdquo;
                              </p>
                            </div>
                          </div>

                          <div className="pl-4 sm:pl-5 pt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <button
                              type="button"
                              onClick={onGetStarted}
                              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#513521] hover:bg-[#302016] text-[#f5ebd8] font-journal-sans font-semibold text-sm sm:text-base border border-[#302016] transition-colors min-h-[46px] whitespace-nowrap"
                            >
                              <span>Start Your Journey</span>
                              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              onClick={() => scrollToSection('how-it-works')}
                              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm border border-[#805638]/55 bg-[#f5ebd8] hover:bg-[#e9d9b9] text-[var(--journal-ink)] font-journal-sans font-medium text-sm sm:text-base transition-colors min-h-[46px] whitespace-nowrap"
                            >
                              <span>Explore the Journal</span>
                            </button>
                          </div>
                        </div>

                        {/* RIGHT PAGE: Live Adaptive Engine Daily Planner Spread */}
                        <div className="cream-page-ruled p-5 sm:p-7 lg:p-9 flex flex-col justify-between relative">
                          {/* Olive Woven Ribbon Bookmark at Spine Top */}
                          <div
                            aria-hidden="true"
                            className="hidden sm:block absolute top-0 right-8 w-5 h-14 bg-[#77704e] shadow-md"
                            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
                          />

                          <div className="space-y-4">
                            <div className="border-b border-[#805638]/25 pb-2.5 pr-8">
                              <div className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--journal-ink-soft)]">
                                Interactive Daily Page · Real Engine
                              </div>
                              <div className="font-journal-display text-2xl sm:text-3xl font-semibold text-[var(--journal-ink)] mt-0.5">
                                {previewPlan.modeTitle}
                              </div>
                            </div>

                            {/* Capacity Selector Written onto Page */}
                            <div className="space-y-2">
                              <div
                                role="radiogroup"
                                aria-label="Preview your current capacity"
                                className="grid grid-cols-3 gap-2"
                              >
                                {PREVIEW_PRESETS.map((preset) => {
                                  const active = preset.id === previewPresetId;
                                  return (
                                    <button
                                      key={preset.id}
                                      type="button"
                                      role="radio"
                                      aria-checked={active}
                                      onClick={() => setPreviewPresetId(preset.id)}
                                      className={`px-2.5 py-2 rounded-sm text-xs font-journal-sans font-medium border min-h-[38px] whitespace-nowrap ${
                                        active
                                          ? 'bg-[#513521] text-[#f5ebd8] border-[#302016]'
                                          : 'bg-[#e9d9b9]/65 text-[var(--journal-ink)] border-[#805638]/35 hover:bg-[#e9d9b9]'
                                      }`}
                                    >
                                      {preset.label}
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-xs font-journal-sans text-[var(--journal-ink-soft)]">
                                <SlidersHorizontal className="w-3.5 h-3.5 text-[#513521]" aria-hidden="true" />
                                <span className="font-medium text-[var(--journal-ink)]">
                                  {activePreset.sublabel}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{previewPlan.paceNote}</span>
                              </div>
                            </div>

                            {/* Checkable Ruled Planner Lines */}
                            <div className="space-y-2">
                              {previewPlan.recommended.map((item, idx) => {
                                const isChecked = checkedPreviewIds.includes(item.task.id);
                                return (
                                  <button
                                    key={item.task.id}
                                    type="button"
                                    onClick={() => togglePreviewTask(item.task.id)}
                                    aria-pressed={isChecked}
                                    className={`w-full text-left p-3 rounded-sm border transition-colors flex items-start gap-3 ${
                                      idx === 0
                                        ? 'bg-[#e9d9b9]/85 border-[#513521]/45'
                                        : 'bg-[#f5ebd8]/75 border-[#805638]/25 hover:bg-[#e9d9b9]/50'
                                    }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`w-5 h-5 mt-0.5 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                                        isChecked
                                          ? 'bg-[#513521] border-[#302016] text-[#f5ebd8]'
                                          : 'border-[#513521]/60 bg-[#f5ebd8]'
                                      }`}
                                    >
                                      {isChecked && <Check className="w-3.5 h-3.5" />}
                                    </span>

                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="flex items-center justify-between gap-2 text-[11px] font-journal-sans">
                                        <span className="font-semibold uppercase tracking-wider text-[#513521]">
                                          {item.fitLabel}
                                        </span>
                                        <span className="font-mono-tabular text-[var(--journal-ink-soft)]">
                                          {item.task.category} · {item.task.estimatedMinutes}m
                                        </span>
                                      </div>

                                      <div
                                        className={`font-journal-serif text-sm sm:text-base font-semibold ${
                                          isChecked
                                            ? 'line-through text-[var(--journal-ink-soft)]'
                                            : 'text-[var(--journal-ink)]'
                                        }`}
                                      >
                                        {item.task.title}
                                      </div>

                                      <p className="font-journal-sans text-xs text-[var(--journal-ink-soft)] leading-relaxed">
                                        {item.reasons[0]}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Handwritten Capacity Margin Note */}
                          <div className="pt-5 mt-4 border-t border-[#805638]/25 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-journal-hand text-lg text-[var(--journal-ink)]">
                              {previewPlan.deferred.length > 0
                                ? `${previewPlan.deferred.length} heavy ${
                                    previewPlan.deferred.length === 1 ? 'task' : 'tasks'
                                  } tucked aside for higher energy`
                                : 'All realistic priorities fit cleanly today'}
                            </span>
                            <span className="font-mono-tabular text-xs text-[var(--journal-ink-soft)]">
                              {previewPlan.recommended.length} shown
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 2. How It Works — 3D Page-Turning Leather Notebook */}
        <HowItWorksHorizontal
          reducedMotion={accessibility.reducedMotion}
          onOpenApp={onGetStarted}
        />

        {/* 3. Features as Physical Journal Inserts on the Desk */}
        <section
          id="features"
          aria-label="LUMO+ journal features"
          className="scroll-mt-[56px] px-4 sm:px-8 py-16 sm:py-24 desk-wood-surface"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="max-w-3xl space-y-3">
              <div className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#c9a368]">
                Journal Inserts &amp; Tools
              </div>
              <h2 className="fluid-journal-section text-[#f5ebd8] headline-balance">
                Every workflow crafted like a physical tool on your desk.
              </h2>
              <p className="font-journal-serif text-base sm:text-lg text-[#e9d9b9]/90 leading-relaxed">
                From scribbled capture notes to gentle mid-day capacity switches, each page insert
                lowers friction and keeps momentum safe.
              </p>
            </div>

            {/* Distinct Physical Paper, Sticky Note, Clipped Sheet, and Leather Tab Compositions */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-start text-[var(--journal-ink)]">
              {/* 1. Brain Dump — Paperclip Note Sheet */}
              <article className="md:col-span-5 relative pt-4">
                <div className="absolute -top-2 left-8 z-20">
                  <BrassPaperclip />
                </div>
                <div className="cream-page-ruled p-6 sm:p-7 rounded-sm border border-[#b38a61] shadow-[0_14px_28px_rgba(12,6,2,0.42)] -rotate-[0.6deg] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#805638]/25 pb-2 text-xs font-journal-sans font-semibold text-[#513521]">
                    <span className="inline-flex items-center gap-1.5">
                      <Brain className="w-4 h-4" aria-hidden="true" />
                      <span>01 · Brain Dump Sheet</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--journal-olive-dark)]">
                      <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                      Voice &amp; Text
                    </span>
                  </div>
                  <h3 className="font-journal-display text-2xl font-semibold">
                    Brain Dump
                  </h3>
                  <p className="font-journal-serif text-sm text-[var(--journal-ink-soft)] leading-relaxed">
                    Capture messy thoughts by typing or browser voice recognition, then review
                    extracted tasks, priorities, and durations before saving.
                  </p>
                  <div className="bg-[#e9d9b9]/75 border border-[#805638]/25 p-3 rounded-sm font-journal-hand text-lg">
                    &ldquo;Just say it all out loud—sort it gently later.&rdquo;
                  </div>
                </div>
              </article>

              {/* 2. Adaptive Capacity Engine — Ruled Planner Index Card */}
              <article className="md:col-span-7 cream-page-surface p-6 sm:p-7 rounded-sm border-t-4 border-t-[#513521] border border-[#b38a61] shadow-[0_14px_28px_rgba(12,6,2,0.42)] space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-[#805638]/20 pb-2.5 text-xs font-mono-tabular text-[var(--journal-ink-soft)]">
                  <span className="inline-flex items-center gap-1.5 font-journal-sans font-semibold text-[#513521]">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    02 · Adaptive Capacity Engine
                  </span>
                  <span>Explainable Scoring</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-7 space-y-2">
                    <h3 className="font-journal-display text-2xl font-semibold">
                      Capacity-First Prioritization
                    </h3>
                    <p className="font-journal-serif text-sm text-[var(--journal-ink-soft)] leading-relaxed">
                      Scores every task against your energy, focus, time window, deadline urgency,
                      and perceived resistance with plain-language explanations.
                    </p>
                  </div>
                  <div className="sm:col-span-5 bg-[#e9d9b9]/80 border border-[#805638]/30 p-3.5 rounded-sm space-y-1.5 text-xs font-journal-sans">
                    <div className="flex justify-between">
                      <span className="font-semibold">Time fit</span>
                      <span className="font-mono-tabular">10m ≤ 15m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Friction</span>
                      <span>Low start</span>
                    </div>
                    <div className="flex justify-between text-[#513521] font-semibold">
                      <span>Verdict</span>
                      <span>Recommended</span>
                    </div>
                  </div>
                </div>
              </article>

              {/* 3. One Thing Mode — Tilted Square Parchment Sticky Note */}
              <article className="md:col-span-4 bg-[#e9d9b9] p-6 rounded-sm border border-[#b38a61] shadow-[0_16px_26px_rgba(12,6,2,0.44)] rotate-[1.1deg] space-y-4 relative">
                <div
                  aria-hidden="true"
                  className="w-16 h-3.5 bg-[#c9a368]/45 mx-auto -mt-8 mb-2 rounded-xs"
                />
                <div className="flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#513521]">
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>03 · Sticky Focus Card</span>
                </div>
                <h3 className="font-journal-display text-2xl font-semibold">One Thing Mode</h3>
                <p className="font-journal-serif text-sm text-[var(--journal-ink-soft)] leading-relaxed">
                  Narrows your desk down to one calm, realistic priority when energy is low or
                  starting feels overwhelming.
                </p>
                <div className="border-t border-[#805638]/25 pt-2.5 font-journal-hand text-lg text-[#33251d]">
                  One line now. Everything else waits politely.
                </div>
              </article>

              {/* 4. Make It Smaller — Serrated Micro-Step Checklist Slip */}
              <article className="md:col-span-4 cream-page-ruled p-6 rounded-b-sm border border-[#b38a61] border-t-2 border-t-dashed border-t-[#805638] shadow-[0_14px_26px_rgba(12,6,2,0.4)] space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#513521]">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>04 · Micro-Step Slip</span>
                </div>
                <h3 className="font-journal-display text-2xl font-semibold">Make It Smaller</h3>
                <p className="font-journal-serif text-sm text-[var(--journal-ink-soft)] leading-relaxed">
                  Breaks intimidating tasks into editable 2 to 10 minute steps via server-side AI
                  or reliable offline decomposition.
                </p>
                <ul className="space-y-1.5 text-xs font-journal-sans border-t border-[#805638]/20 pt-2.5">
                  <li className="flex justify-between">
                    <span>[x] Open blank draft</span>
                    <span className="font-mono-tabular">2 min</span>
                  </li>
                  <li className="flex justify-between">
                    <span>[ ] Write 3 bullet points</span>
                    <span className="font-mono-tabular">5 min</span>
                  </li>
                </ul>
              </article>

              {/* 5. Capacity Switch — Stitched Leather Tab Strip */}
              <article className="md:col-span-4 leather-cover-surface text-[#f5ebd8] p-6 rounded-md border border-[#b38a61]/50 -rotate-[0.7deg] space-y-4">
                <div className="flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#e9d9b9]">
                  <ArrowRightLeft className="w-4 h-4 text-[#c9a368]" aria-hidden="true" />
                  <span>05 · Stitched Tab Switch</span>
                </div>
                <h3 className="font-journal-display text-2xl font-semibold text-[#f5ebd8]">
                  Capacity Switch
                </h3>
                <p className="font-journal-serif text-sm text-[#e9d9b9]/90 leading-relaxed">
                  Recalibrate mid-session when energy drops or returns without erasing notes or
                  elapsed focus time.
                </p>
                <div className="grid grid-cols-3 gap-1.5 pt-1 text-center text-[11px] font-journal-sans">
                  <span className="py-1.5 rounded-sm bg-[#302016]/75 border border-[#b38a61]/30">
                    Low
                  </span>
                  <span className="py-1.5 rounded-sm bg-[#f5ebd8] text-[#33251d] font-semibold">
                    Steady
                  </span>
                  <span className="py-1.5 rounded-sm bg-[#302016]/75 border border-[#b38a61]/30">
                    Deep
                  </span>
                </div>
              </article>

              {/* 6. Pick Up Where I Left Off — Bookmarked Folded Page */}
              <article className="md:col-span-6 cream-page-surface p-6 sm:p-7 rounded-sm border border-[#b38a61] shadow-[0_14px_26px_rgba(12,6,2,0.4)] relative overflow-hidden space-y-3.5">
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-6 w-5 h-14 bg-[#77704e] shadow"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)' }}
                />
                <div className="flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#513521]">
                  <PauseCircle className="w-4 h-4" aria-hidden="true" />
                  <span>06 · Woven Ribbon Bookmark</span>
                </div>
                <h3 className="font-journal-display text-2xl font-semibold pr-8">
                  Pick Up Where I Left Off
                </h3>
                <p className="font-journal-serif text-sm text-[var(--journal-ink-soft)] leading-relaxed">
                  Remembers your last active task, completed micro-steps, working notes, and saved
                  next step across refreshes so resuming takes one click.
                </p>
                <div className="bg-[#e9d9b9]/75 border border-[#805638]/25 p-3 rounded-sm text-xs font-journal-sans">
                  Saved next step: &ldquo;Read glycolysis overview (12 min)&rdquo; · 1/3 complete
                </div>
              </article>

              {/* 7. Reality Mode — Rewritten Schedule Sheet */}
              <article className="md:col-span-6 cream-page-ruled p-6 sm:p-7 rounded-sm border border-[#b38a61] shadow-[0_14px_26px_rgba(12,6,2,0.4)] rotate-[0.4deg] space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#513521]">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  <span>07 · Gentle Schedule Revision</span>
                </div>
                <h3 className="font-journal-display text-2xl font-semibold">Reality Mode</h3>
                <p className="font-journal-serif text-sm text-[var(--journal-ink-soft)] leading-relaxed">
                  Gathers slipped or unfinished items without red alerts so you can keep for today,
                  defer gently, or let go safely.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-journal-sans">
                  <span className="line-through text-[var(--journal-ink-soft)]">
                    Missed yesterday
                  </span>
                  <span aria-hidden="true">→</span>
                  <span className="font-semibold text-[var(--journal-olive-dark)]">
                    Keep for today · Defer · Let go
                  </span>
                </div>
              </article>

              {/* 8. Accessibility Controls — Typography & Contrast Specimen Sheet */}
              <article
                id="home-accessibility"
                className="scroll-mt-[56px] md:col-span-12 cream-page-surface p-6 sm:p-9 rounded-sm border-2 border-[#b38a61] shadow-[0_18px_36px_rgba(12,6,2,0.48)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-7 space-y-3.5">
                  <div className="inline-flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#513521]">
                    <Accessibility className="w-4 h-4" aria-hidden="true" />
                    <span>08 · Accessibility Type Specimen &amp; Controls</span>
                  </div>
                  <h3 className="font-journal-display text-3xl sm:text-4xl font-semibold text-[var(--journal-ink)] headline-balance">
                    Built for neurodivergent minds, low-energy days, and assistive navigation.
                  </h3>
                  <p className="font-journal-serif text-sm sm:text-base text-[var(--journal-ink-soft)] leading-relaxed">
                    Scale text up to 20px, switch to High Contrast or Atkinson Hyperlegible, disable
                    page-turning animations, or enable Calm Low-Stimulation mode with hidden focus
                    timers.
                  </p>
                </div>

                <div className="lg:col-span-5 bg-[#e9d9b9]/75 border border-[#805638]/35 rounded-sm p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-journal-sans font-semibold text-[#513521]">
                    <Layers className="w-4 h-4" aria-hidden="true" />
                    <span>Included on every page</span>
                  </div>
                  <ul className="space-y-1.5 text-sm font-journal-serif text-[var(--journal-ink)]">
                    <li>• Standard (16px), Large (18px), and Extra Large (20px) scaling</li>
                    <li>• High-Contrast ink &amp; Atkinson Hyperlegible font toggle</li>
                    <li>• Automatic prefers-reduced-motion support</li>
                    <li>• First-Tab skip link &amp; crisp visible focus outlines</li>
                  </ul>
                  <button
                    type="button"
                    onClick={onOpenAccessibility}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#513521] hover:bg-[#302016] text-[#f5ebd8] text-sm font-journal-sans font-medium transition-colors min-h-[44px]"
                  >
                    <span>Open Accessibility Settings</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 4. Final Closing Journal Page */}
        <section className="px-4 sm:px-8 pb-16 sm:pb-24 desk-wood-surface">
          <div className="max-w-4xl mx-auto leather-cover-surface rounded-2xl p-3 sm:p-5 border border-[#b38a61]/40">
            <div className="cream-page-ruled rounded-md p-8 sm:p-14 text-center text-[var(--journal-ink)] space-y-6 border border-[#805638]/40">
              <div className="font-mono-tabular text-xs uppercase tracking-[0.22em] text-[var(--journal-ink-soft)]">
                Final Page · Begin Today
              </div>
              <h2 className="fluid-journal-hero text-[var(--journal-ink)] headline-balance">
                Every small step deserves a place.
              </h2>
              <p className="font-journal-serif text-base sm:text-lg text-[var(--journal-ink-soft)] max-w-xl mx-auto leading-relaxed">
                Open your journal. Start where you are—with an empty Brain Dump or a sample
                student day ready to explore.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-sm bg-[#513521] hover:bg-[#302016] text-[#f5ebd8] font-journal-sans font-semibold text-base transition-colors min-h-[48px] whitespace-nowrap"
                >
                  <span>Start Your Journey</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenApp}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm border border-[#805638]/55 bg-[#f5ebd8] hover:bg-[#e9d9b9] text-[var(--journal-ink)] font-journal-sans font-medium text-base transition-colors min-h-[48px] whitespace-nowrap"
                >
                  <span>Open Workspace</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 5. Inside Back Cover Leather Footer */}
      <footer className="leather-cover-surface border-t-2 border-[#b38a61]/40 px-5 sm:px-8 py-12 text-[#e9d9b9] relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-lg border border-dashed border-[#b38a61]/25"
        />
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
          <div className="md:col-span-5 space-y-3">
            <div className="inline-block border border-[#c9a368]/45 bg-[#302016]/55 px-4 py-2 rounded-sm">
              <div className="font-journal-display text-2xl font-semibold leather-emboss-title">
                LUMO+
              </div>
              <div className="font-journal-hand text-base text-[#e9d9b9]/90">
                Ex Libris · Adaptive Task Companion
              </div>
            </div>
            <p className="font-journal-serif text-sm text-[#e9d9b9]/85 leading-relaxed max-w-sm">
              Your capacity. Your pace. Your progress. Built for calm, realistic momentum without
              guilt or burnout.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <div className="font-mono-tabular text-xs uppercase tracking-wider text-[#c9a368]">
              Index
            </div>
            <ul className="space-y-2 text-sm font-journal-sans">
              <li>
                <a
                  href="#home-hero"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('home-hero');
                  }}
                  className="hover:text-[#f5ebd8] underline-offset-4 hover:underline"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('how-it-works');
                  }}
                  className="hover:text-[#f5ebd8] underline-offset-4 hover:underline"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('features');
                  }}
                  className="hover:text-[#f5ebd8] underline-offset-4 hover:underline"
                >
                  Features
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="hover:text-[#f5ebd8] underline-offset-4 hover:underline text-left"
                >
                  Get Started
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenApp}
                  className="hover:text-[#f5ebd8] underline-offset-4 hover:underline text-left"
                >
                  Open App
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <div className="font-mono-tabular text-xs uppercase tracking-wider text-[#c9a368]">
              Accessibility &amp; Privacy
            </div>
            <p className="font-journal-serif text-xs sm:text-sm text-[#e9d9b9]/85 leading-relaxed">
              Tasks, capacity check-ins, notes, and accessibility settings are saved locally in
              your browser. AI parsing runs through a server-side proxy with a deterministic offline
              fallback.
            </p>
            <button
              type="button"
              onClick={onOpenAccessibility}
              className="text-xs sm:text-sm font-journal-sans font-medium text-[#f5ebd8] underline underline-offset-4 hover:text-[#c9a368]"
            >
              Configure accessibility preferences
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

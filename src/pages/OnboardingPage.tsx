import React from 'react';
import { ArrowRight, BookOpen, Brain, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  JournalButton,
  PaperCard,
  StickyNote,
} from '../components/journal/JournalPrimitives';

interface OnboardingPageProps {
  onStartFresh: () => void;
  onStartWithSampleDay: () => void;
  onOpenAccessibility: () => void;
  onBackHome?: () => void;
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  onStartFresh,
  onStartWithSampleDay,
  onOpenAccessibility,
  onBackHome,
}) => {
  return (
    <div className="min-h-screen desk-wood-surface text-[var(--text-primary)] p-0 sm:p-4 lg:p-8 flex items-center justify-center">
      <a href="#onboarding-main" className="skip-link">
        Skip to main content
      </a>

      {/* Leather Book Frame */}
      <div className="w-full max-w-[1200px] leather-cover-surface rounded-none sm:rounded-lg p-1.5 sm:p-4 lg:p-5 border border-[#b38a61]/25">
        {/* Top Leather Strip */}
        <header className="px-3 sm:px-4 pb-3 pt-2 flex items-center justify-between gap-4 text-[#f5ebd8] journal-focus-light">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2 font-journal-display text-2xl sm:text-3xl font-semibold leather-emboss-title whitespace-nowrap hover:opacity-90 transition-opacity"
          >
            <BookOpen className="w-5 h-5 text-[#c9a368]" aria-hidden="true" />
            <span>LUMO+</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-4">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="text-sm font-journal-sans font-medium text-[#e9d9b9] hover:text-[#f5ebd8] whitespace-nowrap min-h-[44px] px-2.5 rounded-sm"
              >
                Homepage
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAccessibility}
              className="text-sm font-journal-sans font-medium text-[#f5ebd8] underline underline-offset-4 hover:text-[#d7b67c] whitespace-nowrap min-h-[44px] px-2.5 rounded-sm"
            >
              Accessibility Options
            </button>
          </div>
        </header>

        {/* Open Two-Page Journal Spread */}
        <main
          id="onboarding-main"
          className="grid grid-cols-1 lg:grid-cols-[1fr_18px_1fr] cream-page-surface rounded-sm journal-page-stack-right border border-[#805638]/40 overflow-hidden"
        >
          {/* Left Page: Ex Libris & Primary Entry */}
          <section className="p-6 sm:p-9 lg:p-10 flex flex-col justify-between space-y-8 border-b lg:border-b-0 border-[var(--border-hairline)]">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono-tabular text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                Ex Libris · Opening Folio
              </div>

              <h1 className="fluid-journal-hero text-[var(--text-primary)] headline-balance">
                Your capacity. Your pace. Your progress.
              </h1>

              <p className="font-journal-hand text-2xl text-[var(--journal-olive-dark)]">
                A calm notebook that adapts to how your mind feels right now.
              </p>

              <p className="font-journal-serif text-base text-[var(--text-secondary)] leading-relaxed">
                Most task apps expect you to perform at full strength every hour of the day. LUMO+
                listens to your current energy, focus, time window, and starting friction—then
                shapes your task list and workspace to match.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch gap-3">
                <JournalButton
                  variant="leather"
                  size="lg"
                  onClick={onStartFresh}
                  className="justify-between sm:justify-center"
                >
                  <span>Start with a Brain Dump</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </JournalButton>

                <JournalButton
                  variant="parchment"
                  size="lg"
                  onClick={onStartWithSampleDay}
                >
                  <span>Try with a realistic student day</span>
                </JournalButton>
              </div>

              <p className="text-xs font-journal-sans text-[var(--text-muted)]">
                No account needed. Your notes, check-ins, and steps stay locally on your device.
              </p>
            </div>
          </section>

          {/* Center Book Spine Seam */}
          <div aria-hidden="true" className="hidden lg:block journal-spine-gutter" />

          {/* Right Page: Ruled Journal Guide */}
          <section
            aria-label="How LUMO+ adapts to you"
            className="cream-page-ruled p-6 sm:p-9 lg:p-10 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                Inside this notebook
              </div>

              <PaperCard className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent-plum)] shrink-0">
                    <Brain className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
                    01. Unload messy thoughts
                  </h2>
                </div>
                <p className="font-journal-serif text-sm text-[var(--text-secondary)] leading-relaxed">
                  Type or speak whatever is weighing on your mind. Review clean tasks with realistic
                  durations before saving anything.
                </p>
              </PaperCard>

              <PaperCard className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent-plum)] shrink-0">
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
                    02. Match your real capacity
                  </h2>
                </div>
                <p className="font-journal-serif text-sm text-[var(--text-secondary)] leading-relaxed">
                  Low energy shifts the workspace into One Thing Mode. High energy and deep focus
                  unlock a prioritized deep-work queue.
                </p>
              </PaperCard>

              <PaperCard className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent-plum)] shrink-0">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h2 className="font-journal-display text-xl font-semibold text-[var(--text-primary)]">
                    03. Shrink overwhelming starts
                  </h2>
                </div>
                <p className="font-journal-serif text-sm text-[var(--text-secondary)] leading-relaxed">
                  Break daunting work into gentle 2–10 minute steps, switch capacity mid-day without
                  losing notes, and recover missed plans without guilt.
                </p>
              </PaperCard>
            </div>

            <StickyNote tilt="right" label="Notebook philosophy">
              <p className="font-journal-hand text-xl text-[var(--text-primary)] leading-snug">
                “Work should fit people—not force people to fit the tool.”
              </p>
            </StickyNote>
          </section>
        </main>
      </div>
    </div>
  );
};

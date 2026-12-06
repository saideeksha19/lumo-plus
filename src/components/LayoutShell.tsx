import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Activity,
  ArrowRightLeft,
  BookOpen,
  Brain,
  Clock,
  Compass,
  History,
  Home,
  Menu,
  Play,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AccessibilitySettings, AppPage, CapacityCheckIn, Task } from '../types/lumo';
import {
  Bookmark,
  JournalButton,
  LeatherTab,
  PageTransition,
} from './journal/JournalPrimitives';

interface LayoutShellProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  onOpenCapacitySwitch: () => void;
  capacity: CapacityCheckIn;
  activeTask: Task | null;
  onResumeActiveTask: () => void;
  accessibility: AccessibilitySettings;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppPage;
  label: string;
  folio: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', folio: 'I', icon: Compass },
  { id: 'brain_dump', label: 'Brain Dump', folio: 'II', icon: Brain },
  { id: 'check_in', label: 'Check-In', folio: 'III', icon: SlidersHorizontal },
  { id: 'focus', label: 'Focus Space', folio: 'IV', icon: Play },
  { id: 'history', label: 'Progress', folio: 'V', icon: History },
  { id: 'accessibility', label: 'Accessibility', folio: 'VI', icon: Accessibility },
];

const PAGE_LABELS: Record<AppPage, string> = {
  home: 'Homepage',
  onboarding: 'Welcome Folio',
  dashboard: 'Daily Spread',
  brain_dump: 'Brain Dump Pad',
  task_detail: 'Task Breakdown',
  focus: 'Focus Sheet',
  check_in: 'Capacity Check-In',
  history: 'Progress Ledger',
  accessibility: 'Notebook Preferences',
};

export const LayoutShell: React.FC<LayoutShellProps> = ({
  currentPage,
  onNavigate,
  onOpenCapacitySwitch,
  capacity,
  activeTask,
  onResumeActiveTask,
  accessibility,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    mainRef.current?.focus();
  }, [currentPage]);

  const handleNav = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <div className="min-h-screen desk-wood-surface text-[var(--text-primary)] p-0 sm:p-3 lg:p-5 flex justify-center">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Bound Leather Journal Frame */}
      <div className="w-full max-w-[1380px] leather-cover-surface rounded-none sm:rounded-lg p-1 sm:p-3 lg:p-4 flex flex-col lg:flex-row relative border border-[#b38a61]/25 min-h-screen sm:min-h-[calc(100vh-1.5rem)] lg:min-h-[calc(100vh-2.5rem)]">
        {/* Decorative Brass Corner Mounts (desktop outer corners) */}
        <span
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#c9a368]/60 rounded-tl-xs"
        />
        <span
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#c9a368]/60 rounded-bl-xs"
        />
        <span
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#c9a368]/60 rounded-tr-xs"
        />
        <span
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#c9a368]/60 rounded-br-xs"
        />

        {/* Desktop Left Leather Index Spine & Bookmarks */}
        <aside
          aria-label="Primary navigation"
          className="hidden lg:flex lg:w-72 shrink-0 flex-col justify-between p-4 pr-3 text-[#f5ebd8] journal-focus-light select-none"
        >
          <div className="space-y-6">
            {/* Debossed Journal Crest */}
            <div className="px-2 pt-1 pb-3 border-b border-dashed border-[#b38a61]/30">
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="text-left group w-full rounded-sm focus-visible:outline-2"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#c9a368] shrink-0" aria-hidden="true" />
                  <span className="font-journal-display text-3xl font-semibold tracking-tight leather-emboss-title group-hover:opacity-90 transition-opacity">
                    LUMO+
                  </span>
                </div>
                <p className="font-journal-hand text-base text-[#d7b67c] pl-6 -mt-0.5">
                  Adaptive Task Journal
                </p>
              </button>
            </div>

            {/* Stitched Index Tabs */}
            <nav className="space-y-1.5" aria-label="Workspace pages">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  currentPage === item.id ||
                  (item.id === 'dashboard' && currentPage === 'task_detail');
                return (
                  <LeatherTab
                    key={item.id}
                    label={item.label}
                    icon={<Icon className="w-4 h-4" aria-hidden="true" />}
                    badge={item.folio}
                    active={isActive}
                    onClick={() => handleNav(item.id)}
                  />
                );
              })}
            </nav>
          </div>

          {/* Bookmark + Current Capacity Desk Card */}
          <div className="space-y-4 pt-5 border-t border-dashed border-[#b38a61]/30">
            {activeTask && activeTask.status !== 'completed' && currentPage !== 'focus' && (
              <div className="rounded-sm bg-[#f5ebd8] text-[#33251d] border border-[#c9a368] p-3.5 shadow-[0_6px_14px_rgba(12,6,2,0.38)] space-y-2">
                <Bookmark label="Saved place" />
                <div className="font-journal-serif text-sm font-semibold text-[#33251d] line-clamp-2">
                  {activeTask.title}
                </div>
                <JournalButton
                  variant="leather"
                  size="sm"
                  onClick={onResumeActiveTask}
                  className="w-full"
                >
                  Resume Task
                </JournalButton>
              </div>
            )}

            <div className="rounded-sm bg-[#302016]/75 border border-[#b38a61]/30 p-3.5 space-y-2.5">
              <div className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#d7b67c]">
                Current Capacity
              </div>
              <div className="text-xs font-journal-sans text-[#f5ebd8] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[#e9d9b9]">
                    <Activity className="w-3.5 h-3.5 text-[#c9a368] shrink-0" aria-hidden="true" />
                    Energy
                  </span>
                  <span className="capitalize font-medium">{capacity.energy}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[#e9d9b9]">
                    <Compass className="w-3.5 h-3.5 text-[#c9a368] shrink-0" aria-hidden="true" />
                    Focus
                  </span>
                  <span className="capitalize font-medium">{capacity.focus}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[#e9d9b9]">
                    <Clock className="w-3.5 h-3.5 text-[#c9a368] shrink-0" aria-hidden="true" />
                    Window
                  </span>
                  <span className="font-mono-tabular font-medium">
                    {capacity.availableMinutes} min
                  </span>
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <JournalButton
                  variant="parchment"
                  size="sm"
                  onClick={onOpenCapacitySwitch}
                  className="w-full"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>My capacity changed</span>
                </JournalButton>

                <button
                  type="button"
                  onClick={() => handleNav('home')}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-sm text-xs font-journal-sans font-medium text-[#e9d9b9] hover:text-[#f5ebd8] hover:bg-[#513521]/70 transition-colors whitespace-nowrap min-h-[38px]"
                >
                  <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>View Homepage</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Spine Binding Gutter (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex w-4 shrink-0 journal-spine-gutter flex-col items-center justify-evenly py-8"
        >
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className="w-1.5 h-4 rounded-full bg-[#302016]/35 border border-[#e9d9b9]/20"
            />
          ))}
        </div>

        {/* Cream Parchment Notebook Pages */}
        <div className="flex-1 min-w-0 cream-page-surface rounded-sm journal-page-stack-right border border-[#805638]/35 flex flex-col relative">
          {/* Top Notebook Header Strip */}
          <header className="relative z-20 border-b border-[var(--border-hairline)] bg-[var(--cream-paper)] px-4 sm:px-8 py-3 flex items-center justify-between gap-3 rounded-t-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="lg:hidden p-2 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="lg:hidden font-journal-display text-2xl font-semibold text-[var(--accent-plum)] whitespace-nowrap shrink-0"
                >
                  LUMO+
                </button>
                <span className="hidden sm:inline lg:hidden text-[var(--text-muted)]" aria-hidden="true">
                  /
                </span>
                <span className="hidden sm:inline font-journal-sans text-sm font-medium text-[var(--text-secondary)] truncate">
                  {PAGE_LABELS[currentPage]}
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2.5 text-xs font-journal-sans text-[var(--text-secondary)] whitespace-nowrap bg-[var(--bg-subtle)]/75 border border-[var(--border-hairline)] rounded-sm px-3 py-1.5">
              <span className="capitalize">{capacity.energy} energy</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{capacity.focus} focus</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{capacity.availableMinutes} min</span>
              {accessibility.lowStimulation && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--journal-olive-dark)] font-medium">Calm ink</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <JournalButton
                variant="leather"
                size="sm"
                onClick={onOpenCapacitySwitch}
                className="min-h-[40px]"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
                <span>My capacity changed</span>
              </JournalButton>
            </div>
          </header>

          {/* Mobile Index Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden leather-cover-surface text-[#f5ebd8] px-4 py-4 space-y-3 border-b border-[#b38a61]/40 journal-focus-light">
              {activeTask && activeTask.status !== 'completed' && currentPage !== 'focus' && (
                <div className="rounded-sm bg-[#f5ebd8] text-[#33251d] p-3 flex items-center justify-between gap-3 border border-[#c9a368]">
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--journal-olive-dark)]">
                      Saved bookmark
                    </div>
                    <div className="font-journal-serif text-sm font-semibold truncate">
                      {activeTask.title}
                    </div>
                  </div>
                  <JournalButton variant="leather" size="sm" onClick={() => {
                    setMobileMenuOpen(false);
                    onResumeActiveTask();
                  }}>
                    Resume
                  </JournalButton>
                </div>
              )}

              <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    currentPage === item.id ||
                    (item.id === 'dashboard' && currentPage === 'task_detail');
                  return (
                    <LeatherTab
                      key={item.id}
                      label={item.label}
                      icon={<Icon className="w-4 h-4" aria-hidden="true" />}
                      active={isActive}
                      onClick={() => handleNav(item.id)}
                    />
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => handleNav('home')}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-sm border border-[#b38a61]/40 bg-[#302016]/70 text-sm font-journal-sans font-medium text-[#f5ebd8] min-h-[44px]"
              >
                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>View Homepage</span>
              </button>
            </div>
          )}

          {/* Main Workspace Page Sheet */}
          <main
            ref={mainRef}
            id="main-content"
            tabIndex={-1}
            className={`flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 lg:px-10 focus:outline-none ${
              accessibility.lowStimulation ? 'py-9 sm:py-12' : 'py-6 sm:py-9'
            }`}
          >
            <PageTransition pageKey={currentPage} reducedMotion={accessibility.reducedMotion}>
              {children}
            </PageTransition>
          </main>

          {/* Subtle Page Bottom Margin */}
          <footer className="px-4 sm:px-8 lg:px-10 py-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs font-journal-sans text-[var(--text-muted)]">
            <span>LUMO+ · Your capacity. Your pace. Your progress.</span>
            <span>Entries saved locally in your browser</span>
          </footer>
        </div>
      </div>
    </div>
  );
};

import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutShell } from './components/LayoutShell';
import { applyCapacitySwitch, buildAdaptivePlan } from './engine/adaptiveEngine';
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage').then(m => ({ default: m.AccessibilityPage })));
const BrainDumpPage = lazy(() => import('./pages/BrainDumpPage').then(m => ({ default: m.BrainDumpPage })));
const CheckInPage = lazy(() => import('./pages/CheckInPage').then(m => ({ default: m.CheckInPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const FocusWorkspacePage = lazy(() => import('./pages/FocusWorkspacePage').then(m => ({ default: m.FocusWorkspacePage })));
const HistoryPage = lazy(() => import('./pages/HistoryPage').then(m => ({ default: m.HistoryPage })));
import { HomePage } from './pages/HomePage';
import { OnboardingPage } from './pages/OnboardingPage';
const TaskDetailPage = lazy(() => import('./pages/TaskDetailPage').then(m => ({ default: m.TaskDetailPage })));
import {
  createStarterTasks,
  DEFAULT_ACCESSIBILITY,
  DEFAULT_CHECKIN,
  loadAccessibility,
  loadActivity,
  loadCheckIns,
  loadCurrentPage,
  loadLastActiveTaskId,
  loadLastSwitch,
  loadOnboarded,
  loadSelectedTaskId,
  loadTasks,
  parsePageFromHash,
  saveAccessibility,
  saveActivity,
  saveCheckIns,
  saveCurrentPage,
  saveLastActiveTaskId,
  saveLastSwitch,
  saveOnboarded,
  saveSelectedTaskId,
  saveTasks,
} from './services/storage';
import {
  AccessibilitySettings,
  ActivityEvent,
  AppPage,
  AvailableMinutes,
  BrainDumpDraftTask,
  CapacityCheckIn,
  CapacitySwitchSummary,
  EnergyLevel,
  FocusLevel,
  StartingDifficulty,
  Task,
  TaskPriority,
} from './types/lumo';

export default function App() {
  const [onboarded, setOnboarded] = useState<boolean>(() => loadOnboarded());
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [checkIns, setCheckIns] = useState<CapacityCheckIn[]>(() => {
    const existing = loadCheckIns();
    return existing.length > 0 ? existing : [DEFAULT_CHECKIN];
  });
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() =>
    loadAccessibility()
  );
  const [lastActiveTaskId, setLastActiveTaskId] = useState<string | null>(() =>
    loadLastActiveTaskId()
  );
  const [events, setEvents] = useState<ActivityEvent[]>(() => loadActivity());
  const [lastSwitchSummary, setLastSwitchSummary] = useState<CapacitySwitchSummary | null>(() =>
    loadLastSwitch()
  );

  const [currentPage, setCurrentPage] = useState<AppPage>(() => loadCurrentPage(loadOnboarded()));
  const [isSwitchFlow, setIsSwitchFlow] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(() => loadSelectedTaskId());
  const [pinnedTaskId, setPinnedTaskId] = useState<string | null>(null);
  const [autoBreakOnMount, setAutoBreakOnMount] = useState(false);
  const [hasVisitedApp, setHasVisitedApp] = useState<boolean>(
    () => loadCurrentPage(loadOnboarded()) !== 'home'
  );

  const currentCapacity = checkIns[0] ?? DEFAULT_CHECKIN;

  // Persist changes safely
  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveCheckIns(checkIns), [checkIns]);
  useEffect(() => saveAccessibility(accessibility), [accessibility]);
  useEffect(() => saveLastActiveTaskId(lastActiveTaskId), [lastActiveTaskId]);
  useEffect(() => saveOnboarded(onboarded), [onboarded]);
  useEffect(() => saveActivity(events), [events]);
  useEffect(() => saveLastSwitch(lastSwitchSummary), [lastSwitchSummary]);
  useEffect(() => saveCurrentPage(currentPage), [currentPage]);
  useEffect(() => saveSelectedTaskId(selectedTaskId), [selectedTaskId]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  const navigateTo = useCallback((page: AppPage, replace = false) => {
    if (page !== 'home') {
      setHasVisitedApp(true);
    }
    setCurrentPage(page);
    try {
      const targetHash = page === 'home' ? '#/' : `#/${page}`;
      const state = { lumoPage: page };
      if (replace) {
        window.history.replaceState(state, '', targetHash);
      } else if (window.location.hash !== targetHash) {
        window.history.pushState(state, '', targetHash);
      }
    } catch {
      // Ignore history API restrictions in embedded frames if any
    }
  }, []);

  useEffect(() => {
    const initialPage = loadCurrentPage(onboarded);
    setCurrentPage(initialPage);
    try {
      const targetHash = initialPage === 'home' ? (window.location.hash || '#/') : `#/${initialPage}`;
      window.history.replaceState({ lumoPage: initialPage }, '', targetHash);
    } catch {
      // ignore
    }

    const syncFromBrowser = (ev?: PopStateEvent) => {
      const statePage = ev?.state?.lumoPage as AppPage | undefined;
      const hashPage = parsePageFromHash(window.location.hash);
      const next = hashPage ?? statePage ?? 'home';
      setCurrentPage(next);
    };
    const handleHashChange = () => syncFromBrowser();

    window.addEventListener('popstate', syncFromBrowser);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', syncFromBrowser);
      window.removeEventListener('hashchange', handleHashChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply root accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-text-large', accessibility.textSize === 'large');
    root.classList.toggle('a11y-text-xlarge', accessibility.textSize === 'xlarge');
    root.classList.toggle('a11y-high-contrast', accessibility.highContrast);
    root.classList.toggle('a11y-reduced-motion', accessibility.reducedMotion);
    root.classList.toggle('a11y-dyslexia', accessibility.dyslexiaFont);
    root.classList.toggle('a11y-low-stim', accessibility.lowStimulation);
  }, [accessibility]);

  const addEvent = useCallback((type: ActivityEvent['type'], title: string, detail: string) => {
    const ev: ActivityEvent = {
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      detail,
      timestamp: new Date().toISOString(),
    };
    setEvents((prev) => [ev, ...prev].slice(0, 60));
  }, []);

  const adaptivePlan = useMemo(
    () => buildAdaptivePlan(tasks, currentCapacity, accessibility, lastActiveTaskId, pinnedTaskId),
    [tasks, currentCapacity, accessibility, lastActiveTaskId, pinnedTaskId]
  );

  const lastActiveTask = useMemo(
    () => tasks.find((t) => t.id === lastActiveTaskId && t.status !== 'completed') ?? null,
    [tasks, lastActiveTaskId]
  );

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  // Handlers
  const handleStartFresh = () => {
    setOnboarded(true);
    navigateTo('brain_dump');
  };

  const handleStartWithSampleDay = () => {
    const starter = createStarterTasks();
    setTasks(starter);
    setLastActiveTaskId('task_bio_reading');
    setPinnedTaskId(null);
    setOnboarded(true);
    setIsSwitchFlow(false);
    navigateTo('check_in');
    addEvent('started', 'Loaded sample student day', 'Added 5 realistic starter tasks to explore.');
  };

  const handleSaveBrainDumpTasks = (drafts: BrainDumpDraftTask[]) => {
    const now = new Date().toISOString();
    const existingActiveTitles = new Set(
      tasks
        .filter((t) => t.status !== 'completed')
        .map((t) => t.title.trim().toLowerCase())
    );

    const uniqueDrafts: BrainDumpDraftTask[] = [];
    for (const d of drafts) {
      const normalized = d.title.trim().toLowerCase();
      if (!normalized || existingActiveTitles.has(normalized)) continue;
      existingActiveTitles.add(normalized);
      uniqueDrafts.push(d);
    }

    const newTasks: Task[] = uniqueDrafts.map((d, idx) => ({
      id: `task_${Date.now()}_${idx}`,
      title: d.title.trim(),
      description: d.description,
      category: d.category,
      priority: d.priority,
      estimatedMinutes: d.estimatedMinutes,
      perceivedDifficulty: d.perceivedDifficulty,
      energyRequired: d.energyRequired,
      suggestedFocus: d.suggestedFocus,
      status: 'todo',
      subtasks: [],
      notes: '',
      nextAction: '',
      elapsedSeconds: 0,
      skippedCount: 0,
      createdAt: now,
      updatedAt: now,
    }));

    if (newTasks.length > 0) {
      setTasks((prev) => [...newTasks, ...prev]);
      addEvent(
        'brain_dump',
        `Saved ${newTasks.length} ${newTasks.length === 1 ? 'task' : 'tasks'} from Brain Dump`,
        newTasks.map((t) => t.title).join(', ')
      );
    }

    setIsSwitchFlow(false);
    navigateTo('check_in');
  };

  const handleQuickAddTask = (title: string, minutes: number, priority: TaskPriority) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: `task_quick_${Date.now()}`,
      title: title.trim(),
      description: '',
      category: 'Personal',
      priority,
      estimatedMinutes: minutes,
      perceivedDifficulty: minutes >= 35 ? 'overwhelming' : minutes <= 10 ? 'easy' : 'manageable',
      energyRequired: minutes >= 35 ? 'high' : minutes <= 10 ? 'low' : 'medium',
      suggestedFocus: minutes >= 35 ? 'deep' : minutes <= 10 ? 'scattered' : 'moderate',
      status: 'todo',
      subtasks: [],
      notes: '',
      nextAction: '',
      elapsedSeconds: 0,
      skippedCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    addEvent('brain_dump', `Added "${newTask.title}"`, `${minutes} min · ${priority} priority`);
  };

  const handleSubmitCheckIn = (values: {
    energy: EnergyLevel;
    focus: FocusLevel;
    availableMinutes: AvailableMinutes;
    startingDifficulty: StartingDifficulty;
  }) => {
    const newCheckIn: CapacityCheckIn = {
      id: `checkin_${Date.now()}`,
      ...values,
      timestamp: new Date().toISOString(),
    };

    if (isSwitchFlow) {
      const { updatedTasks, summary } = applyCapacitySwitch(
        tasks,
        currentCapacity,
        newCheckIn,
        lastActiveTaskId
      );
      setTasks(updatedTasks);
      setLastSwitchSummary(summary);
      addEvent('capacity_switch', 'Capacity switched', summary.explanation);
    } else {
      addEvent(
        'check_in',
        'Capacity check-in updated',
        `${values.energy} energy · ${values.focus} focus · ${values.availableMinutes} min · ${values.startingDifficulty} start`
      );
    }

    setCheckIns((prev) => [newCheckIn, ...prev].slice(0, 40));
    setIsSwitchFlow(false);
    navigateTo('dashboard');
  };

  const handleUpdateTask = useCallback((taskId: string, patch: Partial<Task>) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...patch, updatedAt: now } : t))
    );
  }, []);

  const handleIncrementTaskSeconds = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, elapsedSeconds: t.elapsedSeconds + 1 } : t))
    );
  }, []);

  const handleStartTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    setLastActiveTaskId(taskId);
    setSelectedTaskId(taskId);
    handleUpdateTask(taskId, { status: 'in_progress', isMissed: false });
    if (target) {
      addEvent('started', `Focused on "${target.title}"`, 'Opened distraction-free workspace.');
    }
    navigateTo('focus');
  };

  const handlePauseTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    setLastActiveTaskId(taskId);
    handleUpdateTask(taskId, { status: 'paused' });
    if (target) {
      addEvent(
        'paused',
        `Paused "${target.title}"`,
        target.nextAction
          ? `Saved next step: ${target.nextAction}`
          : 'Saved working progress for easy resume.'
      );
    }
    navigateTo('dashboard');
  };

  const handleCompleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'completed',
              isMissed: false,
              completedAt: now,
              updatedAt: now,
              subtasks: t.subtasks.map((s) => ({ ...s, completed: true })),
            }
          : t
      )
    );
    if (lastActiveTaskId === taskId) {
      setLastActiveTaskId(null);
    }
    if (pinnedTaskId === taskId) {
      setPinnedTaskId(null);
    }
    if (target) {
      addEvent('completed', `Completed "${target.title}"`, `${target.category} task finished.`);
    }
    if (currentPage === 'focus' || currentPage === 'task_detail') {
      navigateTo('dashboard');
    }
  };

  const handleSkipTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    if (pinnedTaskId === taskId) {
      setPinnedTaskId(null);
    }
    handleUpdateTask(taskId, { skippedCount: target.skippedCount + 1 });
  };

  const handleOpenTaskDetail = (taskId: string, autoBreak = false) => {
    setSelectedTaskId(taskId);
    setAutoBreakOnMount(autoBreak);
    navigateTo('task_detail');
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (lastActiveTaskId === taskId) setLastActiveTaskId(null);
    if (selectedTaskId === taskId) setSelectedTaskId(null);
    if (pinnedTaskId === taskId) setPinnedTaskId(null);
    navigateTo('dashboard');
  };

  const handleRealityAction = (taskId: string, action: 'keep' | 'defer' | 'remove') => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    if (action === 'keep') {
      handleUpdateTask(taskId, {
        status: 'todo',
        isMissed: false,
        skippedCount: 0,
        dueDate: new Date().toISOString().slice(0, 10),
      });
      addEvent('reality_reset', `Kept "${target.title}" for today`, 'Adjusted via Reality Mode.');
    } else if (action === 'defer') {
      handleUpdateTask(taskId, { status: 'deferred', isMissed: false });
      addEvent('reality_reset', `Deferred "${target.title}"`, 'Set aside gently for later.');
    } else {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (lastActiveTaskId === taskId) setLastActiveTaskId(null);
      if (pinnedTaskId === taskId) setPinnedTaskId(null);
      addEvent('reality_reset', `Let go of "${target.title}"`, 'Removed from active list.');
    }
  };

  const handleReopenTask = (taskId: string) => {
    handleUpdateTask(taskId, { status: 'todo', completedAt: undefined });
  };

  const handleClearAllData = () => {
    setTasks([]);
    setCheckIns([DEFAULT_CHECKIN]);
    setLastActiveTaskId(null);
    setSelectedTaskId(null);
    setPinnedTaskId(null);
    setLastSwitchSummary(null);
    setEvents([]);
    setAccessibility(DEFAULT_ACCESSIBILITY);
    setOnboarded(false);
    navigateTo('home', true);
  };

  if (currentPage === 'home') {
    return (
      <HomePage
        onGetStarted={() => {
          navigateTo('onboarding');
        }}
        onOpenApp={() => {
          navigateTo('dashboard');
        }}
        onOpenAccessibility={() => {
          navigateTo('accessibility');
        }}
        accessibility={accessibility}
        initialJournalOpen={hasVisitedApp}
      />
    );
  }

  if (currentPage === 'onboarding') {
    return (
      <OnboardingPage
        onStartFresh={handleStartFresh}
        onStartWithSampleDay={handleStartWithSampleDay}
        onOpenAccessibility={() => {
          navigateTo('accessibility');
        }}
        onBackHome={() => navigateTo('home')}
      />
    );
  }

  return (
    <LayoutShell
      currentPage={currentPage}
      onNavigate={(page) => {
        if (page === 'check_in') setIsSwitchFlow(false);
        if (page === 'focus' && !selectedTaskId && lastActiveTask) {
          setSelectedTaskId(lastActiveTask.id);
        } else if (page === 'focus' && !selectedTaskId && adaptivePlan.recommended[0]) {
          setSelectedTaskId(adaptivePlan.recommended[0].task.id);
        }
        navigateTo(page);
      }}
      onOpenCapacitySwitch={() => {
        setIsSwitchFlow(true);
        navigateTo('check_in');
      }}
      capacity={currentCapacity}
      activeTask={lastActiveTask}
      onResumeActiveTask={() => {
        if (lastActiveTask) handleStartTask(lastActiveTask.id);
      }}
      accessibility={accessibility}
    >
      <Suspense fallback={<div className="p-6 text-center">Loading LUMO+...</div>}>
      {currentPage === 'dashboard' && (
        <DashboardPage
          plan={adaptivePlan}
          tasks={tasks}
          capacity={currentCapacity}
          accessibility={accessibility}
          lastActiveTask={lastActiveTask}
          pinnedTaskId={pinnedTaskId}
          lastSwitchSummary={lastSwitchSummary}
          onDismissSwitchSummary={() => setLastSwitchSummary(null)}
          onStartTask={handleStartTask}
          onCompleteTask={handleCompleteTask}
          onSkipTask={handleSkipTask}
          onPinOverride={(id) => setPinnedTaskId(id)}
          onQuickAddTask={handleQuickAddTask}
          onOpenTaskDetail={handleOpenTaskDetail}
          onGoToBrainDump={() => navigateTo('brain_dump')}
          onOpenCapacitySwitch={() => {
            setIsSwitchFlow(true);
            navigateTo('check_in');
          }}
          onRealityAction={handleRealityAction}
        />
      )}

      {currentPage === 'brain_dump' && (
        <BrainDumpPage
          onSaveTasks={handleSaveBrainDumpTasks}
          onGoToCheckIn={() => {
            setIsSwitchFlow(false);
            navigateTo('check_in');
          }}
        />
      )}

      {currentPage === 'check_in' && (
        <CheckInPage
          currentCapacity={currentCapacity}
          isSwitchFlow={isSwitchFlow}
          tasks={tasks}
          lastActiveTaskId={lastActiveTaskId}
          onSubmitCheckIn={handleSubmitCheckIn}
          onCancel={() => {
            setIsSwitchFlow(false);
            navigateTo('dashboard');
          }}
        />
      )}

      {currentPage === 'task_detail' && (
        <TaskDetailPage
          task={selectedTask}
          capacity={currentCapacity}
          autoBreakOnMount={autoBreakOnMount}
          onAutoBreakConsumed={() => setAutoBreakOnMount(false)}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onStartTask={handleStartTask}
          onCompleteTask={handleCompleteTask}
          onRecordMakeSmaller={(title, count) =>
            addEvent('made_smaller', `Broke down "${title}"`, `Created ${count} gentle micro-steps.`)
          }
          onBack={() => navigateTo('dashboard')}
        />
      )}

      {currentPage === 'focus' && (
        <FocusWorkspacePage
          task={selectedTask ?? lastActiveTask ?? adaptivePlan.recommended[0]?.task ?? null}
          capacity={currentCapacity}
          accessibility={accessibility}
          onUpdateTask={handleUpdateTask}
          onIncrementSecond={handleIncrementTaskSeconds}
          onPauseTask={handlePauseTask}
          onCompleteTask={handleCompleteTask}
          onBackToDashboard={() => navigateTo('dashboard')}
          onCapacitySwitch={() => {
            setIsSwitchFlow(true);
            navigateTo('check_in');
          }}
        />
      )}

      {currentPage === 'history' && (
        <HistoryPage
          tasks={tasks}
          checkIns={checkIns}
          events={events}
          onReopenTask={handleReopenTask}
          onRealityAction={handleRealityAction}
          onOpenTaskDetail={handleOpenTaskDetail}
        />
      )}

      {currentPage === 'accessibility' && (
        <AccessibilityPage
          settings={accessibility}
          onUpdateSettings={(patch) => setAccessibility((prev) => ({ ...prev, ...patch }))}
          onLoadSampleDay={handleStartWithSampleDay}
          onClearAllData={handleClearAllData}
        />
      )}
      </Suspense>
    </LayoutShell>
  );
}

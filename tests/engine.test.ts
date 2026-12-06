import assert from 'node:assert/strict';
import {
  applyCapacitySwitch,
  buildAdaptivePlan,
  determineAdaptiveMode,
  getMissedOrSlippedTasks,
} from '../src/engine/adaptiveEngine.ts';
import { breakTaskLocally, parseBrainDumpLocally } from '../src/engine/localFallback.ts';
import {
  createStarterTasks,
  DEFAULT_ACCESSIBILITY,
  loadAccessibility,
  loadCheckIns,
  loadCurrentPage,
  loadTasks,
} from '../src/services/storage.ts';
import { CapacityCheckIn } from '../src/types/lumo.ts';

// Minimal in-memory localStorage mock for Node test execution
const memoryStore = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (key: string) => memoryStore.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memoryStore.set(key, value);
  },
  removeItem: (key: string) => {
    memoryStore.delete(key);
  },
  clear: () => {
    memoryStore.clear();
  },
  key: () => null,
  length: 0,
};

const sampleTasks = createStarterTasks();

// 1. Mode selection tests
const lowCheckIn: CapacityCheckIn = {
  id: 'c_low',
  energy: 'low',
  focus: 'scattered',
  availableMinutes: 15,
  startingDifficulty: 'overwhelming',
  timestamp: new Date().toISOString(),
};
assert.equal(determineAdaptiveMode(lowCheckIn, DEFAULT_ACCESSIBILITY), 'one_thing');

const highDeepCheckIn: CapacityCheckIn = {
  id: 'c_deep',
  energy: 'high',
  focus: 'deep',
  availableMinutes: 60,
  startingDifficulty: 'manageable',
  timestamp: new Date().toISOString(),
};
assert.equal(determineAdaptiveMode(highDeepCheckIn, DEFAULT_ACCESSIBILITY), 'deep_focus');

const mediumCheckIn: CapacityCheckIn = {
  id: 'c_med',
  energy: 'medium',
  focus: 'moderate',
  availableMinutes: 30,
  startingDifficulty: 'manageable',
  timestamp: new Date().toISOString(),
};
assert.equal(determineAdaptiveMode(mediumCheckIn, DEFAULT_ACCESSIBILITY), 'manageable_trio');

// 2. Low energy -> One Thing Mode + explanation
const lowPlan = buildAdaptivePlan(sampleTasks, lowCheckIn, DEFAULT_ACCESSIBILITY, null);
assert.equal(lowPlan.mode, 'one_thing');
assert.equal(lowPlan.recommended.length, 1);
assert.ok(lowPlan.recommended[0].reasons.length >= 1);

// 3. Limited 5-min window prevents non-urgent 45-min task recommendation
const fiveMinCheckIn: CapacityCheckIn = {
  id: 'c_5m',
  energy: 'medium',
  focus: 'moderate',
  availableMinutes: 5,
  startingDifficulty: 'manageable',
  timestamp: new Date().toISOString(),
};
const tinyPlan = buildAdaptivePlan(sampleTasks, fiveMinCheckIn, DEFAULT_ACCESSIBILITY, null);
assert.ok(tinyPlan.recommended.every((item) => item.task.id !== 'task_presentation'));

// 4. High energy & deep focus prioritizes deep-work presentation task
const deepPlan = buildAdaptivePlan(sampleTasks, highDeepCheckIn, DEFAULT_ACCESSIBILITY, null);
assert.equal(deepPlan.mode, 'deep_focus');
assert.ok(deepPlan.recommended.some((item) => item.task.id === 'task_presentation'));

// 5. User override pinning puts chosen task first
const overridePlan = buildAdaptivePlan(
  sampleTasks,
  lowCheckIn,
  DEFAULT_ACCESSIBILITY,
  null,
  'task_desk_reset'
);
assert.equal(overridePlan.recommended[0].task.id, 'task_desk_reset');
assert.equal(overridePlan.recommended[0].fitLabel, 'Chosen by you');

// 6. Skip rotation demotes skipped task
const topId = lowPlan.recommended[0].task.id;
const skippedTasks = sampleTasks.map((t) =>
  t.id === topId ? { ...t, skippedCount: 2 } : t
);
const rotatedPlan = buildAdaptivePlan(skippedTasks, lowCheckIn, DEFAULT_ACCESSIBILITY, null);
assert.notEqual(rotatedPlan.recommended[0].task.id, topId);

// 7. Capacity Switch preserves active task, protects urgent, defers heavy non-urgent
const switchOutcome = applyCapacitySwitch(
  sampleTasks,
  highDeepCheckIn,
  lowCheckIn,
  'task_bio_reading'
);
assert.equal(
  switchOutcome.summary.preservedActiveTaskTitle,
  'Read Chapter 4 cellular respiration summary'
);
assert.ok(
  switchOutcome.summary.protectedUrgentTitles.includes('Submit student grant confirmation form')
);
assert.ok(switchOutcome.summary.deferredTaskTitles.includes('Prepare my presentation'));

// 8. Reality Mode detects missed / slipped task
const missed = getMissedOrSlippedTasks(sampleTasks);
assert.ok(missed.some((t) => t.id === 'task_bio_reading'));

// 9. Deterministic local fallback tests
const parsedDrafts = parseBrainDumpLocally(
  'Prepare presentation for Friday; submit urgent grant form today 10 mins; clear desk'
);
assert.ok(parsedDrafts.length >= 3);

const brokenSteps = breakTaskLocally('Prepare my presentation');
assert.ok(brokenSteps.length >= 3 && brokenSteps.length <= 7);

// 10. Corrupted localStorage resilience tests
memoryStore.set('lumo_plus_tasks_v1', '{invalid-json');
assert.deepEqual(loadTasks(), []);
memoryStore.set('lumo_plus_tasks_v1', JSON.stringify({ notAnArray: true }));
assert.deepEqual(loadTasks(), []);
memoryStore.set('lumo_plus_checkins_v1', JSON.stringify([{ energy: 'unknown', focus: 'invalid' }]));
assert.equal(loadCheckIns()[0].energy, 'medium');
memoryStore.set(
  'lumo_plus_a11y_v1',
  JSON.stringify({ textSize: 'invalid_size', highContrast: true })
);
assert.equal(loadAccessibility().textSize, 'standard');
assert.equal(loadAccessibility().highContrast, true);
assert.equal(loadCurrentPage(false), 'home');

console.log('All LUMO+ engine, fallback, and storage tests passed.');

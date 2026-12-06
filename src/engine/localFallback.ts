import {
  BrainDumpDraftTask,
  EnergyLevel,
  FocusLevel,
  StartingDifficulty,
  Subtask,
  TaskCategory,
  TaskPriority,
} from '../types/lumo';

function inferCategory(text: string): TaskCategory {
  const lower = text.toLowerCase();
  if (/(study|exam|lecture|essay|assignment|class|homework|slides|presentation|quiz|lab|read chapter|thesis)/.test(lower)) {
    return 'Study';
  }
  if (/(client|meeting|sprint|report|pr|code|deploy|project|deck|standup|invoice|work)/.test(lower)) {
    return 'Work';
  }
  if (/(email|form|register|pay|bill|submit|schedule|appointment|renew|tax|reply|book)/.test(lower)) {
    return 'Admin';
  }
  if (/(gym|walk|meds|water|doctor|sleep|run|stretch|therapy|cook|lunch|dinner|eat)/.test(lower)) {
    return 'Health';
  }
  if (/(design|sketch|write|music|draft|brainstorm|figma|video|photo)/.test(lower)) {
    return 'Creative';
  }
  return 'Personal';
}

function inferPriority(text: string): TaskPriority {
  const lower = text.toLowerCase();
  if (/(urgent|asap|today|tonight|due today|deadline|immediately|overdue|before 5|right now)/.test(lower)) {
    return 'urgent';
  }
  if (/(important|tomorrow|this week|must|presentation|exam|submit|interview)/.test(lower)) {
    return 'high';
  }
  if (/(eventually|someday|maybe|whenever|optional)/.test(lower)) {
    return 'low';
  }
  return 'medium';
}

function inferMinutes(text: string): number {
  const minMatch = text.match(/(\d+)\s*(?:min|mins|minutes)/i);
  if (minMatch) {
    const val = Number(minMatch[1]);
    if (val >= 2 && val <= 180) return val;
  }
  const hrMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)/i);
  if (hrMatch) {
    return Math.min(120, Math.max(15, Math.round(Number(hrMatch[1]) * 60)));
  }

  const lower = text.toLowerCase();
  if (/(reply|text|call|send|pay|book|water|take|check|open)/.test(lower)) return 10;
  if (/(clean|tidy|organize|review|outline|grocery)/.test(lower)) return 20;
  if (/(presentation|essay|report|study|build|code|debug|write)/.test(lower)) return 45;
  return 20;
}

function inferDifficultyAndEnergy(
  text: string,
  minutes: number
): {
  difficulty: StartingDifficulty;
  energy: EnergyLevel;
  focus: FocusLevel;
} {
  const lower = text.toLowerCase();
  if (
    /(presentation|essay|thesis|tax|overwhelmed|dreading|huge|big|exam|study|research|debug|report)/.test(lower) ||
    minutes >= 40
  ) {
    return {
      difficulty: 'overwhelming',
      energy: 'high',
      focus: 'deep',
    };
  }
  if (/(reply|send|water|tidy|check|quick|call|form)/.test(lower) || minutes <= 10) {
    return {
      difficulty: 'easy',
      energy: 'low',
      focus: 'scattered',
    };
  }
  return {
    difficulty: 'manageable',
    energy: 'medium',
    focus: 'moderate',
  };
}

function cleanClause(raw: string): string {
  return raw
    .replace(/^(and\s+then|and|also|plus|then|i\s+need\s+to|need\s+to|i\s+have\s+to|have\s+to|gotta|must|should|remember\s+to|don't\s+forget\s+to)\s+/i, '')
    .replace(/^[-*•\d.)]+\s*/, '')
    .trim();
}

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function parseBrainDumpLocally(rawText: string): BrainDumpDraftTask[] {
  const normalized = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\s*[;•]\s*/g, '\n')
    .replace(/,\s*(?:and\s+)?(?=(?:i\s+need|need\s+to|have\s+to|prepare|finish|submit|reply|clean|call|study|write|email|buy|review|pay|schedule))/gi, '\n')
    .replace(/\.\s+/g, '\n')
    .replace(/\s+(?:and also|also I need to|and I need to|plus I have to)\s+/gi, '\n');

  const lines = normalized
    .split('\n')
    .map(cleanClause)
    .filter((line) => line.length >= 3);

  const uniqueLines = Array.from(new Set(lines)).slice(0, 12);

  return uniqueLines.map((line, index) => {
    const title = capitalize(line.length > 90 ? `${line.slice(0, 87)}...` : line);
    const minutes = inferMinutes(line);
    const { difficulty, energy, focus } = inferDifficultyAndEnergy(line, minutes);
    return {
      tempId: `draft_${Date.now()}_${index}`,
      title,
      description: `Extracted locally from brain dump: "${line}"`,
      category: inferCategory(line),
      priority: inferPriority(line),
      estimatedMinutes: minutes,
      perceivedDifficulty: difficulty,
      energyRequired: energy,
      suggestedFocus: focus,
      selected: true,
    };
  });
}

export function breakTaskLocally(title: string, description = ''): Omit<Subtask, 'id' | 'completed'>[] {
  const combined = `${title} ${description}`.toLowerCase();

  if (/(presentation|slides|deck|pitch|keynote|powerpoint)/.test(combined)) {
    return [
      { title: 'Open presentation software and create a blank file', estimatedMinutes: 2 },
      { title: 'Create the title slide with your main topic', estimatedMinutes: 4 },
      { title: 'Write 3 key points as simple bullet headlines', estimatedMinutes: 8 },
      { title: 'Add one supporting example or visual per point', estimatedMinutes: 10 },
      { title: 'Read through the slides once for flow and clarity', estimatedMinutes: 6 },
    ];
  }

  if (/(essay|paper|report|write|article|blog|draft|assignment)/.test(combined)) {
    return [
      { title: 'Open a blank document and save it with the task title', estimatedMinutes: 2 },
      { title: 'Jot down 3 rough section headings without editing', estimatedMinutes: 5 },
      { title: 'Write a messy 3-sentence opening paragraph', estimatedMinutes: 8 },
      { title: 'Fill in bullet notes for the first section only', estimatedMinutes: 10 },
      { title: 'Check requirements and mark where to pick up next', estimatedMinutes: 5 },
    ];
  }

  if (/(study|exam|lecture|notes|read|chapter|quiz|biology|math|chemistry)/.test(combined)) {
    return [
      { title: 'Gather your notes or open the exact chapter needed', estimatedMinutes: 2 },
      { title: 'Skim headings and highlight 3 core concepts', estimatedMinutes: 6 },
      { title: 'Write a 2-sentence summary of the first concept in your own words', estimatedMinutes: 8 },
      { title: 'Try 2 quick practice questions or recall prompts', estimatedMinutes: 8 },
    ];
  }

  if (/(code|build|bug|fix|app|api|repo|feature|debug)/.test(combined)) {
    return [
      { title: 'Open the target file and reproduce or locate the exact spot', estimatedMinutes: 4 },
      { title: 'Write down the expected input and output in a quick note', estimatedMinutes: 4 },
      { title: 'Implement the smallest working change for one case', estimatedMinutes: 12 },
      { title: 'Run a quick check or test to verify it behaves as expected', estimatedMinutes: 5 },
    ];
  }

  if (/(clean|room|desk|laundry|organize|tidy|kitchen)/.test(combined)) {
    return [
      { title: 'Clear just the visible trash or cups from one surface', estimatedMinutes: 3 },
      { title: 'Gather loose items into one basket or pile', estimatedMinutes: 5 },
      { title: 'Put away the 5 largest items first', estimatedMinutes: 6 },
      { title: 'Wipe down the cleared space so it feels finished', estimatedMinutes: 4 },
    ];
  }

  return [
    { title: `Open everything needed to start "${title}"`, estimatedMinutes: 2 },
    { title: 'Define the smallest visible milestone (just 10% done)', estimatedMinutes: 4 },
    { title: 'Complete the first concrete piece without aiming for perfection', estimatedMinutes: 10 },
    { title: 'Leave a 1-line note on what comes next', estimatedMinutes: 3 },
  ];
}

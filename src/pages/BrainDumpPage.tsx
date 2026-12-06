import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  JournalButton,
  JournalHeader,
  PaperCard,
  PaperCheckbox,
} from '../components/journal/JournalPrimitives';
import { extractTasksFromBrainDump } from '../services/aiService';
import {
  BrainDumpDraftTask,
  StartingDifficulty,
  TaskCategory,
  TaskPriority,
} from '../types/lumo';

interface BrainDumpPageProps {
  onSaveTasks: (drafts: BrainDumpDraftTask[]) => void;
  onGoToCheckIn: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const SAMPLE_MESSY_DUMP =
  'I really need to prepare my presentation for Friday which feels huge and overwhelming, also I must submit the urgent student grant confirmation form today before 5pm (10 mins), reply to Maya about the lab notes, review chapter 4 biology lecture notes for 30 mins, and clear the water bottles off my desk.';

export const BrainDumpPage: React.FC<BrainDumpPageProps> = ({
  onSaveTasks,
}) => {
  const [rawText, setRawText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<BrainDumpDraftTask[]>([]);
  const [extractionMeta, setExtractionMeta] = useState<{
    source: 'gemini' | 'local_fallback';
    model?: string;
    notice?: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleVoice = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceNotice(
        'Voice input is not supported in this browser. Type or paste your thoughts in the text box below.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      let baseText = rawText.trim();
      if (baseText) baseText += ' ';

      recognition.onresult = (event) => {
        let finalChunk = '';
        for (let i = 0; i < event.results.length; i += 1) {
          finalChunk += event.results[i][0].transcript;
        }
        setRawText(`${baseText}${finalChunk}`.trimStart());
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        setVoiceNotice(
          ev.error === 'not-allowed'
            ? 'Microphone permission was declined. You can continue typing your brain dump directly.'
            : 'Voice capture paused. You can edit or continue typing your thoughts anytime.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setVoiceNotice(null);
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceNotice('Could not start voice input. Please use the text field instead.');
    }
  };

  const handleExtract = async () => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setExtractError('Write or speak at least one thought first so LUMO+ can extract tasks.');
      return;
    }

    setExtractError(null);
    setIsExtracting(true);
    const result = await extractTasksFromBrainDump(trimmed);
    setIsExtracting(false);
    if (result.tasks.length === 0) {
      setExtractError(
        'Could not detect an actionable task from that text. Try writing a short phrase like "Reply to Maya about lab notes".'
      );
      setDrafts([]);
      setExtractionMeta(null);
      return;
    }
    setDrafts(result.tasks);
    setExtractionMeta({
      source: result.source,
      model: result.model,
      notice: result.notice,
    });
  };

  const updateDraft = (tempId: string, patch: Partial<BrainDumpDraftTask>) => {
    setDrafts((prev) => prev.map((d) => (d.tempId === tempId ? { ...d, ...patch } : d)));
  };

  const removeDraft = (tempId: string) => {
    setDrafts((prev) => prev.filter((d) => d.tempId !== tempId));
  };

  const addBlankDraft = () => {
    setDrafts((prev) => [
      ...prev,
      {
        tempId: `manual_draft_${Date.now()}`,
        title: 'New task',
        description: '',
        category: 'Personal',
        priority: 'medium',
        estimatedMinutes: 15,
        perceivedDifficulty: 'manageable',
        energyRequired: 'medium',
        suggestedFocus: 'moderate',
        selected: true,
      },
    ]);
  };

  const selectedCount = drafts.filter((d) => d.selected && d.title.trim()).length;

  const handleSaveSelected = () => {
    const chosen = drafts.filter((d) => d.selected && d.title.trim());
    if (chosen.length === 0) return;
    onSaveTasks(chosen);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <JournalHeader
        kicker="Folio II · Brain Dump Pad"
        title="Get everything out of your head first."
        subtitle="Messy sentences, deadlines, errands, and half-formed thoughts are all welcome. Review every extracted task before anything is saved."
        handwrittenNote="Scribble freely — we will sort it into gentle entries together."
      />

      {/* Ruled Notebook Input Card */}
      <PaperCard elevated ruled ariaLabel="Unstructured thought entry" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="brain-dump-input"
            className="font-journal-display text-xl font-semibold text-[var(--text-primary)]"
          >
            What is on your mind?
          </label>
          <button
            type="button"
            onClick={() => setRawText(SAMPLE_MESSY_DUMP)}
            className="text-xs font-journal-sans font-medium text-[var(--accent-plum)] underline underline-offset-4 hover:opacity-80 whitespace-nowrap min-h-[36px]"
          >
            Insert messy student example
          </button>
        </div>

        <textarea
          id="brain-dump-input"
          rows={5}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Example: I need to prepare my presentation for Friday, reply to my advisor email, submit the urgent lab safety form before 5pm, and clean off my desk..."
          className="w-full rounded-sm journal-paper-input cream-page-ruled p-4 font-journal-serif text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] leading-[30px]"
        />

        {voiceNotice && (
          <p role="status" aria-live="polite" className="text-xs font-journal-sans text-[var(--text-secondary)]">
            {voiceNotice}
          </p>
        )}

        {extractError && (
          <p role="alert" className="text-sm font-journal-sans font-medium text-[#8c2a22]">
            {extractError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {speechSupported ? (
              <JournalButton
                type="button"
                variant="parchment"
                onClick={toggleVoice}
                aria-pressed={isListening}
                className={isListening ? '!bg-[var(--bg-peach)] !border-[#8c2a22]/50' : ''}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Stop Voice Input (Listening)</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Speak Brain Dump</span>
                  </>
                )}
              </JournalButton>
            ) : (
              <span className="text-xs font-journal-sans text-[var(--text-muted)]">
                Voice input unavailable in this browser — text input active.
              </span>
            )}
          </div>

          <JournalButton
            type="button"
            variant="leather"
            onClick={handleExtract}
            disabled={isExtracting}
          >
            {isExtracting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Organizing thoughts...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Extract Structured Tasks</span>
              </>
            )}
          </JournalButton>
        </div>
      </PaperCard>

      {/* Review Extracted Tasks */}
      {drafts.length > 0 && (
        <section aria-label="Review extracted tasks" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-journal-display text-2xl font-semibold text-[var(--text-primary)]">
                Review before saving ({selectedCount} selected)
              </h2>
              {extractionMeta && (
                <p className="text-xs font-journal-sans text-[var(--text-secondary)]">
                  {extractionMeta.source === 'gemini'
                    ? `Extracted with Gemini AI (${extractionMeta.model}) — edit any detail below.`
                    : extractionMeta.notice ??
                      'Extracted using deterministic local parsing (offline fallback).'}
                </p>
              )}
            </div>

            <JournalButton variant="parchment" size="sm" onClick={addBlankDraft}>
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Add another task</span>
            </JournalButton>
          </div>

          <div className="space-y-3">
            {drafts.map((draft, idx) => (
              <div
                key={draft.tempId}
                className={`p-4 sm:p-5 rounded-sm border transition-colors ${
                  draft.selected
                    ? 'journal-paper-card-elevated'
                    : 'bg-[var(--bg-subtle)]/75 border-[var(--border-hairline)] opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="pt-1">
                    <PaperCheckbox
                      checked={draft.selected}
                      onToggle={() => updateDraft(draft.tempId, { selected: !draft.selected })}
                      ariaLabel={`Include task ${draft.title}`}
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-center gap-2">
                      <label htmlFor={`draft-title-${idx}`} className="sr-only">
                        Task title
                      </label>
                      <input
                        id={`draft-title-${idx}`}
                        type="text"
                        value={draft.title}
                        onChange={(e) => updateDraft(draft.tempId, { title: e.target.value })}
                        className="w-full font-journal-display text-xl font-semibold bg-transparent border-b border-[var(--border-hairline)] focus:border-[var(--accent-plum)] py-0.5 text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => removeDraft(draft.tempId)}
                        aria-label={`Remove draft ${draft.title}`}
                        className="p-2 rounded-sm text-[var(--text-muted)] hover:text-[#8c2a22] hover:bg-[var(--bg-subtle)] shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <input
                      type="text"
                      aria-label={`Description for ${draft.title}`}
                      value={draft.description}
                      onChange={(e) => updateDraft(draft.tempId, { description: e.target.value })}
                      placeholder="Optional helpful note or context"
                      className="w-full font-journal-serif text-sm bg-transparent text-[var(--text-secondary)] border-b border-dashed border-[var(--border-hairline)] pb-1"
                    />

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      <div>
                        <label
                          htmlFor={`cat-${idx}`}
                          className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
                        >
                          Category
                        </label>
                        <select
                          id={`cat-${idx}`}
                          value={draft.category}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              category: e.target.value as TaskCategory,
                            })
                          }
                          className="w-full rounded-sm journal-paper-input px-2.5 py-2 text-xs font-medium min-h-[40px]"
                        >
                          {['Study', 'Work', 'Personal', 'Admin', 'Health', 'Creative'].map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`pri-${idx}`}
                          className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
                        >
                          Priority
                        </label>
                        <select
                          id={`pri-${idx}`}
                          value={draft.priority}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              priority: e.target.value as TaskPriority,
                            })
                          }
                          className="w-full rounded-sm journal-paper-input px-2.5 py-2 text-xs font-medium min-h-[40px]"
                        >
                          <option value="urgent">Urgent</option>
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`min-${idx}`}
                          className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
                        >
                          Est. minutes
                        </label>
                        <input
                          id={`min-${idx}`}
                          type="number"
                          min={2}
                          max={180}
                          value={draft.estimatedMinutes}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              estimatedMinutes: Math.max(
                                2,
                                Math.min(180, Number(e.target.value) || 5)
                              ),
                            })
                          }
                          className="w-full rounded-sm journal-paper-input px-2.5 py-2 text-xs font-mono-tabular font-medium min-h-[40px]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`diff-${idx}`}
                          className="block text-xs font-journal-sans text-[var(--text-muted)] mb-1"
                        >
                          Starting feel
                        </label>
                        <select
                          id={`diff-${idx}`}
                          value={draft.perceivedDifficulty}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              perceivedDifficulty: e.target.value as StartingDifficulty,
                            })
                          }
                          className="w-full rounded-sm journal-paper-input px-2.5 py-2 text-xs font-medium min-h-[40px]"
                        >
                          <option value="easy">Easy</option>
                          <option value="manageable">Manageable</option>
                          <option value="overwhelming">Overwhelming</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <JournalButton
              type="button"
              variant="leather"
              size="lg"
              onClick={handleSaveSelected}
              disabled={selectedCount === 0}
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Save {selectedCount} {selectedCount === 1 ? 'Task' : 'Tasks'} & Continue
              </span>
            </JournalButton>
          </div>
        </section>
      )}
    </div>
  );
};

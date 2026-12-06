# LUMO+ — Hackathon Submission Overview

## Project Name & Tagline
**LUMO+ — The Adaptive Task Companion**  
*Your capacity. Your pace. Your progress.*

---

## Inspiration
Students and knowledge workers do not operate at a fixed output every hour of the day. Traditional productivity tools treat a 9:00 AM high-energy study block and an exhausted 9:00 PM scattered evening identically—displaying the exact same unfiltered task backlog and punitive overdue alerts. When starting friction is high, rigid tools amplify overwhelm instead of helping someone take a realistic next step.

LUMO+ reverses that relationship: the interface and recommendations adapt to the person.

## What It Does
LUMO+ guides users through a calm, non-judgmental planning cycle:
1. **Public Homepage & Interactive Walkthrough**: Introduces LUMO+ with a live **Adaptive Capacity Engine** preview right in the hero and a five-panel horizontal-scrolling **How It Works** story (with accessible vertical stacking on mobile and reduced-motion setups).
2. **Brain Dump**: Accepts messy text or browser voice dictation (`SpeechRecognition`), parses distinct tasks with estimated durations, priorities, categories, and starting friction, and lets users review and edit every item before saving.
3. **Adaptive Capacity Check-In**: Captures four real-time signals—**Energy** (Low / Medium / High), **Focus** (Scattered / Moderate / Deep), **Available Time** (5 / 15 / 30 / 60 min), and **Starting Difficulty** (Easy / Manageable / Overwhelming).
4. **Adaptive Capacity Engine**: Dynamically shifts the workspace between **One Thing Mode**, **Manageable Trio**, and **Deep Focus Queue** while explaining why each recommended task fits right now and allowing instant user overrides (*"Do this instead"*, *"Skip for now"*).
5. **Make It Smaller**: Breaks daunting tasks into 3–7 editable, reorderable micro-steps starting with a near-zero-friction first action.
6. **Capacity Switch & Pick Up Where I Left Off**: Recalibrates recommendations mid-day without erasing working notes, completed steps, or elapsed focus time, and restores paused task context across page refreshes.
7. **Reality Mode & Accessibility Controls**: Surfaces slipped tasks gently without guilt counters and provides live controls for base text size (`16px`–`20px`), High Contrast, `Atkinson Hyperlegible`, Reduced Motion, Calm Low-Stimulation mode, and Always Prefer One Thing Mode.

## How We Built It
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, and `motion/react` for scroll-driven horizontal panel choreography (`useScroll` + `useTransform`), styled with **Sora** (display headings) and **Manrope** (body & navigation).
- **Backend & AI Integration**: Node.js + Express (`server.ts`) wrapping the `@google/genai` SDK (`gemini-4-hydrogen`) with strict JSON schemas, payload validation, a 12-second server timeout, and zero client-side API key exposure.
- **Deterministic Local Fallback**: If Gemini is unconfigured, rate-limited (`429`), or unreachable, `src/engine/localFallback.ts` produces structured tasks and micro-steps offline and clearly labels the source as deterministic local parsing.
- **Persistence & Testing**: Defensive `localStorage` persistence (`src/services/storage.ts`) with schema sanitization, tested alongside the adaptive engine in `tests/engine.test.ts` and end-to-end headless Chromium browser tests.

## Challenges & What We Learned
- **Designing Real Adaptation Over Cosmetic Labels**: Making low-energy and short-time states genuinely filter non-fitting work, demote skipped items meaningfully, and evaluate the duration of the *next incomplete micro-step* rather than blocking an entire broken-down project.
- **Resilience Under AI Rate Limits & Offline Conditions**: Keeping AI timeouts bounded and pairing server-side Gemini schemas with a transparent deterministic parser so demos and real sessions never stall on a spinning loader.
- **Scroll-Driven Choreography Without Scroll Trapping**: Combining `overflow-x-clip` sticky tracking with interactive step controls, keyboard focus syncing, mobile vertical stacking, and `prefers-reduced-motion` support.

## What's Next for LUMO+
- Optional JSON/Markdown task export and import for cross-device backups.
- Optional `.ics` calendar export for scheduled deadlines.
- Expanded localization and multi-language Brain Dump voice dictation.

# LUMO+ — The Adaptive Task Companion

> **Your capacity. Your pace. Your progress.**
> Productivity that moves at your pace.

LUMO+ is an AI-assisted, accessibility-first adaptive productivity companion built for the Taskforge student hackathon. Instead of forcing users into rigid to-do lists or fixed countdown timers, LUMO+ adapts both **task recommendations** and **interface complexity** to match current energy, focus, available time, and perceived starting difficulty.

---

## Problem Statement

Conventional task managers assume consistent daily capacity. When a student or knowledge worker experiences low energy, scattered focus, limited time, or task paralysis, seeing an unfiltered backlog increases overwhelm—causing avoidance, missed plans, and guilt loops.

## Target Users

- Students balancing coursework, deadlines, and life administration under fluctuating energy levels.
- People experiencing executive dysfunction, overwhelm, or fragmented attention who benefit from gentle micro-steps and single-task focus.
- Users who rely on customizable visual, cognitive, and keyboard/screen-reader accessibility controls built directly into their workspace.

## Solution & Unique Innovation

At the core of LUMO+ is the **Adaptive Capacity Engine**: an explainable, client-side recommendation and UI-adaptation system paired with optional server-side Gemini AI parsing (`gemini-4-hydrogen`) and an offline deterministic fallback. Rather than merely sorting a static list, LUMO+ reshapes what is shown on screen—collapsing into **One Thing Mode** when energy is low, expanding into a **Deep Focus Queue** when momentum is high, keeping urgent deadlines visible, and preserving in-progress context when capacity shifts mid-day.

---

## Application Preview

### LUMO+ Screenshots

![LUMO+ Screenshot 1](docs/screenshots/Screenshot%202026-12-25%20121742.png)

![LUMO+ Screenshot 2](docs/screenshots/Screenshot%202026-12-25%20122010.png)

![LUMO+ Screenshot 3](docs/screenshots/Screenshot%202026-12-25%20122209.png)

![LUMO+ Screenshot 4](docs/screenshots/Screenshot%202026-12-25%20122318.png)

![LUMO+ Screenshot 5](docs/screenshots/Screenshot%202026-12-25%20122356.png)

## Demo Video

Watch the LUMO+ application walkthrough:

[Watch LUMO+ Demo on YouTube](https://youtu.be/fh0oINBGXSk)

## Core Features

- **3D Brown Leather Journal Homepage & Page-Turning Walkthrough**: Opens from a tactile closed brown leather hardcover on an antique desk into a two-page cream parchment notebook with a live **Adaptive Capacity Engine** planner, a five-spread scroll-driven 3D **How It Works** page-turning experience (*Brain Dump*, *Check In*, *Adaptive Engine*, *One Small Step*, *Keep Moving*), physical desk-insert feature cards, and inside-back-cover navigation.
- **Brain Dump (Text & Voice Input)**: Unload messy thoughts via typing or the browser's Web Speech API (`SpeechRecognition` with automatic text fallback). Review and edit extracted tasks, categories, priorities, durations, and starting difficulty before saving.
- **Adaptive Capacity Check-In**: Four-question check-in covering **Energy** (Low / Medium / High), **Focus** (Scattered / Moderate / Deep), **Available Time** (5 / 15 / 30 / 60 minutes), and **Starting Difficulty** (Easy / Manageable / Overwhelming).
- **Adaptive Capacity Engine**: Dynamically selects **One Thing Mode**, **Manageable Trio**, or **Deep Focus Queue**, filters out tasks that cannot reasonably fit limited time windows, keeps urgent tasks visible, and explains why each task was recommended.
- **One Thing Mode**: Minimal single-task focal view with **Start**, **Complete**, **Make It Smaller**, **Skip for now**, **Reality Mode**, and an optional **Reveal remaining tasks** toggle.
- **Make It Smaller**: Breaks overwhelming tasks into 3–7 concrete, independently completable micro-steps (starting with a near-zero-friction first action). Steps are editable, reorderable, and saved locally.
- **Capacity Switch ("My capacity changed")**: Re-checks capacity mid-day, preserves active task notes and subtask progress, keeps urgent deadlines visible, gently defers heavy non-urgent items, and summarizes what changed.
- **Pick Up Where I Left Off**: Saves elapsed focus time, working notes, completed micro-steps, and a concrete **next action** so users can pause, refresh, and resume with a clear context briefing.
- **Reality Mode**: Guilt-free recovery for missed or deferred tasks with one-click actions to **Keep for today**, **Make smaller**, **Defer**, or **Remove**.
- **Progress & History**: Calm overview of completed tasks, micro-steps finished, check-ins, and capacity switches without punitive streak counters.
- **Built-In Accessibility Suite**: Adjustable text sizes (`16px` / `18px` / `20px`), High-Contrast mode, Dyslexia-friendly typography (`Atkinson Hyperlegible`), Reduced Motion, Calm Low-Stimulation mode, Always Prefer One Thing Mode, keyboard skip links, browser history navigation (`Back` / `Forward`), and semantic ARIA controls.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Motion (`motion/react`)
- **Backend Proxy**: Node.js (`>= 22.0.0`), Express 4, `@google/genai` SDK (`gemini-4-hydrogen`)
- **Persistence**: Browser `localStorage` with runtime schema validation
- **Typography**: `Cormorant Garamond`, `Lora`, `Caveat`, and `DM Sans` across the leather journal website; `Sora` and `Manrope` across the task workspace; `Atkinson Hyperlegible` (optional dyslexia-friendly accessibility font); `JetBrains Mono` (tabular timers and counters)

---

## Application Architecture & Folder Structure

LUMO+ runs a single Express server (`server.ts`) that serves the React SPA (via Vite middleware in development or `dist/` in production) and proxies AI requests to Gemini so API keys remain strictly server-side. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full technical documentation, scoring rules, and API schemas.

```text
.
├── docs/
│   ├── ARCHITECTURE.md            # Engine logic, Gemini proxy, endpoints, and persistence specs
│   ├── DEMO_SCRIPT.md             # 3-minute hackathon demonstration walkthrough
│   ├── DEVPOST_SUBMISSION.md      # Hackathon submission summary and technical notes
│   └── SCREENSHOT_PLAN.md         # Recommended capture checklist for submission media
├── src/
│   ├── components/
│   │   ├── HowItWorksHorizontal.tsx # 5-panel scroll-driven walkthrough + mobile/reduced-motion stack
│   │   └── LayoutShell.tsx        # Responsive sidebar, 3-zone top bar, skip link, mobile drawer
│   ├── engine/
│   │   ├── adaptiveEngine.ts      # Mode selection, scoring, time-fit, Capacity Switch, Reality Mode
│   │   └── localFallback.ts       # Deterministic local Brain Dump & Make It Smaller parsers
│   ├── pages/
│   │   ├── HomePage.tsx           # Public landing page with live engine preview & feature overview
│   │   ├── OnboardingPage.tsx     # Welcome screen with fresh start or sample student day
│   │   ├── BrainDumpPage.tsx      # Text/voice brain dump and editable task review
│   │   ├── CheckInPage.tsx        # 4-question Adaptive Check-In & Capacity Switch flow
│   │   ├── DashboardPage.tsx      # One Thing Mode, Manageable Trio, Deep Focus, Quick Add, Overrides
│   │   ├── TaskDetailPage.tsx     # Task metadata editor & Make It Smaller micro-step builder
│   │   ├── FocusWorkspacePage.tsx # Distraction-free workspace, gentle timer, context notes
│   │   ├── HistoryPage.tsx        # Completed tasks, Reality Mode recovery, activity log
│   │   └── AccessibilityPage.tsx  # Text size, contrast, dyslexia font, reduced motion, low-stim
│   ├── services/
│   │   ├── aiService.ts           # Client API calls with 15s timeout & honest fallback routing
│   │   └── storage.ts             # localStorage persistence and corrupted-data sanitization
│   ├── types/
│   │   └── lumo.ts                # Shared TypeScript interfaces and types
│   ├── App.tsx                    # Root state coordination, history sync, and page routing
│   ├── index.css                  # Design tokens, fluid typography, and accessibility CSS overrides
│   └── main.tsx                   # React entry point
├── tests/
│   └── engine.test.ts             # Automated tests for engine, fallbacks, and storage safety
├── .env.example                   # Environment variable template
├── .gitignore                     # Excludes secrets, dependencies, logs, and build artifacts
├── index.html                     # HTML shell and Google Fonts imports (Sora, Manrope, Atkinson, JetBrains Mono)
├── metadata.json                  # Application metadata and microphone permission declaration
├── package.json                   # Scripts and dependencies
├── server.ts                      # Express server, Vite dev integration, and Gemini AI routes
├── tsconfig.json                  # TypeScript configuration
└── vite.config.ts                 # Vite bundler configuration
```

---

## Getting Started

### Prerequisites
- **Node.js `>= 22.0.0`** (required for running `server.ts` natively in production via `node server.ts`)
- **npm**

### 1. Installation
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env` (optional if using only the deterministic local fallback):
```bash
cp .env.example .env
```

Edit `.env`:
```env
# Optional for local fallback mode; required for live Gemini AI parsing
GEMINI_API_KEY="your-gemini-api-key"
PORT=3000
APP_URL="http://localhost:3000"
```

**Deterministic Local Fallback Behavior**: If `GEMINI_API_KEY` is omitted, left as `"MY_GEMINI_API_KEY"`, invalid, rate-limited (`429`), or unreachable within the 12s server / 15s client timeout, LUMO+ automatically falls back to `src/engine/localFallback.ts` and labels the result as deterministic local parsing—never presenting fallback output as AI-generated.

### 3. Running the Application

- **Development (Express + Vite HMR-free dev middleware on port 3000)**:
  ```bash
  npm run dev
  ```
- **Production Build & Start**:
  ```bash
  npm run build
  NODE_ENV=production npm start
  ```
  Then open `http://localhost:3000`.

### 4. Testing & Type Checking
```bash
# TypeScript type check
npm run lint

# Automated Adaptive Engine, fallback, and corrupted-storage tests
npm test

# Production bundle check
npm run build
```

---

## Accessibility

- **Visual & Cognitive Options**: Standard (`16px`), Large (`18px`), and Extra Large (`20px`) base typography; High-Contrast theme; `Atkinson Hyperlegible` dyslexia-friendly font mode; Reduced Motion (`prefers-reduced-motion` + manual toggle); and Calm Low-Stimulation mode.
- **Keyboard & Screen Readers**: First-Tab `"Skip to main content"` link, visible `3px` `:focus-visible` outlines, automatic focus placement on page change, keyboard focus synchronization across horizontal walkthrough panels, semantic `<fieldset>`/`<legend>` radio groups, `role="switch"` and `role="checkbox"` controls, and `aria-live="polite"` status announcements.
- **Non-Color Indicators**: Priority and completion states always pair icons and explicit text labels rather than relying on color alone.

---

## Privacy & Data Handling

LUMO+ requires **no user accounts or logins**. Tasks, subtasks, check-ins, working notes, and accessibility preferences are persisted exclusively in your browser's `localStorage`. When Gemini AI features (**Brain Dump** extraction or **Make It Smaller**) are invoked, only the submitted task text/context is sent through the local Express server to Gemini; no personal analytics or third-party tracking scripts are included.

---

## Known Limitations

- **Voice Input**: Browser voice dictation relies on the Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) and microphone permissions; browsers without Web Speech support automatically display a text-input notice.
- **Device-Local Storage**: Data is stored per browser via `localStorage` and does not sync across devices.
- **AI Rate Limits**: Rapid repeated AI requests or depleted API quota may return HTTP `429`, in which case LUMO+ automatically uses its clearly labeled deterministic local fallback.
- **No Multi-User Sync**: Designed as a private single-device companion without remote user accounts or cloud sync.

## Future Improvements

- Optional export/import (JSON or Markdown) for backing up tasks across devices.
- Optional calendar ICS export for scheduled deadlines.
- Expanded localization and multi-language Brain Dump voice recognition.

---

## License

Licensed under the Apache License 2.0.

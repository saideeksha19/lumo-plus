# LUMO+ Technical Architecture

This document details the internal architecture of **LUMO+**, the **Adaptive Capacity Engine**, the Gemini AI integration and deterministic fallback contract, API endpoints, and client-side persistence.

---

## 1. Architecture Overview

LUMO+ is structured as a full-stack TypeScript application combining a **React + Vite** single-page application with an **Express** server (`server.ts`):

- **Development Mode (`npm run dev`)**: Express runs on port `3000` (`tsx server.ts`) and mounts Vite's middleware (`appType: 'spa'`) so frontend assets and `/api/*` endpoints are served from the same origin.
- **Production Mode (`npm run build && npm start`)**: Vite builds static assets into `dist/`, and Express serves `dist/` alongside `/api/*` endpoints via Node.js (`node server.ts`).
- **Security Boundary**: `GEMINI_API_KEY` is read strictly on the server via `process.env.GEMINI_API_KEY` and is never sent to or bundled into the browser.

```text
Browser (React SPA + localStorage)
   ├── Adaptive Capacity Engine (client-side, instant, explainable)
   ├── Accessibility Preferences (root CSS tokens & classes)
   └── fetch('/api/ai/*') ──▶ Express Server (server.ts)
                                 ├── Payload validation & sanitization
                                 ├── @google/genai (gemini-4-hydrogen, 12s timeout)
                                 └── On unavailability/error ──▶ Client invokes
                                     labeled deterministic fallback (localFallback.ts)
```

---

## 2. Adaptive Capacity Engine (`src/engine/adaptiveEngine.ts`)

The engine takes four inputs (`tasks`, `capacity`, `accessibility`, `lastActiveTaskId`, and optional `pinnedTaskId`) and computes an `AdaptivePlan`.

### 2.1 Mode Selection (`determineAdaptiveMode`)
1. **`one_thing` (One Thing Mode)**:
   - Activated when `preferOneThingDefault` is enabled, `energy === 'low'`, `availableMinutes <= 5`, or (`startingDifficulty === 'overwhelming'` and `focus === 'scattered'`).
   - Limits primary recommendations to **1 focal task** and hides remaining lists behind a manual toggle.
2. **`deep_focus` (Deep Focus Queue)**:
   - Activated when `energy === 'high'`, `focus === 'deep'`, and `availableMinutes >= 30`.
   - Surfaces up to **4 tasks**, prioritizing high-energy / deep-focus items while retaining urgent deadlines.
3. **`manageable_trio` (Manageable Trio)**:
   - Default balanced state for medium energy or mixed focus/time windows.
   - Displays up to **3 manageable tasks**.

### 2.2 Explainable Task Scoring (`scoreTaskForCapacity`)
Each unfinished task receives a composite score and plain-language `reasons[]` (never presented as a medical or clinical assessment):
- **User Override (`pinnedTaskId`)**: `+500` score and `"Chosen by you"` label when the user selects **"Do this instead"**.
- **Urgency Protection**: `urgent` tasks receive `+48` and remain eligible regardless of low energy or short time windows.
- **Resume Continuity**: Tasks matching `lastActiveTaskId` in `paused` or `in_progress` state receive `+22`.
- **Time-Window Fit (`canFitInTimeWindow`)**: Uses the next incomplete micro-step duration if subtasks exist, or total remaining duration otherwise. Tasks fitting comfortably within `availableMinutes` gain `+30`; non-urgent tasks exceeding `availableMinutes * 1.5` (or `8 min` for a 5-min window) are excluded from primary recommendations unless no fitting tasks remain.
- **Energy & Focus Alignment**: Matches task `energyRequired` and `suggestedFocus` to current user state.
- **Starting Friction & Micro-Step Relief**: When `startingDifficulty === 'overwhelming'`, easy tasks or tasks already split into micro-steps receive `+24`, while unbroken overwhelming tasks are penalized (`-24`).
- **Skip Rotation**: Each skip increments `skippedCount` (`-55` points per skip) so the next candidate rotates in immediately.

### 2.3 Capacity Switch (`applyCapacitySwitch`)
When a user selects **"My capacity changed"**:
- Active/paused task notes, elapsed timer, and `nextAction` are preserved (`in_progress` transitions safely to `paused`).
- Urgent tasks remain in `todo` (or are restored from `deferred`).
- Under reduced capacity (`low` energy, `<= 15` min, or `overwhelming` start), heavy non-urgent tasks (high energy demand or exceeding the time window without subtasks) are softly moved to `deferred`—never deleted.
- A human-readable `CapacitySwitchSummary` explains every adjustment.

---

## 3. Gemini Integration & Deterministic Fallback

### 3.1 Server-Side AI Proxy (`server.ts`)
- Uses `@google/genai` (`GoogleGenAI`) with model `gemini-4-hydrogen`, `ThinkingLevel.LOW`, and strict JSON `responseSchema` definitions.
- Enforces a **12-second timeout** (`withTimeout`) and a single 400ms retry only for fast transient failures (never retrying `400`, `403`, `429`, or timeouts).
- Sanitizes and clamps every returned field (category/priority/difficulty/energy/focus enums, title lengths, integer minute bounds) before responding to the browser.

### 3.2 Honest Deterministic Fallback (`src/engine/localFallback.ts`)
If `GEMINI_API_KEY` is missing (`503`), rate-limited (`429`), invalid (`403`), times out (`15s` client `AbortController`), or fails (`502`):
- `src/services/aiService.ts` invokes `parseBrainDumpLocally` or `breakTaskLocally` locally.
- Responses from the fallback carry `source: 'local_fallback'` and display the reason in the UI so deterministic parsing is **never** represented as genuine LLM output.

---

## 4. API Endpoints (`server.ts`)

| Method & Path | Purpose | Request Body | Responses |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | Health & AI configuration check | — | `200 { ok: true, aiConfigured: boolean }` |
| `POST /api/ai/brain-dump` | Extract structured tasks from messy text | `{ text: string }` (`1..4000` chars) | `200 { source: 'gemini', model, tasks }`, `400`, `403`, `429`, `502`, `503` |
| `POST /api/ai/make-smaller` | Break an overwhelming task into 3–7 micro-steps | `{ title: string, description?: string, notes?: string, capacity?: {...} }` | `200 { source: 'gemini', model, subtasks }`, `400`, `403`, `429`, `502`, `503` |

---

## 5. Local Persistence & Schema Sanitization (`src/services/storage.ts`)

All user state is stored locally in browser `localStorage` under versioned keys (`lumo_plus_tasks_v1`, `lumo_plus_checkins_v1`, `lumo_plus_a11y_v1`, `lumo_plus_last_active_v1`, `lumo_plus_onboarded_v1`, `lumo_plus_activity_v1`, `lumo_plus_last_switch_v1`, `lumo_plus_page_v1`, `lumo_plus_selected_task_v1`).

- Every `load*` helper validates JSON types, clamps numeric fields, verifies enum values, and falls back to safe defaults if storage is empty or corrupted.
- No user tasks, notes, or check-ins are stored in a remote database.

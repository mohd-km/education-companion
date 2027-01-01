# Education Companion

A phone-first starter study app built for learners returning to education with very basic proficiency in English, combining a **Tutor**, a **Courses** tracker (`current course in progress` + full timeline), and a categorised **Library** (`General` history/daily lessons separated from active course folders).

I originally built this app for my mother when she decided to return to formal study later in life with a very basic foundation in English. Normal study tools assume fluent academic English, so every answer and daily lesson here pairs simple, short everyday English with a native second language side by side, plus slow spoken audio (`Listen`) and voice input (`Mic`). This standalone open-source edition removes personal files and sign-in layers so anyone can connect their own notes, `data/daily-lessons.json` schedule, or `data/tutor-context.md` preference memory and run it locally with zero npm dependencies.

[Try the demo](https://study.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Education Companion preview](docs/screenshot-desktop.png)

## How it works

```mermaid
flowchart LR
  A[data/daily-lessons.json, data/tutor-context.md & data/notes/] --> B[Local Node Server / Browser PWA]
  B --> C[Tutor: What to Do Priority Banner + Ask Tutor + Self-Learning Memory]
  B --> D[Courses: Openable Modal Study Cards + Credits + Timeline]
  B --> E[Library: General Daily History + Modal Course Folders]
```

## What is inside

### Tutor tab
- **Compact 3-Part Above-the-Fold Layout:** Stacks a **What to Do** action card (auto-expiring Priority banner + one-tap jump to Today's Daily Lesson), a compact **Ask Tutor** card, and **Suggested questions** cleanly above the fold on mobile and desktop.
- **Auto-Expiring Priority Banner (`What to Do`):** Highlights upcoming deadlines, registration windows, or priority guides and clears automatically once an item's `expiresAt` timestamp or `ttlHours` window elapses, or when dismissed by the learner. Expandable via **VIEW ALL** when multiple priorities are active.
- **Self-Learning Tutor Preference Memory (`data/tutor-context.md`):** Injects your editable learner context into Tutor queries and automatically captures explicit study preferences from chat inside a delimited `<!-- AUTO-LEARNED-PREFERENCES:START -->` ... `<!-- AUTO-LEARNED-PREFERENCES:END -->` block (`GET/POST /api/tutor-memory`) without touching the rest of the file.
- **Multilingual Basic-English Tutor:** Pick your study language (`Simple English + Malayalam`, `Simple English + Spanish`, or `Simple English only`), ask by typing or tapping the voice **Mic** button, view inline ASCII concept diagrams, and tap **Listen** for spoken audio playback.
- **Daily Lessons (`data/daily-lessons.json`):** Enabled via `data/daily-lessons.json`, featuring Suggested questions tailored to today's topic, **View saved daily lessons** shortcut (`#library/lesson`), **Listen** audio playback, a **Mark complete** checkbox with a Library save prompt, and an **in-lesson Ask Tutor** overlay with persistent per-lesson chat history (`localStorage`).

### Courses tab
- **Current Course in Progress:** Displays your active course/program name cleanly above your live credit progress bar (`localStorage`).
- **Openable Modal Study Cards:** Each year or module opens in a focused in-app modal (`<dialog class="study-modal">`) where you can tick off completed items, watch credit progress update live, and jump straight to matching study guides.
- **Full Chronological Timeline:** Tap **Timeline** to view exam dates alongside exam registration, re-exam registration, assignment/tutorial submission, and resubmission windows.

### Library tab
- **Saved Lessons & Saved Doubts Modals:** Under **General**, tap **Saved Lessons** or **Saved Doubts** hub cards to open dedicated full-screen modals with live counts, instant search filtering, and **Delete** with confirmation.
- **Openable Course Material Modals:** Active **Course** folders (`Course · <name>`) open as clean study modals with instant guide previews in the distraction-free reader.
- **Versioned Shell Cache-Busting:** Versioned asset URLs (`styles.css?v=5`, `app.js?v=5`, `course-data.js?v=5`) paired with a network-first Service Worker (`sw.js`, `edu-companion-v5`) ensure phones always pick up fresh UI updates while remaining resilient offline.

## Standalone and interconnectivity

Education Companion runs standalone with zero build step and zero npm dependencies. You can use it completely on its own, or pair it with sibling open-source tools from the same workspace:

- **[Input Engine](https://github.com/mohd-km/input-engine):** Turn voice notes, lecture snippets, or book-page photos into clean study notes and place them in `data/notes/` or append daily topics to `data/daily-lessons.json` so the Tutor immediately answers from your newly captured material.
- **[Research Desk](https://github.com/mohd-km/research-desk):** Export structured study briefs or deep-dive topic summaries from Research Desk into `data/notes/` so learners can ask follow-up questions in simple everyday English inside the Tutor.
- **[Memory Hub](https://github.com/mohd-km/memory-hub):** Surface upcoming exam deadlines, assignment milestones, or daily lesson reminders alongside your broader personal workspace using a trusted host adapter.
- **[Live Voice Assistant](https://github.com/mohd-km/live-voice-assistant):** Point a hands-free spoken study session at `data/tutor-context.md` and `data/notes/` (or the local `/api/ask` and `/api/tutor-memory` endpoints) so learners can practice exam questions aloud and keep learned explanation preferences in sync between voice sessions and the PWA.

## Configuration

Run `npm run setup` or copy `.env.example` to `.env`. All variables are optional when running the demo with bundled local lessons.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4174` | Local HTTP port for the PWA and API (`npm start` or `npm run demo`). |
| `GEMINI_API_KEY` | blank | Optional Gemini API key for live Tutor answers over `data/notes/`. |
| `OPENAI_API_KEY` | blank | Optional OpenAI API key for live Tutor answers over `data/notes/`. |
| `SECOND_LANGUAGE` | blank | Optional translation language code for live bilingual answers (for example `ml`, `es`, `hi`, `pt-BR`). Blank defaults to English. |

## Run locally in 30 seconds

Zero build step and zero npm dependencies (Node 18+):

```bash
git clone https://github.com/mohd-km/education-companion.git
cd education-companion
npm run demo
```

Then open `http://127.0.0.1:4174` in your browser. Run the test suite anytime with:

```bash
npm test
```

To configure an optional default second language (`SECOND_LANGUAGE`) or connect a Gemini/OpenAI API key for live answers over local notes:

```bash
npm run setup
```

## Connecting your own Daily Lessons database, context & notes

- **Daily Lessons database (`data/daily-lessons.json`):** Edit or replace `data/daily-lessons.json` (`{ "enabled": true, "lessons": [...] }`) with your own topic schedule, simple English explanations, and native-language translations.
- **Live Tutor context & self-learning memory (`data/tutor-context.md`):** Customise your teaching style and study goals above the `<!-- AUTO-LEARNED-PREFERENCES:START -->` marker; the server updates only the delimited preference block automatically.
- **Active course, priority banner & timeline:** Edit `course-data.js` (`currentCourse`, `priorityItems`, `taskYears`, `timeline`, `libraryGroups`).
- **Local study notes:** Drop `.md` or `.txt` files into `data/notes/` so `server.mjs` searches them automatically when you ask a question.

The Tutor starts in English. Set `SECOND_LANGUAGE` to a language code such as `hi` or `pt-BR` to add or select a translation language for live Tutor answers. The course and deadlines in `course-data.js` are starter examples that can be replaced. The bundled lessons only contain their included translations.

## License

MIT

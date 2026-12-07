# Education Companion

A phone-first starter study app built for learners returning to education with very basic proficiency in English, combining a **Tutor**, a **Courses** tracker (`current course in progress` + full timeline), and a categorized **Library** (`General` history/daily lessons separated from active course folders).

I originally built this app for my mother when she decided to return to formal study later in life with a very basic foundation in English. Normal study tools assume fluent academic English, so every answer and daily lesson here pairs simple, short everyday English with a native second language side by side, plus slow spoken audio (`Listen`) and voice input (`Mic`). This standalone open-source edition removes personal files and sign-in layers so anyone can connect their own notes or `data/daily-lessons.json` database and run it locally with zero npm dependencies.

[Try the demo](https://study.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Education Companion preview](docs/screenshot-desktop.png)

## How it works

```mermaid
flowchart LR
  A[data/daily-lessons.json & data/notes/] --> B[Local Node Server / Browser PWA]
  B --> C[Tutor: Simple English + 2nd Language + Audio + Daily Lessons]
  B --> D[Courses: Current Course in Progress + Timeline]
  B --> E[Library: General Daily History + Course Guides]
```

## What is inside

### Tutor tab
- **Multilingual Basic-English Tutor:** Designed for learners starting out in English. Pick your study language (`Simple English + Malayalam`, `Simple English + Spanish`, or `Simple English only`), ask by typing or tapping the voice **Mic** button, view inline ASCII concept diagrams, and tap **Listen** for spoken audio playback.
- **Daily Lessons (`data/daily-lessons.json`):** Enabled automatically via `data/daily-lessons.json` (`"enabled": true` / `false` controlled on the backend), featuring a quick **Daily lessons** jump button inside the Tutor card, Suggested questions tailored to today's topic (tapping the text or `✓` fills the question input and scrolls back up), **View saved daily lessons** shortcut (`#library/lesson`), **Listen** audio playback, a **Mark complete** checkbox with a Library save prompt, and an **in-lesson Ask Tutor** overlay with persistent per-lesson chat history (`localStorage`).
- **View Past Doubts & Full-Screen Reader:** Read any answer or daily lesson in a distraction-free reader, save it with a green **Saved to Library** indicator, or get a gentle post-reading prompt before closing an unsaved Tutor answer.

### Courses tab (instead of generic Tasks)
- **Current Course in Progress:** Displays your active course/program name cleanly above your live credit progress bar (`localStorage`).
- **Year / Module Groups:** Expandable course cards (`#courses`, with `#tasks` alias support) showing status pills and direct links to matching study guides.
- **Full Chronological Timeline:** Tap **Timeline** to view exam dates alongside exam registration, re-exam registration, assignment/tutorial submission, and resubmission windows.

### Library tab
- **Saved Lessons & Saved Doubts Modals:** Under **General**, tap **Saved Lessons** or **Saved Doubts** hub cards to open dedicated full-screen modals with live counts, instant search filtering, and **Delete** with confirmation (clearing any per-lesson Tutor chat history when a lesson is removed). Active **Course** folders (`Course · <name>`) stay cleanly below as collapsible white cards with one-tap **Collapse all**.
- **Instant Search & Notifications:** Filter guides, lessons, and saved doubts in one search bar, and clear all or dismiss individual notifications with live header badge sync.

## Run locally in 30 seconds

Zero build step and zero npm dependencies (Node 18+):

```bash
git clone https://github.com/mohd-km/education-companion.git
cd education-companion
npm run demo
```

Then open `http://127.0.0.1:4174` in your browser. Run the smoke test suite anytime with:

```bash
npm test
```

To configure an optional default second language (`SECOND_LANGUAGE`) or connect a Gemini/OpenAI API key for live answers over local notes:

```bash
npm run setup
```

## Connecting your own Daily Lessons database & notes

- **Daily Lessons database (`data/daily-lessons.json`):** Edit or replace `data/daily-lessons.json` (`{ "enabled": true, "lessons": [...] }`) with your own topic schedule, simple English explanations, and native-language translations. Open-source users can also generate this JSON bank once from their syllabus and toggle delivery straight from the Tutor tab.
- **Active course, credits & registration timeline:** Edit `course-data.js` (`currentCourse`, `taskYears`, `timeline`, `libraryGroups`).
- **Local study notes:** Drop `.md` or `.txt` files into `data/notes/` so `server.mjs` searches them automatically when you ask a question.

## License

MIT

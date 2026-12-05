# Education Companion

A phone-first study app for university and self-study students, bringing together a voice-ready bilingual study tutor with audio playback, toggleable daily syllabus lessons, a degree courses tracker with full registration and submission timelines, and a categorized study library.

I originally built this app for my mother when she decided to pursue a university degree later in life, to help her navigate her coursework, assignments, and exams without juggling scattered folders and schedules. This standalone open-source edition removes personal course files and account sign-in so any student can drop in their own syllabus, notes, and deadlines and run it locally with zero package dependencies.

[Try the demo](https://study.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Education Companion preview](docs/screenshot-desktop.png)

## How it works

```mermaid
flowchart LR
  A[Your course-data.js & data/notes/] --> B[Local Node Server / Browser PWA]
  B --> C[Tutor: Voice + Audio + Daily Lessons]
  B --> D[Courses: Degree Progress + Timeline]
  B --> E[Library: General History + Degree Guides]
```

## What is inside

### Tutor tab
- **Course-Grounded Study Tutor:** Ask in English or your configured second language by typing or tapping the voice mic button, attach a study page photo or PDF, get structured answers with ASCII concept diagrams when helpful, and listen to spoken explanations with **Listen**.
- **Toggleable Daily Lessons:** Flip the **Daily lessons** slider switch on the Tutor home screen (with an explanation card right below the switch) to reveal today's syllabus-matched mini-lesson, open it in the full-screen reader, hand off follow-up questions with **Ask Tutor**, or keep permanent copies in your Library.
- **View Past Doubts & Full-Screen Reader:** Save any answer to revisit in a clean distraction-free reader with audio playback before exams.

### Courses tab
- **Active Degree & Credit Progress:** Displays your degree name directly above live credit progress backed by `localStorage`.
- **Year / Semester Groups:** Collapsible course cards (`#courses`, preserving `#tasks` compatibility) with colour-coded status pills and direct links to matching study guides.
- **Full Chronological Timeline:** Tap **Timeline** to see upcoming exams alongside explicit exam registration, re-exam registration, assignment/tutorial submission, and resubmission windows.

### Library tab
- **Categorized Structure:** Cleanly separates **General** (your **Tutor** saved doubts and the rolling 7-day **Daily Lesson** list) from **Degree** year folders.
- **Instant Search, Notifications & Offline Copy:** Search across guides, lessons, and saved doubts in one bar; clear or dismiss individual deadline and daily-lesson notifications with live header badge sync; and save a 7-day offline snapshot in the browser.

## Run locally in 30 seconds

Zero build step and zero npm dependencies (Node 18+):

```bash
git clone https://github.com/mohd-km/education-companion.git
cd education-companion
npm run demo
```

Then open `http://127.0.0.1:4174` in your browser. Run the automated smoke tests anytime with:

```bash
npm test
```

To configure an optional second study language or connect your own Gemini or OpenAI API key for live answers over local notes:

```bash
npm run setup
```

## Customizing for your own degree

- **Degree title, deadlines, daily lessons, and sample Q&A:** Edit `course-data.js` to match your degree title (`degreeName`), semesters, registration windows, daily topics, and study guides.
- **Local study notes:** Drop `.md` or `.txt` files into `data/notes/` so `server.mjs` searches them automatically when you ask a question.
- **Offline storage:** Courses progress, Daily Lessons toggle state, dismissed notifications, saved doubts, and offline snapshots stay locally in the browser (plus `data/lessons-state.json` on the local server) with no external backend required.

## License

MIT

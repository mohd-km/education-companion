# Education Companion

A phone-first study app for university and self-study students, bringing together a course-grounded study tutor, a degree task tracker with a chronological timeline, and a searchable study library.

I originally built this app for my mother when she decided to pursue a university degree later in life, to help her navigate her coursework, assignments, and exams without juggling scattered folders and schedules. This standalone open-source edition removes personal course files and account sign-in so any student can drop in their own syllabus, notes, and deadlines and run it locally with zero package dependencies.

[Try the demo](https://study.mohammed-km.in) · [Mohammed KM Projects](https://www.mohammed-km.in/projects)

![Education Companion preview](docs/screenshot-desktop.png)

## How it works

```mermaid
flowchart LR
  A[Your course-data.js & data/notes/] --> B[Local Node Server / Browser PWA]
  B --> C[Tutor: Course Q&A + Saved Doubts]
  B --> D[Tasks: Credits + Timeline]
  B --> E[Library: Searchable Study Guides]
```

## What is inside

### Tutor tab
- **Course-Grounded Study Tutor:** Ask about a concept, assignment scope, or exam date, attach a study page photo or file, and get a structured answer with a source tag and an optional plain-language recap.
- **View Past Doubts & Full-Screen Reader:** Save any helpful answer to your Library so you can reopen it later in a distraction-free reader before exams.
- **Suggested Questions:** Quick starter prompts tailored to your active courses.

### Tasks tab
- **Live Credit Progress:** Tick off assignments, practicals, and exams to update your degree credit progress locally in `localStorage`.
- **Year / Semester Groups:** Collapsible course cards with colour-coded status badges (`Pending`, `Scheduled`, `Completed`) and one-tap links straight to the matching study guide.
- **Chronological Timeline:** Tap **Timeline** to view every upcoming deadline, exam registration date, and completed milestone in order.

### Library tab
- **Instant File Search:** Filter across years, course codes, study guides, and saved Tutor answers in one search bar.
- **Saved Doubts Folder:** Every answer you save in Tutor lands in the collapsible **Tutor** card at the top of Library.
- **Offline Snapshot & Notifications:** Save a local browser copy for offline review and check upcoming reminders from the header bell.

## Run locally in 30 seconds

Zero build step and zero npm dependencies (Node 18+):

```bash
git clone https://github.com/mohd-km/education-companion.git
cd education-companion
npm run demo
```

Then open `http://127.0.0.1:4174` in your browser.

To configure an optional second study language or connect your own Gemini or OpenAI API key for live answers over local notes:

```bash
npm run setup
```

## Customizing for your own degree

- **Courses, deadlines, and sample Q&A:** Edit `course-data.js` to match your degree title, semesters, credit targets, and study guides.
- **Local study notes:** Drop `.md` or `.txt` files into `data/notes/` so `server.mjs` searches them automatically when you ask a question.
- **Offline storage:** Tasks, saved doubts, and offline snapshots stay in `localStorage` on your device with no external backend required.

## License

MIT

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_DATA } from './course-data.js';
import { createAppServer } from './server.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

test('course data exposes starter multilingual structure, current course, and full timeline windows', () => {
  assert.ok(COURSE_DATA.currentCourse.length > 0);
  assert.ok(COURSE_DATA.supportedLanguages.length >= 2);
  const timelineTitles = COURSE_DATA.timeline.map(x => x.title.toLowerCase()).join(' | ');
  assert.match(timelineTitles, /exam registration/);
  assert.match(timelineTitles, /re-exam/);
  assert.match(timelineTitles, /assignment & tutorial/);
  assert.match(timelineTitles, /resubmission/);
});

test('data/daily-lessons.json database ships 7 bilingual daily lessons enabled by default', () => {
  const db = JSON.parse(fs.readFileSync(path.join(root, 'data', 'daily-lessons.json'), 'utf8'));
  assert.equal(db.enabled, true);
  assert.equal(db.lessons.length, 7);
  assert.ok(db.lessons[0].translations?.ml);
});

test('index.html ships Courses tab, language picker, voice mic, jump shortcut, Daily lessons card, in-lesson Ask Tutor overlay, completion/save prompts, and Library hub modals', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const required of [
    '<span>Courses</span>',
    'id="lang-select"',
    'id="tutor-mic-btn"',
    'id="welcome-daily-jump"',
    'src="icon-lesson.svg"',
    'href="#library/lesson"',
    'id="daily-lesson-card"',
    'id="daily-lesson-listen"',
    'id="library-lessons-card"',
    'id="library-doubts-card"',
    'id="saved-lessons-dialog"',
    'id="saved-doubts-dialog"',
    'id="delete-saved-dialog"',
    'id="lesson-complete-dialog"',
    'id="tutor-save-prompt-dialog"',
    'id="answer-reader-complete"',
    'id="reader-tutor-sheet"',
    'id="reader-tutor-form"',
    'id="library-cat-general"',
    'id="library-cat-degree"',
    'id="notifications-clear-btn"',
    'id="answer-reader-listen"',
    'id="answer-reader-ask"'
  ]) {
    assert.ok(html.includes(required), `Missing ${required} in index.html`);
  }
  assert.ok(!html.includes('id="collapse-dialog"'), 'Collapse confirmation dialog should be removed');
  assert.ok(!html.includes('id="daily-lesson-toggle"'), 'Frontend daily lessons toggle should be removed');
  assert.ok(!html.includes('id="offline-save"'), 'Save offline header button should be removed');
  assert.ok(!html.includes('id="offline-dialog"'), 'Save offline dialog should be removed');
  assert.ok(html.indexOf('class="suggested-section"') < html.indexOf('id="daily-lesson-panel"'), 'Suggested questions should sit above Daily lessons');
});

test('local server serves assets and updates data/daily-lessons.json cleanly', async () => {
  const dbFile = path.join(root, 'data', 'daily-lessons.json');
  const original = fs.readFileSync(dbFile, 'utf8');
  const srv = createAppServer();
  await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve));
  const { port } = srv.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    const htmlRes = await fetch(base + '/');
    assert.equal(htmlRes.status, 200);

    const offRes = await fetch(base + '/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: false })
    });
    assert.equal((await offRes.json()).enabled, false);

    const onRes = await fetch(base + '/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true })
    });
    const onJson = await onRes.json();
    assert.equal(onJson.enabled, true);
    assert.equal(onJson.lessons.length, 7);
  } finally {
    srv.close();
    fs.writeFileSync(dbFile, original);
  }
});

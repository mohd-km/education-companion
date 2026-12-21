import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_DATA, filterActivePriorityItems, isPriorityItemActive } from './course-data.js';
import {
  PREF_START,
  PREF_END,
  readTutorContext,
  replaceLearnedPreferencesBlock,
  extractPreferenceFromMessage
} from './tutor-memory.mjs';
import { createAppServer } from './server.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

test('course data exposes starter multilingual structure, current course, priority items, and full timeline windows', () => {
  assert.ok(COURSE_DATA.currentCourse.length > 0);
  assert.ok(COURSE_DATA.supportedLanguages.length >= 2);
  assert.ok(Array.isArray(COURSE_DATA.priorityItems) && COURSE_DATA.priorityItems.length >= 2);
  const timelineTitles = COURSE_DATA.timeline.map(x => x.title.toLowerCase()).join(' | ');
  assert.match(timelineTitles, /exam registration/);
  assert.match(timelineTitles, /re-exam/);
  assert.match(timelineTitles, /assignment & tutorial/);
  assert.match(timelineTitles, /resubmission/);
});

test('priority banner auto-expires by expiresAt timestamp, ttlHours window, and user dismissal', () => {
  const baseMs = Date.parse('2026-12-20T00:00:00Z');
  const items = [
    { id: 'iso-active', title: 'Active ISO', expiresAt: '2026-12-22T00:00:00Z' },
    { id: 'iso-expired', title: 'Expired ISO', expiresAt: '2026-12-19T23:59:59Z' },
    { id: 'ttl-item', title: 'TTL 24h', ttlHours: 24 }
  ];

  const atStart = filterActivePriorityItems(items, baseMs, new Set(), baseMs);
  assert.deepEqual(atStart.map(i => i.id), ['iso-active', 'ttl-item']);

  const after25Hours = filterActivePriorityItems(items, baseMs + 25 * 3600 * 1000, new Set(), baseMs);
  assert.deepEqual(after25Hours.map(i => i.id), ['iso-active']);

  const afterDismiss = filterActivePriorityItems(items, baseMs, new Set(['iso-active']), baseMs);
  assert.deepEqual(afterDismiss.map(i => i.id), ['ttl-item']);

  assert.equal(isPriorityItemActive(items[0], Date.parse('2026-12-22T00:00:00Z'), new Set(), baseMs), false);
});

test('data/daily-lessons.json database ships 7 bilingual daily lessons enabled by default', () => {
  const db = JSON.parse(fs.readFileSync(path.join(root, 'data', 'daily-lessons.json'), 'utf8'));
  assert.equal(db.enabled, true);
  assert.equal(db.lessons.length, 7);
  assert.ok(db.lessons[0].translations?.ml);
});

test('data/tutor-context.md ships sanitized delimited AUTO-LEARNED-PREFERENCES block and preserves surrounding text on update', () => {
  const ctxFile = path.join(root, 'data', 'tutor-context.md');
  const { raw, preferences } = readTutorContext(ctxFile);
  assert.ok(raw.includes(PREF_START), 'Missing AUTO-LEARNED-PREFERENCES:START');
  assert.ok(raw.includes(PREF_END), 'Missing AUTO-LEARNED-PREFERENCES:END');
  assert.ok(preferences.length >= 1, 'Expected starter generic preferences');

  const before = raw.slice(0, raw.indexOf(PREF_START));
  const after = raw.slice(raw.indexOf(PREF_END) + PREF_END.length);
  const updated = replaceLearnedPreferencesBlock(raw, [
    'Use short 3-step checklists for math problems.',
    'Always give one everyday example.'
  ]);
  assert.equal(updated.slice(0, updated.indexOf(PREF_START)), before);
  assert.equal(updated.slice(updated.indexOf(PREF_END) + PREF_END.length), after);
  assert.match(updated, /Use short 3-step checklists/);

  assert.ok(extractPreferenceFromMessage('Please always explain with short numbered steps.'));
  assert.equal(extractPreferenceFromMessage('What is correlation?'), null);
});

test('index.html ships compact 3-part Tutor layout, Priority banner, Courses tab, modal study card markup, and cache-busted shell assets', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const required of [
    '<span>Courses</span>',
    'id="tutor-info-banner"',
    'id="tutor-priority-banner"',
    'id="tutor-priority-dismiss"',
    'id="tutor-info-toggle"',
    'id="tutor-memory-bar"',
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
    'id="answer-reader-ask"',
    'href="styles.css?v=5"',
    'href="course-data.js?v=5"',
    'src="app.js?v=5"'
  ]) {
    assert.ok(html.includes(required), `Missing ${required} in index.html`);
  }
  assert.ok(!html.includes('id="collapse-dialog"'), 'Collapse confirmation dialog should be removed');
  assert.ok(!html.includes('id="daily-lesson-toggle"'), 'Frontend daily lessons toggle should be removed');
  assert.ok(!html.includes('id="offline-save"'), 'Save offline header button should be removed');
  assert.ok(!html.includes('id="offline-dialog"'), 'Save offline dialog should be removed');
  assert.ok(html.indexOf('id="tutor-info-banner"') < html.indexOf('id="tutor-welcome"'), 'What to Do banner should sit above Ask Tutor');
  assert.ok(html.indexOf('id="tutor-welcome"') < html.indexOf('class="suggested-section"'), 'Ask Tutor should sit above Suggested questions');
  assert.ok(html.indexOf('class="suggested-section"') < html.indexOf('id="daily-lesson-panel"'), 'Suggested questions should sit above Daily lessons');
});

test('app.js, styles.css, and sw.js ship openable modal study cards and versioned cache-busting', () => {
  const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

  assert.match(appJs, /from '\.\/course-data\.js\?v=5'/);
  assert.match(appJs, /buildStudyModalCard/);
  assert.match(appJs, /dialog\.className = 'study-modal'/);
  assert.match(stylesCss, /dialog\.study-modal/);
  assert.match(stylesCss, /\.tutor-info-banner/);
  assert.match(swJs, /edu-companion-v5/);
  assert.match(swJs, /styles\.css\?v=5/);
  assert.match(swJs, /app\.js\?v=5/);
  assert.match(swJs, /course-data\.js\?v=5/);
  assert.match(swJs, /networkFirst/);
});

test('local server serves assets, updates data/daily-lessons.json, and reads/writes Tutor preference memory safely', async () => {
  const dbFile = path.join(root, 'data', 'daily-lessons.json');
  const ctxFile = path.join(root, 'data', 'tutor-context.md');
  const originalDb = fs.readFileSync(dbFile, 'utf8');
  const originalCtx = fs.readFileSync(ctxFile, 'utf8');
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

    const memGet = await fetch(base + '/api/tutor-memory');
    assert.equal(memGet.status, 200);
    const memGetJson = await memGet.json();
    assert.equal(memGetJson.ok, true);
    assert.ok(Array.isArray(memGetJson.preferences));

    const memAdd = await fetch(base + '/api/tutor-memory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preference: 'Always end answers with a 1-line summary.' })
    });
    const memAddJson = await memAdd.json();
    assert.equal(memAddJson.ok, true);
    assert.ok(memAddJson.preferences.includes('Always end answers with a 1-line summary.'));

    const updatedFile = fs.readFileSync(ctxFile, 'utf8');
    assert.ok(updatedFile.includes('# Education Companion — Live Tutor Context'), 'Surrounding context must be preserved');
    assert.ok(updatedFile.includes('Always end answers with a 1-line summary.'));

    const askRes = await fetch(base + '/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Remember that I prefer visual ASCII diagrams for every process.' })
    });
    assert.equal(askRes.status, 200);
    const askJson = await askRes.json();
    assert.ok(askJson.learnedPreference);
  } finally {
    srv.close();
    fs.writeFileSync(dbFile, originalDb);
    fs.writeFileSync(ctxFile, originalCtx);
  }
});

test('Tutor language choices default to English and accept configured language codes', async () => {
  const { tutorLanguages } = await import('./server.mjs');
  assert.equal(tutorLanguages('').defaultLanguage, 'en');
  assert.equal(tutorLanguages('Malayalam').defaultLanguage, 'ml');
  assert.equal(tutorLanguages('Spanish').defaultLanguage, 'es');
  const hindi = tutorLanguages('hi');
  assert.equal(hindi.defaultLanguage, 'hi');
  assert.equal(hindi.choices.find(({ id }) => id === 'hi').short, 'Hindi');
  assert.equal(tutorLanguages('pt-BR').defaultLanguage, 'pt-BR');
});

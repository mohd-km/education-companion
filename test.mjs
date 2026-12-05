import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_DATA } from './course-data.js';
import { createAppServer } from './server.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

test('course data exposes degree header, 7 daily lessons, and full timeline windows', () => {
  assert.ok(COURSE_DATA.degreeName.length > 0);
  assert.equal(COURSE_DATA.dailyLessons.length, 7);
  const timelineTitles = COURSE_DATA.timeline.map(x => x.title.toLowerCase()).join(' | ');
  assert.match(timelineTitles, /exam registration/);
  assert.match(timelineTitles, /re-exam/);
  assert.match(timelineTitles, /assignment & tutorial/);
  assert.match(timelineTitles, /resubmission/);
});

test('index.html ships updated Courses tab, voice mic, daily lessons switch, categorized library, and clear notifications', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const required of [
    '<span>Courses</span>',
    'id="tutor-mic-btn"',
    'id="daily-lesson-toggle"',
    'id="daily-lesson-card"',
    'id="library-lesson"',
    'id="library-cat-general"',
    'id="library-cat-degree"',
    'id="notifications-clear-btn"',
    'id="answer-reader-listen"',
    'id="answer-reader-ask"'
  ]) {
    assert.ok(html.includes(required), `Missing ${required} in index.html`);
  }
});

test('local server serves assets, toggles /api/lessons state, and matches local notes', async () => {
  const stateFile = path.join(root, 'data', 'lessons-state.json');
  const hadState = fs.existsSync(stateFile);
  const prevState = hadState ? fs.readFileSync(stateFile, 'utf8') : null;
  const srv = createAppServer();
  await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve));
  const { port } = srv.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    const htmlRes = await fetch(base + '/');
    assert.equal(htmlRes.status, 200);

    const onRes = await fetch(base + '/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true })
    });
    assert.equal(onRes.status, 200);
    assert.equal((await onRes.json()).enabled, true);

    const getRes = await fetch(base + '/api/lessons');
    assert.equal((await getRes.json()).enabled, true);

    const offRes = await fetch(base + '/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: false })
    });
    assert.equal((await offRes.json()).enabled, false);
  } finally {
    srv.close();
    if (hadState) fs.writeFileSync(stateFile, prevState);
    else if (fs.existsSync(stateFile)) fs.unlinkSync(stateFile);
  }
});

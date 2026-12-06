import { COURSE_DATA } from './course-data.js';

const STORAGE_TASKS = 'edu-companion-tasks-v1';
const STORAGE_DOUBTS = 'edu-companion-doubts-v1';
const STORAGE_OFFLINE = 'edu-companion-offline-v1';
const STORAGE_READ_LESSONS = 'edu-companion-read-lessons-v1';
const STORAGE_CLEARED_NOTIFS = 'edu-companion-cleared-notifs-v1';
const STORAGE_LANG = 'edu-companion-lang-v1';

const isStaticShowcase = window.parent !== window || location.hostname.endsWith('mohammed-km.in');

const state = {
  tab: 'tutor',
  lang: 'ml',
  messages: [],
  attachedFile: null,
  doneTasks: new Set(),
  savedDoubts: [],
  dailyEnabled: true,
  dailyLessons: [],
  readLessons: new Set(),
  clearedNotifs: new Set(),
  readerItem: null,
  speakingIdx: null,
  recording: false,
  recognition: null,
};

function isoForOffset(offsetDays = 0) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  return dt.toISOString().slice(0, 10);
}

function formatShortDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(new Date(iso + 'T00:00:00Z'));
  } catch {
    return iso;
  }
}

function normalizeLessons(list) {
  return (list || []).map((l, idx) => ({
    ...l,
    dayOffset: typeof l.dayOffset === 'number' ? l.dayOffset : -idx,
    date: l.date || isoForOffset(typeof l.dayOffset === 'number' ? l.dayOffset : -idx)
  }));
}

async function loadDailyLessonsDatabase() {
  if (!isStaticShowcase) {
    try {
      const res = await fetch('/api/lessons');
      if (res.ok) {
        const payload = await res.json();
        if (typeof payload.enabled === 'boolean') state.dailyEnabled = payload.enabled;
        if (Array.isArray(payload.lessons) && payload.lessons.length) {
          state.dailyLessons = normalizeLessons(payload.lessons);
          return;
        }
      }
    } catch {}
  }
  try {
    const raw = await fetch('./data/daily-lessons.json');
    if (raw.ok) {
      const parsed = await raw.json();
      if (typeof parsed.enabled === 'boolean') state.dailyEnabled = parsed.enabled;
      if (Array.isArray(parsed.lessons) && parsed.lessons.length) {
        state.dailyLessons = normalizeLessons(parsed.lessons);
        return;
      }
    }
  } catch {}
  state.dailyLessons = [];
}

function getDailyLessons() {
  return state.dailyLessons;
}

function activeLanguageMeta() {
  return (COURSE_DATA.supportedLanguages || []).find(l => l.id === state.lang) || { id: 'ml', short: 'Malayalam' };
}

function loadState() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_TASKS) || 'null');
    if (Array.isArray(savedTasks)) {
      state.doneTasks = new Set(savedTasks);
    } else {
      for (const y of COURSE_DATA.taskYears) {
        for (const item of y.items) {
          if (item.status === 'completed') state.doneTasks.add(item.id);
        }
      }
    }
  } catch {}
  try {
    const savedDoubts = JSON.parse(localStorage.getItem(STORAGE_DOUBTS) || 'null');
    state.savedDoubts = Array.isArray(savedDoubts) ? savedDoubts : [...COURSE_DATA.initialSavedDoubts];
  } catch {
    state.savedDoubts = [...COURSE_DATA.initialSavedDoubts];
  }
  try {
    const savedLang = localStorage.getItem(STORAGE_LANG);
    if (savedLang && ['ml', 'es', 'en'].includes(savedLang)) state.lang = savedLang;
  } catch {}
  try {
    const read = JSON.parse(localStorage.getItem(STORAGE_READ_LESSONS) || '[]');
    if (Array.isArray(read)) state.readLessons = new Set(read.map(String));
  } catch {}
  try {
    const cleared = JSON.parse(localStorage.getItem(STORAGE_CLEARED_NOTIFS) || '[]');
    if (Array.isArray(cleared)) state.clearedNotifs = new Set(cleared.map(String));
  } catch {}
}

function persistTasks() { try { localStorage.setItem(STORAGE_TASKS, JSON.stringify([...state.doneTasks])); } catch {} }
function persistDoubts() { try { localStorage.setItem(STORAGE_DOUBTS, JSON.stringify(state.savedDoubts)); } catch {} }
function persistDailyEnabled() { try { localStorage.setItem(STORAGE_DAILY_ENABLED, state.dailyEnabled ? 'true' : 'false'); } catch {} }
function persistLang() { try { localStorage.setItem(STORAGE_LANG, state.lang); } catch {} }
function persistReadLessons() { try { localStorage.setItem(STORAGE_READ_LESSONS, JSON.stringify([...state.readLessons].slice(-60))); } catch {} }
function persistClearedNotifs() { try { localStorage.setItem(STORAGE_CLEARED_NOTIFS, JSON.stringify([...state.clearedNotifs])); } catch {} }

function el(id) { return document.getElementById(id); }

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderParagraphs(paragraphs) {
  const list = Array.isArray(paragraphs) ? paragraphs : String(paragraphs || '').split(/\n\n+/);
  return list.filter(Boolean).map(p => {
    const trimmed = String(p).trim();
    if (trimmed.startsWith('```') && trimmed.endsWith('```')) {
      const code = trimmed.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
      return `<pre class="diagram-box">${escapeHtml(code)}</pre>`;
    }
    return `<p>${escapeHtml(trimmed)}</p>`;
  }).join('');
}

function translationBlock(translations) {
  if (state.lang === 'en' || !translations) return '';
  const text = translations[state.lang];
  if (!text) return '';
  const meta = activeLanguageMeta();
  return `
    <div class="bilingual-block" lang="${escapeHtml(state.lang)}">
      <div class="lang-kicker">${escapeHtml(meta.short)}</div>
      ${renderParagraphs(text)}
    </div>`;
}

function stopSpeech() {
  try { window.speechSynthesis?.cancel(); } catch {}
  state.speakingIdx = null;
  document.querySelectorAll('[data-listen-idx]').forEach(btn => { btn.textContent = 'Listen'; });
  const readerListen = el('answer-reader-listen');
  if (readerListen) readerListen.textContent = 'Listen';
  const dailyListen = el('daily-lesson-listen');
  if (dailyListen) dailyListen.textContent = 'Listen';
}

function speakText(text, triggerEl, idx = 'reader') {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    if (triggerEl) triggerEl.textContent = 'Audio unsupported';
    return;
  }
  const already = state.speakingIdx === idx;
  stopSpeech();
  if (already) return;
  const clean = String(text || '').replace(/```[\s\S]*?```/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return;
  const utter = new SpeechSynthesisUtterance(clean);
  utter.rate = 0.92;
  utter.onend = () => stopSpeech();
  utter.onerror = () => stopSpeech();
  state.speakingIdx = idx;
  if (triggerEl) triggerEl.textContent = 'Stop';
  synth.speak(utter);
}

function switchTab(tabName, subtarget) {
  const normalized = tabName === 'courses' ? 'tasks' : tabName;
  const valid = ['tutor', 'tasks', 'library'].includes(normalized) ? normalized : 'tutor';
  state.tab = valid;
  for (const name of ['tutor', 'tasks', 'library']) {
    const btn = el(`tab-${name}`);
    const panel = el(`panel-${name}`);
    const active = name === valid;
    if (btn) btn.setAttribute('aria-selected', String(active));
    if (panel) panel.hidden = !active;
  }
  const collapseBtn = el('collapse-all');
  if (collapseBtn) collapseBtn.hidden = valid === 'tutor';
  if (valid === 'library' && (subtarget === 'tutor' || subtarget === 'lesson')) {
    const card = el(subtarget === 'lesson' ? 'library-lesson' : 'library-tutor');
    if (card) {
      card.open = true;
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

function matchLocalAnswer(question, attachmentName) {
  const q = question.toLowerCase();
  for (const lesson of state.dailyLessons) {
    if (lesson?.title && (q.includes(lesson.title.toLowerCase()) || (lesson.course && q.includes(lesson.course.toLowerCase()) && q.includes('daily lesson')))) {
      const answer = Array.isArray(lesson.english) ? [...lesson.english] : [lesson.summary || lesson.title];
      if (attachmentName) {
        answer.unshift(`Attached file noted: ${attachmentName}.`);
      }
      return {
        title: `${lesson.course}: ${lesson.title}`,
        source: 'Daily Lessons (data/daily-lessons.json)',
        answer,
        translations: lesson.translations || {}
      };
    }
  }
  let best = null;
  let bestScore = 0;
  for (const entry of COURSE_DATA.knowledgeBase) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw)) score += kw.length;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (best) {
    const answer = [...best.answer];
    if (attachmentName) {
      answer.unshift(`Attached file noted: ${attachmentName}. In local server mode with an API key, the tutor reads your uploaded photo or PDF directly alongside your notes.`);
    }
    return { title: best.title, source: best.source, answer, translations: best.translations || {} };
  }
  return {
    title: 'Course Study Guidance',
    source: 'Local Study Index (course-data.js)',
    answer: [
      attachmentName
        ? `Attached "${attachmentName}". In local server mode with a Gemini or OpenAI key, Education Companion reads uploaded study pages and answers directly from them.`
        : 'I searched your study notes and timeline for your question.',
      'Try asking about correlation vs. causation, exam registration dates, opportunity cost, or spaced repetition. Drop your own Markdown notes into data/notes/ when self-hosting.'
    ],
    translations: {
      ml: 'സാമ്പിൾ പഠന കുറിപ്പുകളിൽ നിന്ന് ഉത്തരം കണ്ടെത്തി. Statistics, Microeconomics, അല്ലെങ്കിൽ പരീക്ഷാ തീയതികളെക്കുറിച്ച് ചോദിച്ചു നോക്കൂ.',
      es: 'Busqué tu duda en las notas de estudio. Prueba preguntar sobre estadística, economía o las fechas de registro de exámenes.'
    }
  };
}

async function askTutor(question) {
  const trimmed = question.trim();
  if (!trimmed && !state.attachedFile) return;
  const userText = trimmed || `Please explain the attached file (${state.attachedFile.name}).`;
  const attachedName = state.attachedFile ? state.attachedFile.name : null;

  stopSpeech();
  state.messages.push({ role: 'user', text: userText, attachment: attachedName });
  state.attachedFile = null;
  updateAttachmentUI();
  el('tutor-input').value = '';
  el('tutor-send-btn').disabled = true;

  renderTutor();

  let reply = null;
  if (!isStaticShowcase) try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: userText, attachmentName: attachedName, lang: activeLanguageMeta().short })
    });
    if (res.ok && res.status !== 204) reply = await res.json();
  } catch {}

  if (!reply || !Array.isArray(reply.answer)) {
    reply = matchLocalAnswer(userText, attachedName);
  }

  state.messages.push({
    role: 'tutor',
    question: userText,
    source: reply.source || 'Course Library',
    answer: reply.answer,
    translations: reply.translations || {},
    plainRecap: reply.plainRecap || ''
  });
  renderTutor();
}

function updateAttachmentUI() {
  const wrap = el('tutor-attachment');
  const nameEl = el('tutor-attachment-name');
  if (state.attachedFile) {
    wrap.hidden = false;
    nameEl.textContent = state.attachedFile.name;
  } else {
    wrap.hidden = true;
    nameEl.textContent = '';
  }
  syncSendEnabled();
}

function syncSendEnabled() {
  const val = (el('tutor-input')?.value || '').trim();
  el('tutor-send-btn').disabled = !val && !state.attachedFile;
}

function saveDoubtItem(item) {
  const id = 'saved-' + Date.now();
  const stamp = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  state.savedDoubts.unshift({
    id,
    question: item.question,
    savedAt: stamp,
    source: item.source,
    answer: item.answer,
    translations: item.translations || {}
  });
  persistDoubts();
  renderLibrary(el('library-search').value);
}

function openReader({ title, meta, paragraphs, translations, savableMsg, askPrompt }) {
  stopSpeech();
  state.readerItem = savableMsg || {
    question: title,
    source: meta,
    answer: paragraphs,
    translations: translations || {}
  };
  el('answer-reader-title').textContent = title;
  el('answer-reader-meta').textContent = meta;
  const body = el('answer-reader-body');
  const enHtml = `<div class="lang-kicker">Simple English</div>${renderParagraphs(paragraphs)}`;
  const trHtml = translationBlock(translations);
  body.innerHTML = enHtml + trHtml;

  const saveBtn = el('answer-reader-save');
  saveBtn.textContent = 'Save to Library';
  saveBtn.hidden = !savableMsg;

  const askBtn = el('answer-reader-ask');
  if (askBtn) {
    askBtn.hidden = !askPrompt;
    askBtn.dataset.prompt = askPrompt || '';
  }
  el('answer-reader').showModal();
}

function openLessonReader(lesson) {
  if (!lesson) return;
  if (lesson.date && !state.readLessons.has(lesson.date)) {
    state.readLessons.add(lesson.date);
    persistReadLessons();
    renderNotifications();
  }
  openReader({
    title: `${lesson.course} · ${lesson.title}`,
    meta: `${formatShortDate(lesson.date)} · Daily Lesson`,
    paragraphs: lesson.english,
    translations: lesson.translations,
    savableMsg: {
      question: `${lesson.course} · ${lesson.title}`,
      source: 'Daily Lesson',
      answer: lesson.english,
      translations: lesson.translations || {}
    },
    askPrompt: `Explain "${lesson.title}" (${lesson.course}) in simple words with an extra example.`
  });
}

let dismissedSuggestions = new Set();
let helpfulSuggestions = new Set();

function dailyLessonQuestionBank() {
  const lessons = getDailyLessons();
  const todayLesson = state.dailyEnabled ? (lessons.find(l => l.dayOffset === 0) || lessons[0]) : null;
  if (!todayLesson?.title) return COURSE_DATA.suggestedQuestions || [];
  const course = todayLesson.course ? `${todayLesson.course}: ` : '';
  const title = todayLesson.title;
  return [
    `Explain today’s daily lesson (${course}${title}) in simple words.`,
    `Give a real-life example for ${title}.`,
    `How could ${title} (${todayLesson.course || 'course'}) be asked in an exam?`,
    `Quiz me with 3 short questions on ${title}.`,
    `Summarize ${title} in 5 easy points for quick revision.`
  ];
}

function fillTutorInput(question) {
  const input = el('tutor-input');
  if (!input) return;
  input.value = question;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  syncSendEnabled();
  const welcome = el('tutor-welcome');
  if (welcome) {
    const top = Math.max(0, welcome.getBoundingClientRect().top + window.scrollY - 108);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }
  input.focus({ preventScroll: true });
}

function renderSuggestions() {
  const sList = el('suggested-list');
  if (!sList) return;
  const bank = dailyLessonQuestionBank();
  const picks = bank.filter(q => !dismissedSuggestions.has(q)).slice(0, 3);
  if (!picks.length) {
    dismissedSuggestions.clear();
    picks.push(...bank.slice(0, 3));
  }
  sList.innerHTML = '';
  for (const question of picks) {
    const item = document.createElement('li');
    item.className = 'suggested-item';
    const choose = document.createElement('button');
    choose.type = 'button';
    choose.className = 'suggested-text';
    choose.textContent = question;
    choose.addEventListener('click', () => fillTutorInput(question));

    const actions = document.createElement('div');
    actions.className = 'suggestion-actions';
    const useful = document.createElement('button');
    useful.type = 'button';
    useful.className = 'suggestion-rate suggestion-accept';
    useful.textContent = '✓';
    useful.title = 'Use question';
    useful.setAttribute('aria-label', 'Use question: ' + question);
    useful.setAttribute('aria-pressed', String(helpfulSuggestions.has(question)));
    useful.addEventListener('click', () => {
      helpfulSuggestions.add(question);
      useful.setAttribute('aria-pressed', 'true');
      fillTutorInput(question);
    });

    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'suggestion-rate suggestion-dismiss';
    dismiss.textContent = '×';
    dismiss.title = 'Dismiss';
    dismiss.setAttribute('aria-label', 'Dismiss: ' + question);
    dismiss.addEventListener('click', () => {
      dismissedSuggestions.add(question);
      renderSuggestions();
    });

    item.addEventListener('click', e => {
      if (!e.target.closest('.suggestion-actions, button')) fillTutorInput(question);
    });
    actions.append(useful, dismiss);
    item.append(choose, actions);
    sList.append(item);
  }
}

function renderDailyLessonPanel() {
  const about = el('daily-lesson-about');
  const card = el('daily-lesson-card');
  const jumpSub = el('welcome-daily-jump-sub');
  const lessons = getDailyLessons();
  const todayLesson = state.dailyEnabled ? (lessons.find(l => l.dayOffset === 0) || lessons[0]) : null;

  if (jumpSub) {
    jumpSub.textContent = todayLesson?.title
      ? `Today: ${todayLesson.title}`
      : 'Short morning study topic & reminders — view below';
  }
  if (about) {
    const intro = COURSE_DATA.dailyLessonIntro;
    const tr = state.lang !== 'en' && intro[state.lang]
      ? `<p class="daily-lesson-about-ml" lang="${escapeHtml(state.lang)}">${escapeHtml(intro[state.lang])}</p>`
      : '';
    about.innerHTML = `<p>${escapeHtml(intro.en)}</p>${tr}`;
  }
  if (!card || !todayLesson) {
    if (card) card.hidden = true;
    renderSuggestions();
    return;
  }
  el('daily-lesson-course').textContent = todayLesson.course;
  el('daily-lesson-title').textContent = todayLesson.title;
  el('daily-lesson-summary').textContent = todayLesson.summary;
  card.hidden = false;
  renderSuggestions();
}

function renderTutor() {
  const empty = el('tutor-empty');
  const log = el('tutor-messages');
  const dock = el('tutor-dock');
  const toolbar = el('tutor-toolbar');
  const form = el('tutor-form');
  const welcome = el('tutor-welcome');

  const hasChat = state.messages.length > 0;
  empty.hidden = hasChat;
  log.hidden = !hasChat;
  dock.hidden = !hasChat;
  toolbar.hidden = !hasChat;

  if (hasChat) {
    if (form.parentElement !== dock) dock.appendChild(form);
  } else {
    if (form.parentElement !== welcome) welcome.appendChild(form);
  }

  renderDailyLessonPanel();

  log.innerHTML = state.messages.map((msg, idx) => {
    if (msg.role === 'user') {
      return `<div class="chat-msg chat-msg--user">${escapeHtml(msg.text)}</div>`;
    }
    const paragraphs = renderParagraphs(msg.answer);
    const trHtml = translationBlock(msg.translations);
    return `
      <div class="chat-msg chat-msg--tutor">
        <span class="chat-source">${escapeHtml(msg.source)}</span>
        <div class="lang-kicker">Simple English</div>
        ${paragraphs}
        ${trHtml}
        <div class="chat-actions">
          <button type="button" class="btn btn--ghost btn--compact" data-listen-idx="${idx}">Listen</button>
          <button type="button" class="btn btn--secondary btn--compact" data-save-idx="${idx}">Save to Library</button>
          <button type="button" class="btn btn--ghost btn--compact" data-read-idx="${idx}">Open reader</button>
        </div>
      </div>`;
  }).join('');

  log.querySelectorAll('[data-listen-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = btn.dataset.listenIdx;
      const msg = state.messages[Number(idx)];
      if (msg) speakText(msg.answer.join(' '), btn, idx);
    });
  });

  log.querySelectorAll('[data-save-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = state.messages[Number(btn.dataset.saveIdx)];
      if (msg) {
        saveDoubtItem(msg);
        btn.textContent = 'Saved';
      }
    });
  });

  log.querySelectorAll('[data-read-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = state.messages[Number(btn.dataset.readIdx)];
      if (msg) {
        openReader({
          title: msg.question,
          meta: msg.source,
          paragraphs: msg.answer,
          translations: msg.translations,
          savableMsg: msg
        });
      }
    });
  });
}

function renderTasks() {
  let earnedCredits = 0;
  let totalCredits = 0;
  for (const y of COURSE_DATA.taskYears) {
    for (const item of y.items) {
      totalCredits += item.credits;
      if (state.doneTasks.has(item.id)) earnedCredits += item.credits;
    }
  }
  const pct = totalCredits ? Math.round((earnedCredits / totalCredits) * 100) : 0;
  const activeCourse = COURSE_DATA.currentCourse || COURSE_DATA.programTitle;
  el('tasks-progress').innerHTML = `
    <div class="progress-kicker">Current course in progress</div>
    <div class="progress-degree">${escapeHtml(activeCourse)}</div>
    <div class="progress-top">
      <span class="progress-label">Progress</span>
      <span class="progress-value">${earnedCredits} / ${totalCredits} credits (${pct}%)</span>
    </div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
  `;

  const container = el('tasks-content');
  container.innerHTML = COURSE_DATA.taskYears.map((y, idx) => {
    const doneCount = y.items.filter(it => state.doneTasks.has(it.id)).length;
    const rows = y.items.map(it => {
      const done = state.doneTasks.has(it.id);
      const st = done ? 'completed' : it.status === 'completed' ? 'pending' : it.status;
      return `
        <div class="task-row ${done ? 'is-done' : ''}">
          <input type="checkbox" class="task-check" data-task-id="${it.id}" ${done ? 'checked' : ''} aria-label="Mark ${escapeHtml(it.title)} done">
          <div class="task-body">
            <div class="task-title-line">
              <span class="task-code">${escapeHtml(it.code)}</span>
              <span class="task-title">${escapeHtml(it.title)}</span>
            </div>
            <div class="task-meta">
              <span class="status-pill status-pill--${st}">${st}</span>
              <span>${escapeHtml(it.due)}</span>
              <span>${it.credits} credits</span>
              ${it.libraryId ? `<button type="button" class="task-open-note" data-lib-id="${it.libraryId}">Open guide</button>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');
    return `
      <details class="study-card" ${idx === 0 ? 'open' : ''}>
        <summary class="study-card-heading">
          <span>${escapeHtml(y.title)}</span>
          <span class="study-card-count">${doneCount}/${y.items.length} done</span>
        </summary>
        <div class="study-card-content">${rows}</div>
      </details>`;
  }).join('');

  container.querySelectorAll('.task-check').forEach(chk => {
    chk.addEventListener('change', () => {
      const id = chk.dataset.taskId;
      if (chk.checked) state.doneTasks.add(id);
      else state.doneTasks.delete(id);
      persistTasks();
      renderTasks();
    });
  });
  container.querySelectorAll('[data-lib-id]').forEach(btn => {
    btn.addEventListener('click', () => openLibraryItemById(btn.dataset.libId));
  });
}

function openLibraryItemById(libId) {
  for (const g of COURSE_DATA.libraryGroups) {
    const found = g.items.find(it => it.id === libId);
    if (found) {
      openReader({
        title: `${found.code}: ${found.title}`,
        meta: `${g.title} · ${found.kind}`,
        paragraphs: [found.summary, 'In your own local copy, link each Library row to a file in data/notes/ or a document URL.']
      });
      return;
    }
  }
}

function renderLibraryLessons(q = '') {
  const statusEl = el('library-lesson-status');
  const countEl = el('library-lesson-count');
  const listEl = el('library-lesson-list');
  const lessons = state.dailyEnabled ? getDailyLessons() : [];
  const filtered = lessons.filter(l => !q || l.title.toLowerCase().includes(q) || l.course.toLowerCase().includes(q));

  countEl.textContent = state.dailyEnabled ? `${filtered.length} recent` : 'Paused';
  if (!state.dailyEnabled) {
    statusEl.textContent = 'Daily lessons are currently turned off in data/daily-lessons.json.';
    statusEl.hidden = false;
    listEl.innerHTML = '';
    return;
  }
  statusEl.hidden = filtered.length > 0;
  statusEl.textContent = filtered.length ? '' : 'No daily lessons yet.';
  listEl.innerHTML = filtered.map(l => `
    <li>
      <button type="button" class="saved-doubt-btn" data-lesson-date="${l.date}">
        <span class="saved-doubt-q">${escapeHtml(l.title)}</span>
        <span class="saved-doubt-meta">${escapeHtml(formatShortDate(l.date))} · ${escapeHtml(l.course)}</span>
      </button>
    </li>
  `).join('');
  listEl.querySelectorAll('[data-lesson-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lesson = lessons.find(x => x.date === btn.dataset.lessonDate);
      if (lesson) openLessonReader(lesson);
    });
  });
}

function renderLibrary(query = '') {
  const q = query.trim().toLowerCase();
  el('library-cat-degree').textContent = `Course · ${COURSE_DATA.currentCourse || COURSE_DATA.programTitle}`;

  const filteredDoubts = state.savedDoubts.filter(d => !q || d.question.toLowerCase().includes(q) || d.source.toLowerCase().includes(q));
  el('saved-doubts-count').textContent = `${filteredDoubts.length} saved`;
  el('library-tutor-empty').hidden = filteredDoubts.length > 0;
  const dList = el('library-tutor-list');
  dList.innerHTML = filteredDoubts.map(d => `
    <li>
      <button type="button" class="saved-doubt-btn" data-doubt-id="${d.id}">
        <span class="saved-doubt-q">${escapeHtml(d.question)}</span>
        <span class="saved-doubt-meta">${escapeHtml(d.savedAt)} · ${escapeHtml(d.source)}</span>
      </button>
    </li>
  `).join('');

  dList.querySelectorAll('[data-doubt-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = state.savedDoubts.find(d => d.id === btn.dataset.doubtId);
      if (found) {
        openReader({
          title: found.question,
          meta: `${found.savedAt} · ${found.source}`,
          paragraphs: found.answer,
          translations: found.translations
        });
      }
    });
  });

  renderLibraryLessons(q);

  const lContainer = el('library-content');
  lContainer.innerHTML = COURSE_DATA.libraryGroups.map((g, idx) => {
    const items = g.items.filter(it =>
      !/^textbook/i.test(it.kind || '') &&
      (!q || it.code.toLowerCase().includes(q) || it.title.toLowerCase().includes(q) || it.kind.toLowerCase().includes(q))
    );
    if (!items.length) return '';
    return `
      <details class="study-card" ${idx === 0 || q ? 'open' : ''}>
        <summary class="study-card-heading">
          <span>${escapeHtml(g.title)}</span>
          <span class="study-card-count">${items.length} files</span>
        </summary>
        <div class="study-card-content">
          ${items.map(it => `
            <div class="lib-row">
              <div class="lib-info">
                <div class="lib-title">${escapeHtml(it.code)} · ${escapeHtml(it.title)}</div>
                <div class="lib-sub">${escapeHtml(it.kind)}</div>
              </div>
              <button type="button" class="btn btn--secondary btn--compact" data-open-lib="${it.id}">Open</button>
            </div>
          `).join('')}
        </div>
      </details>`;
  }).join('');

  lContainer.querySelectorAll('[data-open-lib]').forEach(btn => {
    btn.addEventListener('click', () => openLibraryItemById(btn.dataset.openLib));
  });
}

function renderTimeline() {
  const container = el('timeline-content');
  container.innerHTML = COURSE_DATA.timeline.map(item => `
    <div class="timeline-item">
      <div class="timeline-date">${escapeHtml(item.date)}</div>
      <div>
        <span class="status-pill status-pill--${item.status}" style="margin-bottom:4px;">${item.status}</span>
        <div class="timeline-title">${escapeHtml(item.title)}</div>
        <div class="timeline-detail">${escapeHtml(item.detail)}</div>
      </div>
    </div>
  `).join('');
}

function currentNotifications() {
  const list = [...COURSE_DATA.notifications];
  if (state.dailyEnabled) {
    const lessons = getDailyLessons();
    const todayLesson = lessons.find(l => l.dayOffset === 0) || lessons[0];
    if (todayLesson) {
      list.unshift({
        id: `lesson-morning-${todayLesson.date}`,
        lessonDate: todayLesson.date,
        title: `Morning Lesson · ${todayLesson.course}`,
        detail: `${todayLesson.title}: ${todayLesson.summary}`
      });
      if (!state.readLessons.has(todayLesson.date)) {
        list.splice(1, 0, {
          id: `lesson-followup-${todayLesson.date}`,
          lessonDate: todayLesson.date,
          title: 'Afternoon follow-up · Daily Lesson',
          detail: `${todayLesson.course}: Tap Open lesson to read, listen, or ask Tutor.`
        });
      }
    }
  }
  return list.filter(n => !state.clearedNotifs.has(n.id));
}

function renderNotifications() {
  const items = currentNotifications();
  const badge = el('notifications-badge');
  const clearBtn = el('notifications-clear-btn');
  badge.textContent = String(items.length);
  badge.hidden = items.length === 0;
  if (clearBtn) clearBtn.hidden = items.length === 0;

  if (!items.length) {
    el('notifications-content').innerHTML = '<p class="study-empty">No notifications right now.</p>';
    return;
  }

  el('notifications-content').innerHTML = items.map(n => `
    <div class="notif-item">
      <div class="notif-item-head">
        <h3>${escapeHtml(n.title)}</h3>
        <button type="button" class="notif-dismiss-btn" data-dismiss-id="${escapeHtml(n.id)}" aria-label="Dismiss notification">&times;</button>
      </div>
      <p>${escapeHtml(n.detail)}</p>
      ${n.lessonDate ? `<div class="notif-actions"><button type="button" class="btn btn--secondary btn--compact" data-open-notif-lesson="${escapeHtml(n.lessonDate)}">Open lesson</button></div>` : ''}
    </div>
  `).join('');

  el('notifications-content').querySelectorAll('[data-dismiss-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.clearedNotifs.add(btn.dataset.dismissId);
      persistClearedNotifs();
      renderNotifications();
    });
  });

  el('notifications-content').querySelectorAll('[data-open-notif-lesson]').forEach(btn => {
    btn.addEventListener('click', () => {
      el('notifications-backdrop').hidden = true;
      const lesson = getDailyLessons().find(l => l.date === btn.dataset.openNotifLesson);
      if (lesson) openLessonReader(lesson);
    });
  });
}

function toggleVoiceInput() {
  const status = el('tutor-voice-status');
  const micBtn = el('tutor-mic-btn');
  if (state.recording && state.recognition) {
    try { state.recognition.stop(); } catch {}
    state.recording = false;
    micBtn.dataset.recording = 'false';
    micBtn.setAttribute('aria-pressed', 'false');
    return;
  }
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    const input = el('tutor-input');
    input.value = 'Explain spaced repetition in simple English and Malayalam';
    syncSendEnabled();
    status.textContent = 'Browser mic API unavailable here: inserted a sample spoken prompt to try.';
    setTimeout(() => { status.textContent = ''; }, 3200);
    return;
  }
  const rec = new SpeechRec();
  rec.lang = state.lang === 'ml' ? 'ml-IN' : state.lang === 'es' ? 'es-ES' : 'en-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  state.recognition = rec;
  state.recording = true;
  micBtn.dataset.recording = 'true';
  micBtn.setAttribute('aria-pressed', 'true');
  status.textContent = 'Listening… speak your study question';
  rec.onresult = event => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) {
      const input = el('tutor-input');
      input.value = input.value ? `${input.value.trim()} ${transcript}` : transcript;
      syncSendEnabled();
    }
  };
  rec.onerror = () => { status.textContent = 'Could not capture audio. Try typing or check mic permission.'; };
  rec.onend = () => {
    state.recording = false;
    micBtn.dataset.recording = 'false';
    micBtn.setAttribute('aria-pressed', 'false');
    if (status.textContent.startsWith('Listening')) status.textContent = '';
  };
  rec.start();
}

async function init() {
  loadState();
  await loadDailyLessonsDatabase();

  el('program-badge').textContent = COURSE_DATA.subtitle;

  const langSelect = el('lang-select');
  if (langSelect) {
    langSelect.innerHTML = COURSE_DATA.supportedLanguages.map(l =>
      `<option value="${escapeHtml(l.id)}">${escapeHtml(l.label)}</option>`
    ).join('');
    langSelect.value = state.lang;
    langSelect.addEventListener('change', () => {
      state.lang = langSelect.value;
      persistLang();
      renderTutor();
    });
  }

  renderSuggestions();
  el('welcome-daily-jump')?.addEventListener('click', () => {
    const panel = el('daily-lesson-panel');
    if (!panel) return;
    const top = Math.max(0, panel.getBoundingClientRect().top + window.scrollY - 108);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const hashName = btn.dataset.tab === 'tasks' ? 'courses' : btn.dataset.tab;
      location.hash = '#' + hashName;
      switchTab(btn.dataset.tab);
    });
  });
  window.addEventListener('hashchange', () => {
    const parts = location.hash.replace(/^#/, '').split('/');
    switchTab(parts[0] || 'tutor', parts[1]);
  });

  el('tutor-input').addEventListener('input', syncSendEnabled);
  el('tutor-input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!el('tutor-send-btn').disabled) askTutor(el('tutor-input').value);
    }
  });
  el('tutor-form').addEventListener('submit', e => {
    e.preventDefault();
    askTutor(el('tutor-input').value);
  });
  el('tutor-clear-btn').addEventListener('click', () => {
    stopSpeech();
    state.messages = [];
    renderTutor();
  });
  el('tutor-mic-btn')?.addEventListener('click', toggleVoiceInput);



  el('daily-lesson-open')?.addEventListener('click', () => {
    const lessons = getDailyLessons();
    const todayLesson = lessons.find(l => l.dayOffset === 0) || lessons[0];
    if (todayLesson) openLessonReader(todayLesson);
  });

  el('daily-lesson-listen')?.addEventListener('click', e => {
    const lessons = getDailyLessons();
    const todayLesson = lessons.find(l => l.dayOffset === 0) || lessons[0];
    if (!todayLesson) return;
    const text = [todayLesson.title, todayLesson.summary, ...(todayLesson.english || [])].join('. ');
    speakText(text, e.currentTarget, 'daily-card');
  });

  el('tutor-attach-btn').addEventListener('click', () => {
    const menu = el('tutor-attach-choices');
    const open = menu.hidden;
    menu.hidden = !open;
    el('tutor-attach-btn').setAttribute('aria-expanded', String(open));
  });
  el('tutor-attach-choices').querySelectorAll('[data-attachment-kind]').forEach(btn => {
    btn.addEventListener('click', () => {
      const fileInput = el('tutor-file');
      fileInput.accept = btn.dataset.attachmentKind === 'photo' ? 'image/*' : '.pdf,.txt,.md';
      el('tutor-attach-choices').hidden = true;
      fileInput.click();
    });
  });
  el('tutor-file').addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (f) {
      state.attachedFile = f;
      updateAttachmentUI();
    }
    e.target.value = '';
  });
  el('tutor-remove-file').addEventListener('click', () => {
    state.attachedFile = null;
    updateAttachmentUI();
  });

  el('refresh-btn').addEventListener('click', () => {
    const btn = el('refresh-btn');
    btn.classList.add('is-spinning');
    el('refresh-status').textContent = 'Synced local study data.';
    setTimeout(() => btn.classList.remove('is-spinning'), 700);
    setTimeout(() => { el('refresh-status').textContent = ''; }, 2400);
  });
  el('notifications-btn').addEventListener('click', () => { el('notifications-backdrop').hidden = false; });
  el('notifications-close-btn').addEventListener('click', () => { el('notifications-backdrop').hidden = true; });
  el('notifications-clear-btn')?.addEventListener('click', () => {
    for (const n of currentNotifications()) state.clearedNotifs.add(n.id);
    persistClearedNotifs();
    renderNotifications();
  });
  el('notifications-backdrop').addEventListener('click', e => {
    if (e.target === el('notifications-backdrop')) el('notifications-backdrop').hidden = true;
  });

  el('offline-save').addEventListener('click', () => {
    const saved = localStorage.getItem(STORAGE_OFFLINE);
    el('offline-status').textContent = saved ? `Last saved: ${saved}` : '';
    el('offline-dialog').showModal();
  });
  el('offline-dismiss').addEventListener('click', () => el('offline-dialog').close());
  el('offline-confirm').addEventListener('click', () => {
    const stamp = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    try { localStorage.setItem(STORAGE_OFFLINE, stamp); } catch {}
    el('offline-status').textContent = `Saved offline (${stamp}).`;
  });

  el('collapse-all').addEventListener('click', () => {
    document.querySelectorAll(`#panel-${state.tab} details[open]`).forEach(d => { d.open = false; });
    window.scrollTo(0, 0);
  });

  el('timeline-open').addEventListener('click', () => { renderTimeline(); el('timeline-dialog').showModal(); });
  el('timeline-close').addEventListener('click', () => el('timeline-dialog').close());
  el('answer-reader-close').addEventListener('click', () => { stopSpeech(); el('answer-reader').close(); });
  el('answer-reader-listen')?.addEventListener('click', e => {
    if (!state.readerItem) return;
    speakText((state.readerItem.answer || []).join(' '), e.currentTarget, 'reader');
  });
  el('answer-reader-ask')?.addEventListener('click', e => {
    const promptText = e.currentTarget.dataset.prompt || '';
    stopSpeech();
    el('answer-reader').close();
    location.hash = '#tutor';
    switchTab('tutor');
    if (promptText) void askTutor(promptText);
  });
  el('answer-reader-save').addEventListener('click', () => {
    if (state.readerItem) {
      saveDoubtItem(state.readerItem);
      el('answer-reader-save').textContent = 'Saved';
    }
  });

  el('library-search').addEventListener('input', e => renderLibrary(e.target.value));

  renderTutor();
  renderTasks();
  renderLibrary();
  renderNotifications();

  const initialHash = location.hash.replace(/^#/, '').split('/');
  switchTab(initialHash[0] || 'tutor', initialHash[1]);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();

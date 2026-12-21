import { COURSE_DATA, filterActivePriorityItems } from './course-data.js?v=5';

const STORAGE_TASKS = 'edu-companion-tasks-v1';
const STORAGE_DOUBTS = 'edu-companion-doubts-v1';
const STORAGE_READ_LESSONS = 'edu-companion-read-lessons-v1';
const STORAGE_COMPLETED_LESSONS = 'edu-companion-completed-lessons-v1';
const STORAGE_SAVED_LESSONS = 'edu-companion-saved-lessons-v1';
const STORAGE_DELETED_LESSONS = 'edu-companion-deleted-lessons-v1';
const STORAGE_LESSON_CHATS = 'edu-companion-lesson-chats-v1';
const STORAGE_CLEARED_NOTIFS = 'edu-companion-cleared-notifs-v1';
const STORAGE_LANG = 'edu-companion-lang-v1';
const STORAGE_DISMISSED_PRIORITIES = 'edu-companion-dismissed-priorities-v1';
const STORAGE_PRIORITY_BASE = 'edu-companion-priority-base-v1';
const STORAGE_TUTOR_PREFS = 'edu-companion-tutor-prefs-v1';

const isStaticShowcase = new URLSearchParams(location.search).get('demo') === '1';
let languages = { choices: COURSE_DATA.supportedLanguages, defaultLanguage: 'en' };

const state = {
  tab: 'tutor',
  lang: 'en',
  messages: [],
  attachedFile: null,
  doneTasks: new Set(),
  savedDoubts: [],
  dailyEnabled: true,
  dailyLessons: [],
  readLessons: new Set(),
  completedLessons: new Set(),
  savedLessons: new Set(),
  deletedLessons: new Set(),
  lessonChats: {},
  clearedNotifs: new Set(),
  dismissedPriorities: new Set(),
  priorityBaseCreatedMs: Date.now(),
  activePrimaryPriorityId: null,
  tutorInfoExpanded: false,
  tutorPreferences: [],
  readerItem: null,
  readerKind: null,
  readerLessonKey: null,
  readerLessonContext: null,
  pendingDelete: null,
  speakingIdx: null,
  recording: false,
  recordingTarget: 'main',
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
    const raw = await fetch('./data/daily-lessons.json?v=5');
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

async function loadTutorPreferences() {
  if (!isStaticShowcase) {
    try {
      const res = await fetch('/api/tutor-memory');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.preferences)) {
          state.tutorPreferences = data.preferences;
          persistTutorPrefs();
          return;
        }
      }
    } catch {}
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_TUTOR_PREFS) || 'null');
    if (Array.isArray(saved) && saved.length) {
      state.tutorPreferences = saved;
      return;
    }
  } catch {}
  state.tutorPreferences = [...(COURSE_DATA.defaultTutorPreferences || [])];
}

function getDailyLessons() {
  return state.dailyLessons;
}

function activeLanguageMeta() {
  return languages.choices.find(l => l.id === state.lang) || { id: 'en', short: 'English' };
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
    if (languages.choices.some(({ id }) => id === savedLang)) state.lang = savedLang;
  } catch {}
  try {
    const read = JSON.parse(localStorage.getItem(STORAGE_READ_LESSONS) || '[]');
    if (Array.isArray(read)) state.readLessons = new Set(read.map(String));
  } catch {}
  try {
    const completed = JSON.parse(localStorage.getItem(STORAGE_COMPLETED_LESSONS) || '[]');
    if (Array.isArray(completed)) state.completedLessons = new Set(completed.map(String));
  } catch {}
  try {
    const savedL = JSON.parse(localStorage.getItem(STORAGE_SAVED_LESSONS) || '[]');
    if (Array.isArray(savedL)) state.savedLessons = new Set(savedL.map(String));
  } catch {}
  try {
    const deletedL = JSON.parse(localStorage.getItem(STORAGE_DELETED_LESSONS) || '[]');
    if (Array.isArray(deletedL)) state.deletedLessons = new Set(deletedL.map(String));
  } catch {}
  try {
    const chats = JSON.parse(localStorage.getItem(STORAGE_LESSON_CHATS) || '{}');
    if (chats && typeof chats === 'object' && !Array.isArray(chats)) state.lessonChats = chats;
  } catch {}
  try {
    const cleared = JSON.parse(localStorage.getItem(STORAGE_CLEARED_NOTIFS) || '[]');
    if (Array.isArray(cleared)) state.clearedNotifs = new Set(cleared.map(String));
  } catch {}
  try {
    const dismissed = JSON.parse(localStorage.getItem(STORAGE_DISMISSED_PRIORITIES) || '[]');
    if (Array.isArray(dismissed)) state.dismissedPriorities = new Set(dismissed.map(String));
  } catch {}
  try {
    const baseRaw = Number(localStorage.getItem(STORAGE_PRIORITY_BASE));
    if (Number.isFinite(baseRaw) && baseRaw > 0) {
      state.priorityBaseCreatedMs = baseRaw;
    } else {
      state.priorityBaseCreatedMs = Date.now();
      localStorage.setItem(STORAGE_PRIORITY_BASE, String(state.priorityBaseCreatedMs));
    }
  } catch {}
}

function persistTasks() { try { localStorage.setItem(STORAGE_TASKS, JSON.stringify([...state.doneTasks])); } catch {} }
function persistDoubts() { try { localStorage.setItem(STORAGE_DOUBTS, JSON.stringify(state.savedDoubts)); } catch {} }
function persistLang() { try { localStorage.setItem(STORAGE_LANG, state.lang); } catch {} }
function persistReadLessons() { try { localStorage.setItem(STORAGE_READ_LESSONS, JSON.stringify([...state.readLessons].slice(-60))); } catch {} }
function persistCompletedLessons() { try { localStorage.setItem(STORAGE_COMPLETED_LESSONS, JSON.stringify([...state.completedLessons].slice(-100))); } catch {} }
function persistSavedLessons() { try { localStorage.setItem(STORAGE_SAVED_LESSONS, JSON.stringify([...state.savedLessons].slice(-100))); } catch {} }
function persistDeletedLessons() { try { localStorage.setItem(STORAGE_DELETED_LESSONS, JSON.stringify([...state.deletedLessons].slice(-100))); } catch {} }
function persistLessonChats() { try { localStorage.setItem(STORAGE_LESSON_CHATS, JSON.stringify(state.lessonChats)); } catch {} }
function persistClearedNotifs() { try { localStorage.setItem(STORAGE_CLEARED_NOTIFS, JSON.stringify([...state.clearedNotifs])); } catch {} }
function persistDismissedPriorities() { try { localStorage.setItem(STORAGE_DISMISSED_PRIORITIES, JSON.stringify([...state.dismissedPriorities])); } catch {} }
function persistTutorPrefs() { try { localStorage.setItem(STORAGE_TUTOR_PREFS, JSON.stringify(state.tutorPreferences.slice(0, 20))); } catch {} }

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

function switchTab(tabName, subtarget, subarg) {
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
  if (collapseBtn) collapseBtn.hidden = true;
  if (valid === 'tasks' && subtarget === 'timeline') {
    renderTimeline();
    const dlg = el('timeline-dialog');
    if (dlg && !dlg.open) dlg.showModal();
  } else if (valid === 'library' && subtarget === 'lesson') {
    openSavedLessonsModal();
  } else if (valid === 'library' && subtarget === 'tutor') {
    openSavedDoubtsModal();
  } else if (valid === 'library' && subtarget === 'item' && subarg) {
    openLibraryItemById(subarg);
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

const CLIENT_PREF_PATTERNS = [
  /\b(?:remember|note)\s+that\s+i\s+(?:prefer|like|want|need)\s+([^.!?\n]{5,140})/i,
  /\bi\s+prefer\s+([^.!?\n]{5,140})/i,
  /\balways\s+(?:explain|answer|use|give|write|include|keep)\s+([^.!?\n]{4,140})/i,
  /\bplease\s+(?:explain|answer|keep)\s+(?:in|with|using)\s+([^.!?\n]{4,120})/i
];

function extractClientPreference(text) {
  const s = String(text || '').trim();
  for (const re of CLIENT_PREF_PATTERNS) {
    const m = s.match(re);
    if (m && m[0].trim().length >= 10) return m[0].trim().slice(0, 200);
  }
  return null;
}

function recordTutorPreferenceLocal(pref) {
  if (!pref) return;
  const key = pref.toLowerCase();
  if (!state.tutorPreferences.some(p => p.toLowerCase() === key)) {
    state.tutorPreferences = [...state.tutorPreferences, pref].slice(-20);
    persistTutorPrefs();
  }
  renderTutorMemoryBar();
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
      body: JSON.stringify({ question: userText, attachmentName: attachedName, lang: state.lang })
    });
    if (res.ok && res.status !== 204) reply = await res.json();
  } catch {}

  const detectedPref = reply?.learnedPreference || extractClientPreference(userText);
  if (detectedPref) {
    recordTutorPreferenceLocal(detectedPref);
  }

  if (!reply || !Array.isArray(reply.answer)) {
    reply = matchLocalAnswer(userText, attachedName);
    if (detectedPref) {
      reply.answer = [...reply.answer, `Saved to Tutor memory: "${detectedPref}".`];
    }
  } else if (reply.learnedPreference && !reply.answer.some(line => line.includes(reply.learnedPreference))) {
    reply.answer = [...reply.answer, `Saved to Tutor memory: "${reply.learnedPreference}".`];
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

function isDoubtAlreadySaved(item) {
  if (!item?.question) return false;
  return state.savedDoubts.some(d => d.question === item.question && d.source === item.source);
}

function saveDoubtItem(item) {
  if (!item) return;
  if (isDoubtAlreadySaved(item)) return;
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

function syncReaderSaveButton() {
  const saveBtn = el('answer-reader-save');
  if (!saveBtn) return;
  const saved = state.readerKind === 'lesson'
    ? Boolean(state.readerLessonKey && state.savedLessons.has(state.readerLessonKey))
    : isDoubtAlreadySaved(state.readerItem);
  saveBtn.classList.toggle('is-saved', saved);
  saveBtn.textContent = saved ? 'Saved to Library' : 'Save to Library';
}

function syncReaderCompleteButton() {
  const btn = el('answer-reader-complete');
  if (!btn) return;
  if (state.readerKind !== 'lesson' || !state.readerLessonKey) {
    btn.hidden = true;
    return;
  }
  const done = state.completedLessons.has(state.readerLessonKey);
  btn.hidden = false;
  btn.classList.toggle('is-complete', done);
  btn.setAttribute('aria-pressed', String(done));
  const label = btn.querySelector('.btn-label');
  if (label) label.textContent = done ? 'Completed' : 'Mark complete';
}

function closeReaderTutorSheet() {
  const sheet = el('reader-tutor-sheet');
  if (sheet) sheet.hidden = true;
}

function renderReaderTutorMessages() {
  const key = state.readerLessonKey;
  const log = el('reader-tutor-messages');
  const clearBtn = el('reader-tutor-clear');
  if (!log) return;
  const history = (key && state.lessonChats[key]) || [];
  log.hidden = history.length === 0;
  if (clearBtn) clearBtn.hidden = history.length === 0;
  log.innerHTML = history.map(msg => {
    if (msg.role === 'user') {
      return `<div class="chat-msg chat-msg--user">${escapeHtml(msg.text)}</div>`;
    }
    const paragraphs = renderParagraphs(msg.answer);
    const trHtml = translationBlock(msg.translations);
    return `
      <div class="chat-msg chat-msg--tutor">
        <span class="chat-source">${escapeHtml(msg.source || 'Lesson Tutor')}</span>
        <div class="lang-kicker">Simple English</div>
        ${paragraphs}
        ${trHtml}
      </div>`;
  }).join('');
  log.scrollTop = log.scrollHeight;
}

function openReaderTutorSheet() {
  const sheet = el('reader-tutor-sheet');
  if (!sheet) return;
  const label = el('reader-tutor-lesson-label');
  if (label) label.textContent = state.readerLessonContext?.title || state.readerItem?.question || '';
  renderReaderTutorMessages();
  sheet.hidden = false;
  el('reader-tutor-input')?.focus();
}

async function askReaderTutor(question) {
  const trimmed = question.trim();
  const key = state.readerLessonKey || 'general-reader';
  if (!trimmed) return;
  const input = el('reader-tutor-input');
  const sendBtn = el('reader-tutor-send-btn');
  if (input) input.value = '';
  if (sendBtn) sendBtn.disabled = true;

  if (!Array.isArray(state.lessonChats[key])) state.lessonChats[key] = [];
  state.lessonChats[key].push({ role: 'user', text: trimmed });
  persistLessonChats();
  renderReaderTutorMessages();

  const ctxTitle = state.readerLessonContext?.title || state.readerItem?.question || '';
  const contextualPrompt = ctxTitle ? `Lesson context (${ctxTitle}): ${trimmed}` : trimmed;

  let reply = null;
  if (!isStaticShowcase) try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: contextualPrompt, lang: state.lang })
    });
    if (res.ok && res.status !== 204) reply = await res.json();
  } catch {}

  if (!reply || !Array.isArray(reply.answer)) {
    reply = matchLocalAnswer(contextualPrompt, null);
  }

  state.lessonChats[key].push({
    role: 'tutor',
    source: reply.source || 'Lesson Tutor',
    answer: reply.answer,
    translations: reply.translations || {}
  });
  persistLessonChats();
  renderReaderTutorMessages();
}

function openReader({ title, meta, paragraphs, translations, savableMsg, askPrompt, kind = 'guide', lessonKey = null, lessonContext = null }) {
  stopSpeech();
  closeReaderTutorSheet();
  state.readerKind = kind;
  state.readerLessonKey = lessonKey;
  state.readerLessonContext = lessonContext;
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
  saveBtn.hidden = !savableMsg && kind !== 'lesson';
  syncReaderSaveButton();
  syncReaderCompleteButton();

  const askBtn = el('answer-reader-ask');
  if (askBtn) {
    askBtn.hidden = !askPrompt && kind !== 'lesson';
    askBtn.dataset.prompt = askPrompt || '';
  }
  el('answer-reader').showModal();
}

function openLessonReader(lesson) {
  if (!lesson) return;
  const key = lesson.id || lesson.date || lesson.title;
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
    kind: 'lesson',
    lessonKey: key,
    lessonContext: lesson,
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

function renderTutorMemoryBar() {
  const bar = el('tutor-memory-bar');
  if (!bar) return;
  const count = state.tutorPreferences.length;
  if (!count) {
    bar.hidden = true;
    return;
  }
  const latest = state.tutorPreferences[count - 1];
  bar.innerHTML = `<strong>Tutor memory (${count}):</strong> ${escapeHtml(latest)}`;
  bar.hidden = false;
}

function syncTutorInfoToggle(extraCount) {
  const toggle = el('tutor-info-toggle');
  const more = el('tutor-info-more');
  const label = el('tutor-info-toggle-label');
  const banner = el('tutor-info-banner');
  if (!toggle || !more) return;
  if (!extraCount) {
    state.tutorInfoExpanded = false;
    toggle.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    more.hidden = true;
    banner?.classList.remove('is-expanded');
    return;
  }
  toggle.hidden = false;
  toggle.setAttribute('aria-expanded', String(state.tutorInfoExpanded));
  more.hidden = !state.tutorInfoExpanded;
  banner?.classList.toggle('is-expanded', state.tutorInfoExpanded);
  if (label) label.textContent = state.tutorInfoExpanded ? 'SHOW LESS' : 'VIEW ALL';
}

function renderTutorPriorityBanner(nowMs = Date.now()) {
  const wrap = el('tutor-priority-wrap');
  const row = el('tutor-priority-banner');
  const more = el('tutor-info-more');
  if (!wrap || !row) return;

  const active = filterActivePriorityItems(
    COURSE_DATA.priorityItems || [],
    nowMs,
    state.dismissedPriorities,
    state.priorityBaseCreatedMs
  );
  const [primary, ...extras] = active;

  if (!primary) {
    state.activePrimaryPriorityId = null;
    wrap.hidden = true;
  } else {
    state.activePrimaryPriorityId = primary.id;
    row.dataset.tone = primary.tone || 'soon';
    row.setAttribute('href', primary.href || '#courses');
    row.setAttribute('aria-label', `${primary.kicker}: ${primary.title}. ${primary.meta}. ${primary.cta}`);
    const kickerEl = el('tutor-priority-kicker');
    const titleEl = el('tutor-priority-title');
    const metaEl = el('tutor-priority-meta');
    const ctaEl = el('tutor-priority-cta-label');
    if (kickerEl) kickerEl.textContent = primary.kicker;
    if (titleEl) titleEl.textContent = primary.title;
    if (metaEl) metaEl.textContent = primary.meta;
    if (ctaEl) ctaEl.textContent = primary.cta;
    wrap.hidden = false;
  }

  if (more) {
    more.innerHTML = extras.map(item => `
      <a class="tutor-info-row tutor-info-row--priority tutor-info-row--extra" data-tone="${escapeHtml(item.tone || 'info')}" href="${escapeHtml(item.href || '#courses')}">
        <span class="tutor-info-copy">
          <span class="tutor-info-eyebrow">
            <span class="tutor-info-dot" aria-hidden="true"></span>
            <span class="tutor-priority-kicker">${escapeHtml(item.kicker)}</span>
          </span>
          <span class="tutor-priority-title">${escapeHtml(item.title)}</span>
          <span class="tutor-priority-meta">${escapeHtml(item.meta)}</span>
        </span>
        <span class="tutor-info-cta tutor-info-cta--priority" aria-hidden="true">${escapeHtml(item.cta)}</span>
      </a>
    `).join('');
  }
  syncTutorInfoToggle(extras.length);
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
    const memoryBar = el('tutor-memory-bar');
    if (form.parentElement !== welcome) {
      if (memoryBar && memoryBar.parentElement === welcome) {
        welcome.insertBefore(form, memoryBar);
      } else {
        welcome.appendChild(form);
      }
    }
  }

  renderTutorPriorityBanner();
  renderTutorMemoryBar();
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
          savableMsg: msg,
          kind: 'tutor'
        });
      }
    });
  });
}

function syncStudyModalLock() {
  const anyOpen = Boolean(document.querySelector('dialog.study-modal[open]'));
  document.documentElement.classList.toggle('study-modal-open', anyOpen);
}

function buildStudyModalCard({ key, title, countText, bodyHtml, onMount }) {
  const card = document.createElement('div');
  card.className = 'study-card study-card--modal';
  card.dataset.section = key;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'study-card-heading study-modal-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.innerHTML = `
    <span class="study-card-title">${escapeHtml(title)}</span>
    <span class="study-card-end">
      <span class="study-card-count">${escapeHtml(countText)}</span>
      <span class="study-chevron" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </span>
    </span>`;

  const dialog = document.createElement('dialog');
  dialog.className = 'study-modal';
  dialog.dataset.section = key;
  dialog.innerHTML = `
    <div class="study-modal-panel">
      <div class="study-modal-head">
        <h2 class="study-modal-title">${escapeHtml(title)}</h2>
        <button type="button" class="study-modal-close" aria-label="Close ${escapeHtml(title)}">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="study-card-content study-modal-body">${bodyHtml}</div>
    </div>`;

  const closeBtn = dialog.querySelector('.study-modal-close');
  const body = dialog.querySelector('.study-modal-body');

  const openModal = () => {
    if (!dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
      syncStudyModalLock();
      body.scrollTop = 0;
      closeBtn?.focus({ preventScroll: true });
    }
  };
  const closeModal = () => {
    if (dialog.open) dialog.close();
  };

  trigger.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  dialog.addEventListener('click', e => {
    if (e.target === dialog) closeModal();
  });
  dialog.addEventListener('close', () => {
    syncStudyModalLock();
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
  });

  if (typeof onMount === 'function') onMount({ card, trigger, dialog, body, closeModal });
  card.append(trigger, dialog);
  return card;
}

function renderTasksProgress() {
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
}

function renderTasks() {
  renderTasksProgress();
  const container = el('tasks-content');
  const cards = COURSE_DATA.taskYears.map(y => {
    const doneCount = y.items.filter(it => state.doneTasks.has(it.id)).length;
    const rowsHtml = y.items.map(it => {
      const done = state.doneTasks.has(it.id);
      const st = done ? 'completed' : it.status === 'completed' ? 'pending' : it.status;
      return `
        <div class="task-row ${done ? 'is-done' : ''}" data-row-id="${it.id}">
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

    return buildStudyModalCard({
      key: y.id,
      title: y.title,
      countText: `${doneCount}/${y.items.length} done`,
      bodyHtml: rowsHtml,
      onMount: ({ trigger, body, closeModal }) => {
        body.querySelectorAll('.task-check').forEach(chk => {
          chk.addEventListener('change', () => {
            const id = chk.dataset.taskId;
            if (chk.checked) state.doneTasks.add(id);
            else state.doneTasks.delete(id);
            persistTasks();
            renderTasksProgress();
            const row = chk.closest('.task-row');
            const itemMeta = y.items.find(x => x.id === id);
            const nextStatus = chk.checked ? 'completed' : (itemMeta?.status === 'completed' ? 'pending' : (itemMeta?.status || 'pending'));
            if (row) {
              row.classList.toggle('is-done', chk.checked);
              const pill = row.querySelector('.status-pill');
              if (pill) {
                pill.className = `status-pill status-pill--${nextStatus}`;
                pill.textContent = nextStatus;
              }
            }
            const updatedDone = y.items.filter(it => state.doneTasks.has(it.id)).length;
            const countEl = trigger.querySelector('.study-card-count');
            if (countEl) countEl.textContent = `${updatedDone}/${y.items.length} done`;
          });
        });
        body.querySelectorAll('[data-lib-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            closeModal();
            openLibraryItemById(btn.dataset.libId);
          });
        });
      }
    });
  });
  container.replaceChildren(...cards);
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

function openDeleteConfirmation({ kind, id, title }) {
  state.pendingDelete = { kind, id };
  const titleEl = el('delete-saved-title');
  const descEl = el('delete-saved-description');
  if (titleEl) titleEl.textContent = kind === 'lesson' ? 'Delete saved lesson?' : 'Delete saved doubt?';
  if (descEl) {
    descEl.textContent = kind === 'lesson'
      ? `Remove "${title}" from Saved Lessons? Its in-lesson Tutor chat history will also be cleared.`
      : `Remove "${title}" from Saved Doubts?`;
  }
  el('delete-saved-dialog')?.showModal();
}

function openSavedLessonsModal() {
  renderLibraryLessons(el('library-search')?.value || '');
  const dlg = el('saved-lessons-dialog');
  if (dlg && !dlg.open) dlg.showModal();
}

function openSavedDoubtsModal() {
  renderLibrary(el('library-search')?.value || '');
  const dlg = el('saved-doubts-dialog');
  if (dlg && !dlg.open) dlg.showModal();
}

function renderLibraryLessons(q = '') {
  const statusEl = el('library-lesson-status');
  const countEl = el('library-lesson-count');
  const metaEl = el('saved-lessons-meta');
  const listEl = el('library-lesson-list');
  const lessons = state.dailyEnabled
    ? getDailyLessons().filter(l => !state.deletedLessons.has(l.id || l.date || l.title))
    : [];
  const filtered = lessons.filter(l => !q || l.title.toLowerCase().includes(q) || l.course.toLowerCase().includes(q));

  if (countEl) countEl.textContent = state.dailyEnabled ? String(filtered.length) : 'Off';
  if (metaEl) metaEl.textContent = state.dailyEnabled ? `${filtered.length} saved` : 'Paused';
  if (!state.dailyEnabled) {
    statusEl.textContent = 'Daily lessons are currently turned off in data/daily-lessons.json.';
    statusEl.hidden = false;
    listEl.innerHTML = '';
    return;
  }
  statusEl.hidden = filtered.length > 0;
  statusEl.textContent = filtered.length ? '' : 'No saved lessons yet.';
  listEl.innerHTML = filtered.map(l => {
    const key = l.id || l.date || l.title;
    const doneTag = state.completedLessons.has(key) ? ' · Completed' : '';
    return `
      <li class="sheet-saved-row">
        <button type="button" class="saved-doubt-btn" data-lesson-key="${escapeHtml(key)}">
          <span class="saved-doubt-q">${escapeHtml(l.title)}</span>
          <span class="saved-doubt-meta">${escapeHtml(formatShortDate(l.date))} · ${escapeHtml(l.course)}${doneTag}</span>
        </button>
        <button type="button" class="sheet-saved-delete" data-delete-lesson="${escapeHtml(key)}" aria-label="Delete ${escapeHtml(l.title)}">Delete</button>
      </li>`;
  }).join('');
  listEl.querySelectorAll('[data-lesson-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lesson = lessons.find(x => (x.id || x.date || x.title) === btn.dataset.lessonKey);
      if (lesson) {
        el('saved-lessons-dialog')?.close();
        openLessonReader(lesson);
      }
    });
  });
  listEl.querySelectorAll('[data-delete-lesson]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lesson = lessons.find(x => (x.id || x.date || x.title) === btn.dataset.deleteLesson);
      if (lesson) {
        openDeleteConfirmation({ kind: 'lesson', id: btn.dataset.deleteLesson, title: lesson.title });
      }
    });
  });
}

function renderLibrary(query = '') {
  const q = query.trim().toLowerCase();
  el('library-cat-degree').textContent = `Course · ${COURSE_DATA.currentCourse || COURSE_DATA.programTitle}`;

  const filteredDoubts = state.savedDoubts.filter(d => !q || d.question.toLowerCase().includes(q) || d.source.toLowerCase().includes(q));
  el('saved-doubts-count').textContent = String(filteredDoubts.length);
  const doubtsMeta = el('saved-doubts-meta');
  if (doubtsMeta) doubtsMeta.textContent = `${filteredDoubts.length} saved`;
  el('library-tutor-empty').hidden = filteredDoubts.length > 0;
  const dList = el('library-tutor-list');
  dList.innerHTML = filteredDoubts.map(d => `
    <li class="sheet-saved-row">
      <button type="button" class="saved-doubt-btn" data-doubt-id="${escapeHtml(d.id)}">
        <span class="saved-doubt-q">${escapeHtml(d.question)}</span>
        <span class="saved-doubt-meta">${escapeHtml(d.savedAt)} · ${escapeHtml(d.source)}</span>
      </button>
      <button type="button" class="sheet-saved-delete" data-delete-doubt="${escapeHtml(d.id)}" aria-label="Delete ${escapeHtml(d.question)}">Delete</button>
    </li>
  `).join('');

  dList.querySelectorAll('[data-doubt-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = state.savedDoubts.find(d => d.id === btn.dataset.doubtId);
      if (found) {
        el('saved-doubts-dialog')?.close();
        openReader({
          title: found.question,
          meta: `${found.savedAt} · ${found.source}`,
          paragraphs: found.answer,
          translations: found.translations,
          savableMsg: found,
          kind: 'saved-doubt'
        });
      }
    });
  });

  dList.querySelectorAll('[data-delete-doubt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = state.savedDoubts.find(d => d.id === btn.dataset.deleteDoubt);
      if (found) {
        openDeleteConfirmation({ kind: 'doubt', id: found.id, title: found.question });
      }
    });
  });

  renderLibraryLessons(q);

  const lContainer = el('library-content');
  const libCards = [];
  for (const g of COURSE_DATA.libraryGroups) {
    const items = g.items.filter(it =>
      !/^textbook/i.test(it.kind || '') &&
      (!q || it.code.toLowerCase().includes(q) || it.title.toLowerCase().includes(q) || it.kind.toLowerCase().includes(q))
    );
    if (!items.length) continue;
    const bodyHtml = items.map(it => `
      <div class="lib-row">
        <div class="lib-info">
          <div class="lib-title">${escapeHtml(it.code)} · ${escapeHtml(it.title)}</div>
          <div class="lib-sub">${escapeHtml(it.kind)}</div>
        </div>
        <button type="button" class="btn btn--secondary btn--compact" data-open-lib="${it.id}">Open</button>
      </div>
    `).join('');
    libCards.push(buildStudyModalCard({
      key: g.id,
      title: g.title,
      countText: `${items.length} files`,
      bodyHtml,
      onMount: ({ body, closeModal }) => {
        body.querySelectorAll('[data-open-lib]').forEach(btn => {
          btn.addEventListener('click', () => {
            closeModal();
            openLibraryItemById(btn.dataset.openLib);
          });
        });
      }
    }));
  }
  lContainer.replaceChildren(...libCards);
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

function toggleVoiceInput(target = 'main') {
  const isReader = target === 'reader';
  const status = el(isReader ? 'reader-tutor-status' : 'tutor-voice-status');
  const micBtn = el(isReader ? 'reader-tutor-mic-btn' : 'tutor-mic-btn');
  const input = el(isReader ? 'reader-tutor-input' : 'tutor-input');
  const syncFn = isReader
    ? () => { el('reader-tutor-send-btn').disabled = !(input?.value || '').trim(); }
    : syncSendEnabled;

  if (state.recording && state.recognition) {
    try { state.recognition.stop(); } catch {}
    state.recording = false;
    if (micBtn) {
      micBtn.dataset.recording = 'false';
      micBtn.setAttribute('aria-pressed', 'false');
    }
    return;
  }
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    if (input) input.value = isReader ? 'Explain this lesson with a simple everyday example' : 'Explain spaced repetition in simple English';
    syncFn();
    if (status) {
      status.textContent = 'Browser mic API unavailable here: inserted a sample spoken prompt to try.';
      setTimeout(() => { status.textContent = ''; }, 3200);
    }
    return;
  }
  const rec = new SpeechRec();
  rec.lang = state.lang;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  state.recognition = rec;
  state.recording = true;
  state.recordingTarget = target;
  if (micBtn) {
    micBtn.dataset.recording = 'true';
    micBtn.setAttribute('aria-pressed', 'true');
  }
  if (status) status.textContent = 'Listening… speak your study question';
  rec.onresult = event => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript && input) {
      input.value = input.value ? `${input.value.trim()} ${transcript}` : transcript;
      syncFn();
    }
  };
  rec.onerror = () => { if (status) status.textContent = 'Could not capture audio. Try typing or check mic permission.'; };
  rec.onend = () => {
    state.recording = false;
    if (micBtn) {
      micBtn.dataset.recording = 'false';
      micBtn.setAttribute('aria-pressed', 'false');
    }
    if (status && status.textContent.startsWith('Listening')) status.textContent = '';
  };
  rec.start();
}

async function init() {
  if (!isStaticShowcase) {
    try {
      const response = await fetch('/api/tutor-languages');
      if (response.ok) languages = await response.json();
    } catch { /* Use bundled language options when the local server is unavailable. */ }
  }
  state.lang = languages.defaultLanguage;
  loadState();
  await Promise.all([loadDailyLessonsDatabase(), loadTutorPreferences()]);

  el('program-badge').textContent = COURSE_DATA.subtitle;

  const langSelect = el('lang-select');
  if (langSelect) {
    langSelect.innerHTML = languages.choices.map(l =>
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
  el('tutor-info-toggle')?.addEventListener('click', () => {
    state.tutorInfoExpanded = !state.tutorInfoExpanded;
    const more = el('tutor-info-more');
    syncTutorInfoToggle(more ? more.childElementCount : 0);
  });
  el('tutor-priority-dismiss')?.addEventListener('click', () => {
    if (state.activePrimaryPriorityId) {
      state.dismissedPriorities.add(state.activePrimaryPriorityId);
      persistDismissedPriorities();
      renderTutorPriorityBanner();
    }
  });
  setInterval(() => {
    if (!document.hidden) renderTutorPriorityBanner();
  }, 60000);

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
    switchTab(parts[0] || 'tutor', parts[1], parts[2]);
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
  el('tutor-mic-btn')?.addEventListener('click', () => toggleVoiceInput('main'));
  el('reader-tutor-mic-btn')?.addEventListener('click', () => toggleVoiceInput('reader'));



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

  el('library-lessons-card')?.addEventListener('click', openSavedLessonsModal);
  el('saved-lessons-close')?.addEventListener('click', () => el('saved-lessons-dialog')?.close());
  el('library-doubts-card')?.addEventListener('click', openSavedDoubtsModal);
  el('saved-doubts-close')?.addEventListener('click', () => el('saved-doubts-dialog')?.close());

  el('delete-saved-cancel')?.addEventListener('click', () => {
    state.pendingDelete = null;
    el('delete-saved-dialog')?.close();
  });
  el('delete-saved-confirm')?.addEventListener('click', () => {
    const pending = state.pendingDelete;
    state.pendingDelete = null;
    el('delete-saved-dialog')?.close();
    if (!pending) return;
    if (pending.kind === 'lesson') {
      state.deletedLessons.add(pending.id);
      state.savedLessons.delete(pending.id);
      delete state.lessonChats[pending.id];
      persistDeletedLessons();
      persistSavedLessons();
      persistLessonChats();
      renderLibrary(el('library-search').value);
    } else if (pending.kind === 'doubt') {
      state.savedDoubts = state.savedDoubts.filter(d => d.id !== pending.id);
      persistDoubts();
      renderLibrary(el('library-search').value);
    }
  });

  el('collapse-all').addEventListener('click', () => {
    document.querySelectorAll('dialog.study-modal[open]').forEach(d => d.close());
    window.scrollTo(0, 0);
  });

  el('timeline-open').addEventListener('click', () => { renderTimeline(); el('timeline-dialog').showModal(); });
  el('timeline-close').addEventListener('click', () => el('timeline-dialog').close());
  el('answer-reader-close').addEventListener('click', () => {
    stopSpeech();
    closeReaderTutorSheet();
    const shouldPromptTutorSave = state.readerKind === 'tutor' && state.readerItem && !isDoubtAlreadySaved(state.readerItem);
    el('answer-reader').close();
    if (shouldPromptTutorSave) el('tutor-save-prompt-dialog')?.showModal();
  });
  el('answer-reader-complete')?.addEventListener('click', () => {
    const key = state.readerLessonKey;
    if (!key) return;
    const wasDone = state.completedLessons.has(key);
    if (wasDone) {
      state.completedLessons.delete(key);
    } else {
      state.completedLessons.add(key);
    }
    persistCompletedLessons();
    syncReaderCompleteButton();
    renderLibraryLessons(el('library-search').value);
    if (!wasDone && !state.savedLessons.has(key)) {
      el('lesson-complete-dialog')?.showModal();
    }
  });
  el('lesson-complete-dismiss')?.addEventListener('click', () => el('lesson-complete-dialog')?.close());
  el('lesson-complete-save')?.addEventListener('click', () => {
    if (state.readerLessonKey) {
      state.savedLessons.add(state.readerLessonKey);
      state.deletedLessons.delete(state.readerLessonKey);
      persistSavedLessons();
      persistDeletedLessons();
      syncReaderSaveButton();
      renderLibraryLessons(el('library-search').value);
    }
    el('lesson-complete-dialog')?.close();
  });
  el('tutor-save-prompt-no')?.addEventListener('click', () => el('tutor-save-prompt-dialog')?.close());
  el('tutor-save-prompt-yes')?.addEventListener('click', () => {
    if (state.readerItem) saveDoubtItem(state.readerItem);
    el('tutor-save-prompt-dialog')?.close();
  });
  el('answer-reader-listen')?.addEventListener('click', e => {
    if (!state.readerItem) return;
    speakText((state.readerItem.answer || []).join(' '), e.currentTarget, 'reader');
  });
  el('answer-reader-ask')?.addEventListener('click', () => {
    stopSpeech();
    openReaderTutorSheet();
  });
  el('reader-tutor-close')?.addEventListener('click', closeReaderTutorSheet);
  el('reader-tutor-clear')?.addEventListener('click', () => {
    if (state.readerLessonKey && state.lessonChats[state.readerLessonKey]) {
      delete state.lessonChats[state.readerLessonKey];
      persistLessonChats();
      renderReaderTutorMessages();
    }
  });
  el('reader-tutor-input')?.addEventListener('input', e => {
    el('reader-tutor-send-btn').disabled = !e.target.value.trim();
  });
  el('reader-tutor-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!el('reader-tutor-send-btn').disabled) void askReaderTutor(el('reader-tutor-input').value);
    }
  });
  el('reader-tutor-form')?.addEventListener('submit', e => {
    e.preventDefault();
    void askReaderTutor(el('reader-tutor-input').value);
  });
  el('answer-reader-save').addEventListener('click', () => {
    if (state.readerKind === 'lesson' && state.readerLessonKey) {
      state.savedLessons.add(state.readerLessonKey);
      state.deletedLessons.delete(state.readerLessonKey);
      persistSavedLessons();
      persistDeletedLessons();
      syncReaderSaveButton();
      renderLibraryLessons(el('library-search').value);
      return;
    }
    if (state.readerItem) {
      saveDoubtItem(state.readerItem);
      syncReaderSaveButton();
    }
  });

  el('library-search').addEventListener('input', e => renderLibrary(e.target.value));

  renderTutor();
  renderTasks();
  renderLibrary();
  renderNotifications();

  const initialHash = location.hash.replace(/^#/, '').split('/');
  switchTab(initialHash[0] || 'tutor', initialHash[1], initialHash[2]);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js?v=5').catch(() => {});
  }
}

init();

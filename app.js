import { COURSE_DATA } from './course-data.js';

const STORAGE_TASKS = 'edu-companion-tasks-v1';
const STORAGE_DOUBTS = 'edu-companion-doubts-v1';
const STORAGE_OFFLINE = 'edu-companion-offline-v1';

const state = {
  tab: 'tutor',
  messages: [],
  attachedFile: null,
  doneTasks: new Set(),
  savedDoubts: [],
  readerItem: null,
};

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
}

function persistTasks() {
  try { localStorage.setItem(STORAGE_TASKS, JSON.stringify([...state.doneTasks])); } catch {}
}

function persistDoubts() {
  try { localStorage.setItem(STORAGE_DOUBTS, JSON.stringify(state.savedDoubts)); } catch {}
}

function el(id) { return document.getElementById(id); }

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function switchTab(tabName, subtarget) {
  const valid = ['tutor', 'tasks', 'library'].includes(tabName) ? tabName : 'tutor';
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
  if (valid === 'library' && subtarget === 'tutor') {
    const card = el('library-tutor');
    if (card) {
      card.open = true;
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

function matchLocalAnswer(question, attachmentName) {
  const q = question.toLowerCase();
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
    return { title: best.title, source: best.source, answer, plainRecap: best.plainRecap };
  }
  return {
    title: 'Course Study Guidance',
    source: 'Local Study Index (course-data.js)',
    answer: [
      attachmentName
        ? `Attached "${attachmentName}". In local server mode with a Gemini or OpenAI key, Education Companion reads uploaded study pages and answers directly from them.`
        : 'I searched the sample degree notes and timeline for your question.',
      'Try asking about correlation vs. causation, your Statistics assignment deadline, opportunity cost, spaced repetition, or upcoming exam dates. When you self-host this repo, drop your own Markdown notes into data/notes/ to ground every answer in your real syllabus.'
    ],
    plainRecap: 'In demo mode, try any suggested question or ask about Statistics, Microeconomics, Cognitive Psychology, or upcoming exam dates.'
  };
}

async function askTutor(question) {
  const trimmed = question.trim();
  if (!trimmed && !state.attachedFile) return;
  const userText = trimmed || `Please explain the attached file (${state.attachedFile.name}).`;
  const attachedName = state.attachedFile ? state.attachedFile.name : null;

  state.messages.push({ role: 'user', text: userText, attachment: attachedName });
  state.attachedFile = null;
  updateAttachmentUI();
  el('tutor-input').value = '';
  el('tutor-send-btn').disabled = true;

  renderTutor();

  let reply = null;
  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: userText, attachmentName: attachedName })
    });
    if (res.ok) reply = await res.json();
  } catch {}

  if (!reply || !Array.isArray(reply.answer)) {
    reply = matchLocalAnswer(userText, attachedName);
  }

  state.messages.push({
    role: 'tutor',
    question: userText,
    source: reply.source || 'Course Library',
    answer: reply.answer,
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

function saveDoubtItem(msg) {
  const exists = state.savedDoubts.some(d => d.question.toLowerCase() === msg.question.toLowerCase());
  if (!exists) {
    const now = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });
    state.savedDoubts.unshift({
      id: 'doubt-' + Date.now(),
      question: msg.question,
      savedAt: now,
      source: msg.source,
      answer: msg.answer,
      plainRecap: msg.plainRecap
    });
    persistDoubts();
    renderLibrary();
  }
}

function openReader({ title, meta, paragraphs, plainRecap, savableMsg }) {
  state.readerItem = savableMsg || null;
  el('answer-reader-question').textContent = title;
  el('answer-reader-meta').textContent = meta || '';
  const body = el('answer-reader-body');
  const html = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('') +
    (plainRecap ? `<div class="chat-recap"><strong>Plain recap</strong>${escapeHtml(plainRecap)}</div>` : '');
  body.innerHTML = html;
  const saveBtn = el('answer-reader-save');
  saveBtn.hidden = !savableMsg;
  saveBtn.textContent = 'Save to Library';
  el('answer-reader').showModal();
}

function renderTutor() {
  const hasMsgs = state.messages.length > 0;
  const form = el('tutor-form');
  const welcome = el('tutor-welcome');
  const dock = el('tutor-dock');

  el('tutor-empty').hidden = hasMsgs;
  el('tutor-toolbar').hidden = !hasMsgs;
  el('tutor-messages').hidden = !hasMsgs;
  dock.hidden = !hasMsgs;

  if (hasMsgs) {
    if (form.parentElement !== dock) dock.appendChild(form);
  } else {
    if (form.parentElement !== welcome) welcome.appendChild(form);
  }

  const showRecap = el('simple-recap-toggle')?.checked;
  const log = el('tutor-messages');
  log.innerHTML = state.messages.map((m, idx) => {
    if (m.role === 'user') {
      return `<div class="chat-msg chat-msg--user">${escapeHtml(m.text)}</div>`;
    }
    const recap = showRecap && m.plainRecap
      ? `<div class="chat-recap"><strong>Plain recap</strong>${escapeHtml(m.plainRecap)}</div>`
      : '';
    return `
      <div class="chat-msg chat-msg--tutor">
        <span class="chat-source">${escapeHtml(m.source)}</span>
        ${m.answer.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
        ${recap}
        <div class="chat-actions">
          <button type="button" class="btn btn--secondary btn--compact" data-save-idx="${idx}">Save to Library</button>
          <button type="button" class="btn btn--ghost btn--compact" data-read-idx="${idx}">Open reader</button>
        </div>
      </div>`;
  }).join('');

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
          plainRecap: msg.plainRecap,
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
  el('tasks-progress').innerHTML = `
    <div class="progress-top">
      <span class="progress-label">Degree credit progress</span>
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
        paragraphs: [found.summary, 'In your own self-hosted copy, link each Library row to a local file in data/notes/ or a cloud document URL.']
      });
      return;
    }
  }
}

function renderLibrary(query = '') {
  const q = query.trim().toLowerCase();
  el('library-updated').textContent = COURSE_DATA.updatedLabel;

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
      const d = state.savedDoubts.find(x => x.id === btn.dataset.doubtId);
      if (d) {
        openReader({ title: d.question, meta: `${d.savedAt} · ${d.source}`, paragraphs: d.answer, plainRecap: d.plainRecap });
      }
    });
  });

  const libContainer = el('library-content');
  libContainer.innerHTML = COURSE_DATA.libraryGroups.map((g, idx) => {
    const items = g.items.filter(it => !q || `${it.code} ${it.title} ${it.kind} ${it.summary}`.toLowerCase().includes(q));
    if (q && items.length === 0) return '';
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
  }).join('') || '<p class="study-empty">No matching study files.</p>';

  libContainer.querySelectorAll('[data-open-lib]').forEach(btn => {
    btn.addEventListener('click', () => openLibraryItemById(btn.dataset.openLib));
  });
}

function renderTimeline() {
  el('timeline-content').innerHTML = COURSE_DATA.timeline.map(item => `
    <div class="timeline-item">
      <div class="timeline-date">${escapeHtml(item.date)}</div>
      <div>
        <div class="timeline-title">${escapeHtml(item.title)}</div>
        <div class="timeline-detail">${escapeHtml(item.detail)}</div>
      </div>
    </div>
  `).join('');
}

function renderNotifications() {
  const badge = el('notifications-badge');
  badge.textContent = String(COURSE_DATA.notifications.length);
  badge.hidden = COURSE_DATA.notifications.length === 0;
  el('notifications-content').innerHTML = COURSE_DATA.notifications.map(n => `
    <div class="notif-item">
      <h3>${escapeHtml(n.title)}</h3>
      <p>${escapeHtml(n.detail)}</p>
    </div>
  `).join('');
}

function init() {
  loadState();
  el('program-badge').textContent = `${COURSE_DATA.programTitle} · ${COURSE_DATA.subtitle}`;

  // Suggested questions
  const sList = el('suggested-list');
  sList.innerHTML = COURSE_DATA.suggestedQuestions.map(q => `
    <li><button type="button" class="suggested-btn">${escapeHtml(q)}</button></li>
  `).join('');
  sList.querySelectorAll('.suggested-btn').forEach(btn => {
    btn.addEventListener('click', () => askTutor(btn.textContent));
  });

  // Tab switching & hash routing
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      location.hash = '#' + btn.dataset.tab;
      switchTab(btn.dataset.tab);
    });
  });
  window.addEventListener('hashchange', () => {
    const parts = location.hash.replace(/^#/, '').split('/');
    switchTab(parts[0] || 'tutor', parts[1]);
  });

  // Composer events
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
    state.messages = [];
    renderTutor();
  });
  el('simple-recap-toggle').addEventListener('change', renderTutor);

  // Attachment menu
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

  // Header utilities
  el('refresh-btn').addEventListener('click', () => {
    const btn = el('refresh-btn');
    btn.classList.add('is-spinning');
    el('refresh-status').textContent = 'Synced local study data.';
    setTimeout(() => btn.classList.remove('is-spinning'), 700);
    setTimeout(() => { el('refresh-status').textContent = ''; }, 2400);
  });
  el('notifications-btn').addEventListener('click', () => { el('notifications-backdrop').hidden = false; });
  el('notifications-close-btn').addEventListener('click', () => { el('notifications-backdrop').hidden = true; });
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

  el('collapse-all').addEventListener('click', () => el('collapse-dialog').showModal());
  el('collapse-dialog').addEventListener('close', () => {
    if (el('collapse-dialog').returnValue === 'confirm') {
      document.querySelectorAll(`#panel-${state.tab} details[open]`).forEach(d => { d.open = false; });
    }
  });

  el('timeline-open').addEventListener('click', () => { renderTimeline(); el('timeline-dialog').showModal(); });
  el('timeline-close').addEventListener('click', () => el('timeline-dialog').close());
  el('answer-reader-close').addEventListener('click', () => el('answer-reader').close());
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

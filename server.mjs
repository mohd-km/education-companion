import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_DATA } from './course-data.js';
import {
  readTutorContext,
  writeLearnedPreferences,
  appendLearnedPreference,
  removeLearnedPreference,
  extractPreferenceFromMessage
} from './tutor-memory.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(root, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const port = Number(process.env.PORT || 4174);
const lessonsDbPath = path.join(root, 'data', 'daily-lessons.json');
const tutorContextPath = path.join(root, 'data', 'tutor-context.md');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function readLessonsDb() {
  try {
    const raw = JSON.parse(fs.readFileSync(lessonsDbPath, 'utf8'));
    return {
      enabled: raw?.enabled === true,
      description: raw?.description || '',
      lessons: Array.isArray(raw?.lessons) ? raw.lessons : []
    };
  } catch {
    return { enabled: false, description: '', lessons: [] };
  }
}

function writeLessonsEnabled(enabled) {
  const db = readLessonsDb();
  const next = { ...db, enabled: Boolean(enabled) };
  fs.mkdirSync(path.dirname(lessonsDbPath), { recursive: true });
  fs.writeFileSync(lessonsDbPath, JSON.stringify(next, null, 2) + '\n');
  return next;
}

function loadLocalNotes() {
  const dir = path.join(root, 'data', 'notes');
  if (!fs.existsSync(dir)) return [];
  const entries = [];
  for (const name of fs.readdirSync(dir)) {
    if (!/\.(md|txt)$/i.test(name)) continue;
    const text = fs.readFileSync(path.join(dir, name), 'utf8');
    entries.push({ name, text });
  }
  return entries;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out',
  'what', 'when', 'where', 'which', 'who', 'why', 'how', 'with', 'from', 'that', 'this', 'have', 'does',
  'between', 'difference', 'explain', 'example', 'about', 'into', 'your', 'just', 'make', 'more', 'some'
]);

function searchNotes(query, notes) {
  const terms = query.toLowerCase().split(/\W+/).filter(t => t.length > 2 && !STOPWORDS.has(t));
  let best = null;
  let bestScore = 0;
  for (const n of notes) {
    const hay = n.text.toLowerCase();
    let score = 0;
    for (const t of terms) if (hay.includes(t)) score++;
    if (score > bestScore) { bestScore = score; best = n; }
  }
  if (!best || bestScore < 2) return null;
  const paragraphs = best.text.split(/\r?\n\r?\n/).map(p => p.trim()).filter(p => p && !p.startsWith('#')).slice(0, 3);
  return {
    source: `Local note: data/notes/${best.name}`,
    answer: paragraphs.length ? paragraphs : [best.text.slice(0, 400)],
    translations: {}
  };
}

export function tutorLanguages(setting = '') {
  const starter = COURSE_DATA.supportedLanguages;
  const text = setting.trim();
  if (!text) return { choices: starter, defaultLanguage: 'en' };
  const existing = starter.find(({ short, id }) =>
    [short.toLowerCase(), id.toLowerCase()].includes(text.toLowerCase()));
  if (existing) return { choices: starter, defaultLanguage: existing.id };
  const code = text.toLowerCase() === 'hindi' ? 'hi' : text;
  if (!/^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(code)) {
    throw new Error('SECOND_LANGUAGE must be a language code, such as hi or pt-BR');
  }
  const [id] = Intl.getCanonicalLocales(code);
  const short = new Intl.DisplayNames('en', { type: 'language' }).of(id);
  return { choices: [...starter, { id, short, label: `Simple English + ${short}` }], defaultLanguage: id };
}

async function askLLM(question, notes, language, tutorContext = '') {
  const context = notes.map(n => `### ${n.name}\n${n.text.slice(0, 2000)}`).join('\n\n').slice(0, 8000);
  const lang = language.id === 'en' ? '' : language.short;
  const langNote = lang && lang !== 'English'
    ? ` Also write a clear, warm translation section in ${lang} after an "---" divider.`
    : '';
  const learnerContext = tutorContext ? `\n\nLearner context and learned preferences:\n${tutorContext.slice(0, 4000)}` : '';
  const prompt = `You are a calm study tutor built for a learner with very basic English proficiency. Answer in very short, simple everyday English sentences using the provided notes first. Include a small ASCII concept diagram fenced with \`\`\`text only when comparing concepts or steps.${langNote}${learnerContext}\n\nCourse notes:\n${context || '(none provided)'}\n\nQuestion: ${question}`;

  const splitReply = text => {
    const [enPart, trPart] = text.split(/\n---\n/);
    const enBlocks = enPart.split(/\n\n+/).map(s => s.trim()).filter(Boolean);
    const translations = trPart && lang ? { [language.id]: trPart.trim() } : {};
    return { enBlocks, translations };
  };

  if (process.env.GEMINI_API_KEY) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) {
        const { enBlocks, translations } = splitReply(text);
        return { source: 'Gemini Tutor + Local Notes', answer: enBlocks, translations };
      }
    }
  }

  if (process.env.OPENAI_API_KEY) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }] })
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) {
        const { enBlocks, translations } = splitReply(text);
        return { source: 'OpenAI Tutor + Local Notes', answer: enBlocks, translations };
      }
    }
  }
  return null;
}

export function createAppServer() {
  const languages = tutorLanguages(process.env.SECOND_LANGUAGE);
  return http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];

    if (req.method === 'GET' && urlPath === '/api/tutor-languages') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(languages));
      return;
    }

    if (urlPath === '/api/lessons') {
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(readLessonsDb()));
        return;
      }
      if (req.method === 'POST') {
        let body = '';
        for await (const chunk of req) body += chunk;
        try {
          const parsed = JSON.parse(body || '{}');
          if (typeof parsed.enabled !== 'boolean') {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: 'enabled must be boolean' }));
            return;
          }
          const updated = writeLessonsEnabled(parsed.enabled);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: true, ...updated }));
        } catch {
          res.writeHead(400);
          res.end('Invalid request');
        }
        return;
      }
    }

    if (urlPath === '/api/tutor-memory') {
      if (req.method === 'GET') {
        const ctx = readTutorContext(tutorContextPath);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ ok: true, preferences: ctx.preferences }));
        return;
      }
      if (req.method === 'POST') {
        let body = '';
        for await (const chunk of req) body += chunk;
        try {
          const parsed = JSON.parse(body || '{}');
          let preferences;
          if (Array.isArray(parsed.preferences)) {
            preferences = writeLearnedPreferences(tutorContextPath, parsed.preferences);
          } else if (typeof parsed.remove === 'string' && parsed.remove.trim()) {
            preferences = removeLearnedPreference(tutorContextPath, parsed.remove);
          } else if (typeof parsed.preference === 'string' && parsed.preference.trim()) {
            preferences = appendLearnedPreference(tutorContextPath, parsed.preference);
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: 'Provide preference, remove, or preferences[]' }));
            return;
          }
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(JSON.stringify({ ok: true, preferences }));
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Invalid request' }));
        }
        return;
      }
    }

    if (req.method === 'POST' && urlPath === '/api/ask') {
      let body = '';
      for await (const chunk of req) body += chunk;
      try {
        const { question = '', lang = '' } = JSON.parse(body || '{}');
        const requested = typeof lang === 'string' ? lang.toLowerCase() : '';
        const language = languages.choices.find(({ id, short }) =>
          id.toLowerCase() === requested || short.toLowerCase() === requested)
          || languages.choices.find(({ id }) => id === languages.defaultLanguage);
        const learnedPreference = extractPreferenceFromMessage(question);
        if (learnedPreference) {
          appendLearnedPreference(tutorContextPath, learnedPreference);
        }
        const ctx = readTutorContext(tutorContextPath);
        const notes = loadLocalNotes();
        const llmReply = await askLLM(question, notes, language, ctx.raw);
        if (llmReply) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ...llmReply, ...(learnedPreference ? { learnedPreference } : {}) }));
          return;
        }
        const dl = readLessonsDb();
        const qLow = String(question || '').toLowerCase();
        const matchedLesson = (dl.lessons || []).find(l => l?.title && qLow.includes(l.title.toLowerCase()));
        if (matchedLesson) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            source: 'Daily Lessons (data/daily-lessons.json)',
            answer: Array.isArray(matchedLesson.english) ? matchedLesson.english : [matchedLesson.summary || matchedLesson.title],
            translations: matchedLesson.translations || {},
            ...(learnedPreference ? { learnedPreference } : {})
          }));
          return;
        }
        const localMatch = searchNotes(question, notes);
        if (localMatch) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ...localMatch, ...(learnedPreference ? { learnedPreference } : {}) }));
          return;
        }
        if (learnedPreference) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            source: 'Tutor Preference Memory (data/tutor-context.md)',
            answer: [
              `Saved your study preference: "${learnedPreference}".`,
              'Future Tutor answers will follow this preference automatically.'
            ],
            translations: {},
            learnedPreference
          }));
          return;
        }
        res.writeHead(204);
        res.end();
      } catch {
        res.writeHead(400);
        res.end('Invalid request');
      }
      return;
    }

    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const full = path.resolve(root, rel);
    if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  });
}

function realpathOrResolve(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

if (process.argv[1] && realpathOrResolve(process.argv[1]) === realpathOrResolve(fileURLToPath(import.meta.url))) {
  createAppServer().listen(port, '127.0.0.1', () => {
    console.log(`Education Companion running at http://127.0.0.1:${port}`);
  });
}

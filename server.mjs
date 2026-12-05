import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(root, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const port = Number(process.env.PORT || 4174);
const lessonsStatePath = path.join(root, 'data', 'lessons-state.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function readLessonsEnabled() {
  try {
    const raw = JSON.parse(fs.readFileSync(lessonsStatePath, 'utf8'));
    return raw?.enabled === true;
  } catch {
    return false;
  }
}

function writeLessonsEnabled(enabled) {
  fs.mkdirSync(path.dirname(lessonsStatePath), { recursive: true });
  fs.writeFileSync(lessonsStatePath, JSON.stringify({ enabled: Boolean(enabled) }, null, 2) + '\n');
  return Boolean(enabled);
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

function searchNotes(query, notes) {
  const terms = query.toLowerCase().split(/\W+/).filter(t => t.length > 2);
  let best = null;
  let bestScore = 0;
  for (const n of notes) {
    const hay = n.text.toLowerCase();
    let score = 0;
    for (const t of terms) if (hay.includes(t)) score++;
    if (score > bestScore) { bestScore = score; best = n; }
  }
  if (!best || bestScore === 0) return null;
  const paragraphs = best.text.split(/\r?\n\r?\n/).map(p => p.trim()).filter(p => p && !p.startsWith('#')).slice(0, 3);
  return {
    source: `Local note: data/notes/${best.name}`,
    answer: paragraphs.length ? paragraphs : [best.text.slice(0, 400)],
    plainRecap: `Matched from your local note file ${best.name}.`
  };
}

async function askLLM(question, notes) {
  const context = notes.map(n => `### ${n.name}\n${n.text.slice(0, 2000)}`).join('\n\n').slice(0, 8000);
  const langNote = process.env.SECOND_LANGUAGE
    ? ` Also include a short, clear recap in ${process.env.SECOND_LANGUAGE}.`
    : ' Also include a 1-sentence plain-language recap.';
  const prompt = `You are a calm, clear university study tutor. Answer using the provided course notes first. Include a small ASCII concept diagram fenced with \`\`\`text only when comparing concepts or steps.${langNote}\n\nCourse notes:\n${context || '(none provided)'}\n\nQuestion: ${question}`;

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
        const parts = text.split(/\n\n+/).map(s => s.trim()).filter(Boolean);
        return { source: 'Gemini Tutor + Local Notes', answer: parts, plainRecap: '' };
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
        const parts = text.split(/\n\n+/).map(s => s.trim()).filter(Boolean);
        return { source: 'OpenAI Tutor + Local Notes', answer: parts, plainRecap: '' };
      }
    }
  }
  return null;
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];

    if (urlPath === '/api/lessons') {
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ enabled: readLessonsEnabled() }));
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
          const enabled = writeLessonsEnabled(parsed.enabled);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: true, enabled }));
        } catch {
          res.writeHead(400);
          res.end('Invalid request');
        }
        return;
      }
    }

    if (req.method === 'POST' && urlPath === '/api/ask') {
      let body = '';
      for await (const chunk of req) body += chunk;
      try {
        const { question = '' } = JSON.parse(body || '{}');
        const notes = loadLocalNotes();
        const llmReply = await askLLM(question, notes);
        if (llmReply) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(llmReply));
          return;
        }
        const localMatch = searchNotes(question, notes);
        if (localMatch) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(localMatch));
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createAppServer().listen(port, '127.0.0.1', () => {
    console.log(`Education Companion running at http://127.0.0.1:${port}`);
  });
}

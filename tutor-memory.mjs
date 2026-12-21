import fs from 'node:fs';
import path from 'node:path';

export const PREF_START = '<!-- AUTO-LEARNED-PREFERENCES:START -->';
export const PREF_END = '<!-- AUTO-LEARNED-PREFERENCES:END -->';
const MAX_PREFERENCES = 20;

export function sanitizePreference(text) {
  return String(text || '')
    .replace(/-->/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/^[-*•]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220);
}

export function parseLearnedPreferences(markdown) {
  const src = String(markdown || '');
  const startIdx = src.indexOf(PREF_START);
  const endIdx = src.indexOf(PREF_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return [];
  const block = src.slice(startIdx + PREF_START.length, endIdx);
  return block
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => /^[-*]\s+/.test(line))
    .map(line => sanitizePreference(line))
    .filter(line => line && !/^\*No chat-learned preferences/i.test(line));
}

export function replaceLearnedPreferencesBlock(markdown, preferences) {
  const cleaned = [];
  const seen = new Set();
  for (const raw of preferences || []) {
    const item = sanitizePreference(raw);
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(item);
    if (cleaned.length >= MAX_PREFERENCES) break;
  }

  const body = cleaned.length
    ? cleaned.map(item => `- ${item}`).join('\n')
    : '- *No chat-learned preferences recorded yet.*';
  const replacement = `${PREF_START}\n${body}\n${PREF_END}`;

  const src = String(markdown || '');
  const startIdx = src.indexOf(PREF_START);
  const endIdx = src.indexOf(PREF_END);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return src.slice(0, startIdx) + replacement + src.slice(endIdx + PREF_END.length);
  }

  const sep = src.endsWith('\n') || !src ? '\n' : '\n\n';
  return `${src}${sep}## Learned Preferences & Study Profile (Auto-Updated from Tutor Chats)\n${replacement}\n`;
}

export function readTutorContext(filePath) {
  if (!fs.existsSync(filePath)) {
    return { raw: '', preferences: [] };
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  return { raw, preferences: parseLearnedPreferences(raw) };
}

export function writeLearnedPreferences(filePath, preferences) {
  const current = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
  const updated = replaceLearnedPreferencesBlock(current, preferences);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, updated, 'utf8');
  return parseLearnedPreferences(updated);
}

export function appendLearnedPreference(filePath, preference) {
  const item = sanitizePreference(preference);
  const { preferences } = readTutorContext(filePath);
  if (!item) return preferences;
  return writeLearnedPreferences(filePath, [...preferences, item]);
}

export function removeLearnedPreference(filePath, preference) {
  const target = sanitizePreference(preference).toLowerCase();
  const { preferences } = readTutorContext(filePath);
  return writeLearnedPreferences(
    filePath,
    preferences.filter(p => p.toLowerCase() !== target)
  );
}

const PREFERENCE_PATTERNS = [
  /\b(?:remember|note)\s+that\s+i\s+(?:prefer|like|want|need)\s+([^.!?\n]{5,140})/i,
  /\bi\s+prefer\s+([^.!?\n]{5,140})/i,
  /\balways\s+(?:explain|answer|use|give|write|include|keep)\s+([^.!?\n]{4,140})/i,
  /\bplease\s+(?:explain|answer|keep)\s+(?:in|with|using)\s+([^.!?\n]{4,120})/i
];

export function extractPreferenceFromMessage(message) {
  const text = String(message || '').trim();
  if (!text) return null;
  for (const re of PREFERENCE_PATTERNS) {
    const match = text.match(re);
    if (match) {
      const candidate = sanitizePreference(match[0]);
      if (candidate.length >= 10) return candidate;
    }
  }
  return null;
}

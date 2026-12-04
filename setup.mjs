import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(resolve => rl.question(q, ans => resolve(ans.trim())));

console.log('\nEducation Companion setup\n');
const port = (await ask('Local port [4174]: ')) || '4174';
const secondLang = await ask('Optional second language for study recaps (blank for English only): ');
const geminiKey = await ask('Optional GEMINI_API_KEY (leave blank for offline/local search only): ');
const openaiKey = geminiKey ? '' : await ask('Optional OPENAI_API_KEY (leave blank for offline/local search only): ');

const lines = [
  `PORT=${port}`,
  `GEMINI_API_KEY=${geminiKey}`,
  `OPENAI_API_KEY=${openaiKey}`,
  `SECOND_LANGUAGE=${secondLang}`,
  ''
];
fs.writeFileSync(path.join(root, '.env'), lines.join('\n'));
fs.mkdirSync(path.join(root, 'data', 'notes'), { recursive: true });
console.log('\nSaved .env and verified data/notes/. Run `npm run demo` to start Education Companion.\n');
rl.close();

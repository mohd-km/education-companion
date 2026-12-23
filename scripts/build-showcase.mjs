import { cp, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('.showcase-output/', root);
const app = new URL('app/', output);

await cp(new URL('showcase/', root), output, { recursive: true });
await mkdir(app, { recursive: true });

const appAssets = [
  'index.html',
  'app.js',
  'course-data.js',
  'styles.css',
  'icon.svg',
  'icon-lesson.svg',
  'manifest.webmanifest',
  'sw.js',
  'data',
];

for (const asset of appAssets) {
  await cp(new URL(asset, root), new URL(asset, app), { recursive: true });
}

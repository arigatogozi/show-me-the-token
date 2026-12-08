// 백업용: CDN 대신 Three.js를 HTML 안에 넣은 이용자 폴더에 world.inline.html을 만든다.
// 사용법: node scripts/inline-world.mjs ~/ai-space-creators/<world-id>
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';

const dir = resolve(process.argv[2]);
const html = readFileSync(join(dir, 'world.html'), 'utf8');
const moduleTag = /<script type="module">([\s\S]*?)<\/script>/;
const source = html.match(moduleTag)[1];

const { output } = await build({
  root: resolve(import.meta.dirname, '..'),
  configFile: false,
  logLevel: 'warn',
  plugins: [{
    name: 'world-entry',
    resolveId: (id) => (id === 'world-entry' ? '\0world-entry' : null),
    load: (id) => (id === '\0world-entry' ? source : null),
  }],
  build: { write: false, modulePreload: false, rolldownOptions: { input: 'world-entry' } },
}).then((result) => [result].flat()[0]);

const code = output[0].code.replace(/<\/script/gi, '<\\/script');
writeFileSync(
  join(dir, 'world.inline.html'),
  html
    .replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '')
    .replace(moduleTag, () => `<script type="module">${code}</script>`),
);

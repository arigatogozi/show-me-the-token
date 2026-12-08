// 백업용: CDN 대신 Three.js를 HTML 안에 넣은 worlds/<id>/index.inline.html을 만든다.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';

const dir = resolve(import.meta.dirname, '..', 'worlds', process.argv[2]);
const html = readFileSync(join(dir, 'index.html'), 'utf8');
const moduleTag = /<script type="module">([\s\S]*?)<\/script>/;
const source = html.match(moduleTag)[1];

const { output } = await build({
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
  join(dir, 'index.inline.html'),
  html
    .replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '')
    .replace(moduleTag, () => `<script type="module">${code}</script>`),
);

// worlds/<id>/index.html과 그 폴더에서 실행한 Claude Code 대화 기록으로 public/worlds.json을 만든다.
// 저장소 루트의 기록은 허브 개발용이므로 읽지 않는다.
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

function readUsage(dir) {
  const logs = join(homedir(), '.claude', 'projects', dir.replace(/[^a-zA-Z0-9]/g, '-'));
  // 같은 응답이 여러 줄에 반복 기록되므로 message id별 마지막 값만 쓴다.
  const usages = new Map();
  if (existsSync(logs)) {
    for (const file of readdirSync(logs, { recursive: true })) {
      if (!file.endsWith('.jsonl')) continue;
      for (const line of readFileSync(join(logs, file), 'utf8').split('\n')) {
        if (!line.includes('"usage"')) continue;
        const { message } = JSON.parse(line);
        if (message?.usage) usages.set(message.id, message.usage);
      }
    }
  }
  const sum = (key) => [...usages.values()].reduce((n, u) => n + (u[key] ?? 0), 0);
  const tokens = {
    input: sum('input_tokens'),
    output: sum('output_tokens'),
    cacheWrite: sum('cache_creation_input_tokens'),
    cacheRead: sum('cache_read_input_tokens'),
  };
  tokens.weighted = Math.round(tokens.input + tokens.output + tokens.cacheWrite * 1.25 + tokens.cacheRead * 0.1);
  return tokens;
}

const worlds = readdirSync(join(root, 'worlds'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(root, 'worlds', entry.name, 'index.html')))
  .map(({ name: id }) => {
    const dir = join(root, 'worlds', id);
    const html = readFileSync(join(dir, 'index.html'), 'utf8');
    return { id, name: html.match(/<title>(.*?)<\/title>/)?.[1] ?? id, tokens: readUsage(dir), html };
  });

writeFileSync(join(root, 'public', 'worlds.json'), JSON.stringify(worlds, null, 2) + '\n');
console.table(Object.fromEntries(worlds.map((w) => [w.id, w.tokens])));

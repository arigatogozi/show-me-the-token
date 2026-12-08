// 이용자 폴더의 world.html을 public/worlds/<id>/로 가져오고, 그 폴더의 Claude Code 기록으로 가중 토큰과 체급을 매긴다.
// 사용법: node scripts/import-world.mjs ~/ai-space-creators/<world-id>
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';

// 체급 경계값 (가중 토큰). 시연용 세계 측정 후 조정 가능한 임시값.
const MIDDLE_MIN = 100_000;
const HEAVY_MIN = 1_000_000;

// 같은 응답이 여러 줄에 반복 기록되므로 message id별 마지막 값만 쓴다.
export function aggregateUsage(logTexts) {
  const usages = new Map();
  for (const text of logTexts) {
    for (const line of text.split('\n')) {
      if (!line.includes('"usage"')) continue;
      const { message } = JSON.parse(line);
      if (message?.usage) usages.set(message.id, message.usage);
    }
  }
  const sum = (key) => [...usages.values()].reduce((n, u) => n + (u[key] ?? 0), 0);
  return {
    input: sum('input_tokens'),
    output: sum('output_tokens'),
    cacheWrite: sum('cache_creation_input_tokens'),
    cacheRead: sum('cache_read_input_tokens'),
  };
}

export function weightedTokens({ input, output, cacheWrite, cacheRead }) {
  return Math.round(input + output + cacheWrite * 1.25 + cacheRead * 0.1);
}

export function weightClass(weighted) {
  if (weighted >= HEAVY_MIN) return 'heavy';
  if (weighted >= MIDDLE_MIN) return 'middle';
  return 'light';
}

// 서브에이전트 기록은 하위 폴더에 있으므로 재귀로 읽는다.
function readLogs(sourceDir, home) {
  const dir = join(home, '.claude', 'projects', sourceDir.replace(/[^a-zA-Z0-9]/g, '-'));
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .filter((file) => file.endsWith('.jsonl'))
    .map((file) => readFileSync(join(dir, file), 'utf8'));
}

export function importWorld(source, { root = resolve(import.meta.dirname, '..'), home = homedir() } = {}) {
  const sourceDir = resolve(source);
  const id = basename(sourceDir);
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`world-id는 영문 소문자, 숫자, -만 쓸 수 있습니다: ${id}`);

  const sourceFile = join(sourceDir, 'world.html');
  const html = readFileSync(sourceFile, 'utf8');
  const targetDir = join(root, 'public', 'worlds', id);
  mkdirSync(targetDir, { recursive: true });
  copyFileSync(sourceFile, join(targetDir, 'world.html'));

  const tokens = aggregateUsage(readLogs(sourceDir, home));
  tokens.weighted = weightedTokens(tokens);
  const name = html.match(/<title>(.*?)<\/title>/)?.[1] ?? id;
  const world = { id, name, class: weightClass(tokens.weighted), tokens };

  const listPath = join(root, 'public', 'worlds.json');
  const worlds = existsSync(listPath) ? JSON.parse(readFileSync(listPath, 'utf8')) : [];
  const index = worlds.findIndex((w) => w.id === id);
  if (index === -1) worlds.push(world);
  else worlds[index] = world;
  writeFileSync(listPath, JSON.stringify(worlds, null, 2) + '\n');
  return world;
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const source = process.argv[2];
  if (!source) {
    console.error('사용법: node scripts/import-world.mjs <이용자 세계 폴더>');
    process.exit(1);
  }
  const world = importWorld(source);
  console.log(world);
  if (world.tokens.weighted === 0) console.warn('이 폴더의 Claude Code 기록이 없어 0 토큰으로 등록했습니다.');
}

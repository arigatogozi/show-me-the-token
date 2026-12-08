import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { aggregateUsage, importWorld, weightClass, weightedTokens } from '../scripts/import-world.mjs';

const line = (id, input = 100) =>
  JSON.stringify({ message: { id, usage: { input_tokens: input, output_tokens: 200, cache_creation_input_tokens: 400, cache_read_input_tokens: 1000 } } });

test('집계: 같은 message id는 파일이 달라도 한 번만 센다', () => {
  const tokens = aggregateUsage([[line('a'), line('a'), '', '{"type":"user"}'].join('\n'), [line('a'), line('b', 1)].join('\n')]);
  assert.deepEqual(tokens, { input: 101, output: 400, cacheWrite: 800, cacheRead: 2000 });
});

test('가중치: input + output + cacheWrite × 1.25 + cacheRead × 0.1, 반올림', () => {
  assert.equal(weightedTokens({ input: 100, output: 200, cacheWrite: 400, cacheRead: 1000 }), 900);
  assert.equal(weightedTokens({ input: 0, output: 0, cacheWrite: 2, cacheRead: 1 }), 3);
});

test('체급 경계값', () => {
  assert.equal(weightClass(0), 'light');
  assert.equal(weightClass(99_999), 'light');
  assert.equal(weightClass(100_000), 'middle');
  assert.equal(weightClass(999_999), 'middle');
  assert.equal(weightClass(1_000_000), 'heavy');
});

test('가져오기: 서브에이전트 기록을 포함하고, 다시 가져오면 갱신한다', () => {
  const base = mkdtempSync(join(tmpdir(), 'import-world-'));
  const [source, root, home] = [join(base, 'my-world'), join(base, 'repo'), join(base, 'home')];
  const logs = join(home, '.claude', 'projects', source.replace(/[^a-zA-Z0-9]/g, '-'));
  mkdirSync(join(logs, 'session', 'subagents'), { recursive: true });
  mkdirSync(source);
  mkdirSync(join(root, 'public'), { recursive: true });
  writeFileSync(join(root, 'public', 'worlds.json'), '[{"id":"other"}]');
  writeFileSync(join(source, 'world.html'), '<title>내 세계</title>');
  writeFileSync(join(logs, 'session.jsonl'), line('a'));
  writeFileSync(join(logs, 'session', 'subagents', 'agent.jsonl'), line('b'));

  importWorld(source, { root, home });
  writeFileSync(join(source, 'world.html'), '<title>새 이름</title>');
  importWorld(source, { root, home });

  const worlds = JSON.parse(readFileSync(join(root, 'public', 'worlds.json'), 'utf8'));
  assert.deepEqual(worlds.map((w) => w.id), ['other', 'my-world']);
  assert.equal(worlds[1].name, '새 이름');
  assert.equal(worlds[1].tokens.weighted, 1800);
  assert.equal(worlds[1].class, 'light');
  assert.equal(readFileSync(join(root, 'public', 'worlds', 'my-world', 'world.html'), 'utf8'), '<title>새 이름</title>');
});

test('가져오기: 잘못된 world-id와 world.html 없는 폴더는 아무것도 만들지 않는다', () => {
  const base = mkdtempSync(join(tmpdir(), 'import-world-'));
  const root = join(base, 'repo');
  assert.throws(() => importWorld(join(base, 'Bad_ID'), { root, home: base }), /world-id/);
  assert.throws(() => importWorld(join(base, 'empty'), { root, home: base }), /ENOENT/);
  assert.equal(existsSync(root), false);
});

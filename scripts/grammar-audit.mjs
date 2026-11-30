// textParser が読めた行を grammar（語ごとに読む方式）だけでも読めるかを、全テストのカード文で測る。
// 結果は vault/reports/grammar-audit.md（読めない行を誘発の言い方ごとにまとめる。大きいので grep で引く）
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tmp = join(tmpdir(), `grammar-audit-${process.pid}.jsonl`);
rmSync(tmp, { force: true });
spawnSync('npx', ['vitest', 'run', 'src/core/cards', '--reporter=dot'], { stdio: 'ignore', shell: true, env: { ...process.env, GRAMMAR_AUDIT: tmp } });
if (!existsSync(tmp)) {
  console.error('記録がない（テストが動かなかった）');
  process.exit(1);
}
const uniq = new Map();
for (const s of readFileSync(tmp, 'utf8').trim().split('\n')) {
  const x = JSON.parse(s);
  uniq.set(`${x.kind}\t${x.line}`, x);
}
rmSync(tmp, { force: true });
const rows = [...uniq.values()];
const count = (st) => rows.filter((x) => x.st === st).length;
const head = (l) => (l.match(/^[^。]*?時、|^[^、。]*?[、は]/) ?? ['（その他）'])[0];
const groups = new Map();
for (const x of rows.filter((x) => x.st === 'null')) {
  const k = head(x.line);
  groups.set(k, [...(groups.get(k) ?? []), x]);
}
// 読めなくなる文を、足りない部品の目安ごとに数える（上から順に最初に当たったもの）
const REASONS = [
  ['誘発の言い方・クリーチャーの常在効果', /^\[誘発\]/],
  ['補足説明（カッコ）の中', /^[^（(]*[）)]$|[）)]。?$/],
  ['山札の上を見る・表向きにする', /山札の上から/],
  ['数を数えて使う（〜につき・同じ数）', /につき|同じ(?:数|枚数)|の数だけ|枚数(?:以下|まで)/],
  ['パワーを変える', /パワー/],
  ['コストを変える', /コストを.*(?:少なく|多く)|コストは/],
  ['前の文の結果を指す（それ・その・こうして）', /^(?:それ|その|こうして|そうしなければ|自分が負けたら|残り)/],
];
const reasonOf = (b) => (REASONS.find(([, re]) => re.test(b)) ?? ['その他'])[0];
const bads = rows.filter((x) => x.bad);
const byReason = new Map();
for (const x of bads) byReason.set(reasonOf(x.bad), [...(byReason.get(reasonOf(x.bad)) ?? []), x.bad]);
const md = [
  '# grammar だけで読めるか（npm run grammar:audit）',
  '',
  `textParser が読めた ${rows.length} 行のうち：同じ結果 ${count('same')} / 違う結果 ${count('diff')} / grammar で読めない ${count('null')}（選択肢つきの行を含む）`,
  '',
  '## 読めなくなる文（足りない部品の目安ごと、多い順）',
  ...[...byReason].sort((a, b) => b[1].length - a[1].length).flatMap(([k, xs]) => [`### ${k}（${xs.length}）`, ...xs.sort().map((b) => `- ${b}`)]),
  '',
  '## 違う結果（どちらが正しいか確かめる）',
  ...rows.filter((x) => x.st === 'diff').flatMap((x) => [`- ${x.line}`, `  - textParser: \`${JSON.stringify(x.tp)}\``, `  - grammar: \`${JSON.stringify(x.g)}\``]),
  '',
  '## grammar で読めない行（文の頭ごと、多い順）',
  ...[...groups].sort((a, b) => b[1].length - a[1].length).flatMap(([k, xs]) => [`### ${k}（${xs.length}）`, ...xs.map((x) => `- ${x.opt ? '[選択肢] ' : ''}${x.line}`)]),
];
mkdirSync('vault/reports', { recursive: true });
writeFileSync('vault/reports/grammar-audit.md', md.join('\n') + '\n');
console.log(`同じ ${count('same')} / 違う ${count('diff')} / 読めない ${count('null')}（全 ${rows.length} 行）→ vault/reports/grammar-audit.md`);

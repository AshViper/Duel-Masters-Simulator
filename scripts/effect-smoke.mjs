// 公式キャッシュの自動対応カードを、エンジンで実際に使う→攻撃→2ターン進める。
// 使い方: node scripts/effect-smoke.mjs [カードID ...]（IDなしは全部。2回目は落ちたIDだけ渡す）
// 見るのは 例外・エラー・選択が終わらない・カードの二重化。文どおりかは src/core/cards の *.test.ts で見る。
import { createServer } from 'vite';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const only = new Set(process.argv.slice(2));
const DIR = 'design/official-cache';
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
const { harness } = await server.ssrLoadModule('/src/core/testing/cardHarness.ts');
const { convertOfficialCard } = await server.ssrLoadModule('/src/core/cards/officialConvert.ts');

const cards = new Map();
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json.local'))) {
  for (const d of Object.values(JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')).cards)) {
    if (d.faces.length && (!only.size || only.has(d.id))) cards.set(d.id, d);
  }
}

function checkZones(s) {
  const seen = new Set();
  for (const p of s.players) for (const [z, ids] of Object.entries(p.zones)) for (const i of ids) {
    if (seen.has(i)) throw new Error(`カードが二重: ${s.cards[i]?.cardId} (${z})`);
    seen.add(i);
  }
  if (s.pending) throw new Error(`選択が終わらない: ${s.pending.kind} ${s.pending.prompt ?? ''}`);
}

function run(card) {
  const h = harness({ X: card });
  let s = h.setup(12);
  for (const p of [0, 1]) {
    h.bodies(s, p, 'battle', 2);
    h.bodies(s, p, 'hand', 2);
    h.bodies(s, p, 'graveyard', 3);
    h.bodies(s, p, 'shield', 3);
    h.some(s, p, h.T.sp.id, 'graveyard', 1);
  }
  h.bodies(s, 1, 'mana', 5);
  const iid = h.put(s, 0, card.id, 'hand');
  const step = (fn) => { s = fn(); checkZones(s); };
  let played = true;
  try {
    step(() => h.settle(h.act(s, { type: 'PLAY_CARD', player: 0, iid })));
  } catch (e) {
    if (e.constructor.name !== "Error") throw e;
    if (/進化/.test(e.message) && (card.type === "evolution" || card.evolveSpec)) return run({ ...card, type: "creature", evolveSpec: undefined, evolvesFrom: undefined });
    if (!/使えません|できません|出せません|足りません|ありません|条件を満たして/.test(e.message)) throw e;
    played = false; // 手札から普通には使えないカード（超次元など）
  }
  if (s.winner == null && s.activePlayer === 0 && s.players[0].zones.battle.includes(iid)) {
    s.cards[iid].enteredTurn = 0;
    s.cards[iid].tapped = false;
    try {
      step(() => h.attack(s, iid));
    } catch (e) {
      if (!/攻撃/.test(e.message)) throw e;
    }
  }
  for (let i = 0; i < 2 && s.winner == null; i++) {
    try {
      step(() => h.endTurn(s));
    } catch (e) {
      if (!/攻撃しなければ/.test(e.message)) throw e; // 強制攻撃はルールどおり
      break;
    }
  }
  return played;
}

const failed = [];
let ok = 0, manual = 0, unplayable = 0;
for (const [id, d] of cards) {
  try {
    const card = convertOfficialCard(d);
    if (card.support !== 'full') { manual++; continue; }
    if (run(card)) ok++; else unplayable++;
  } catch (e) {
    failed.push({ id, name: d.faces[0].name, error: String(e.message ?? e).split('\n')[0], at: String(e.stack).split('\n').find((l) => l.includes('/src/core/'))?.trim() });
  }
}
const groups = new Map();
for (const f of failed) {
  const k = f.error.replace(/t\d+|rx-\d+|[\w-]+\d+-\w+/g, '#');
  groups.set(k, [...(groups.get(k) ?? []), f]);
}
console.log(`全${cards.size}枚: pass ${ok} / 手札から使えず ${unplayable} / 手動あり ${manual} / fail ${failed.length}`);
for (const [k, v] of [...groups].sort((a, b) => b[1].length - a[1].length)) console.log(`[${v.length}] ${k}  例: ${v[0].name}〔${v[0].id}〕 ${v[0].at ?? ''}`);
writeFileSync('design/effect-smoke-failed.json.local', JSON.stringify(failed, null, 1));
await server.close();

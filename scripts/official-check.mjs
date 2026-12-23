// 公式カードを商品ごとに調べ、手動が残る文だけを出す。
// 使い方: node scripts/official-check.mjs 26rp4 [26bd1 ...] [--brief]
// 取得した詳細は design/official-cache/<商品>.json.local に残し、2回目からは通信しない。
import { createServer } from 'vite';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const brief = args.includes('--brief');
const sets = args.filter((a) => !a.startsWith('--'));
const DIR = 'design/official-cache';
mkdirSync(DIR, { recursive: true });

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
const load = (p) => server.ssrLoadModule(p);
const dm = await load('/src/server/dmOfficial.ts');
const { convertOfficialCard } = await load('/src/core/cards/officialConvert.ts');
const { manualLines } = await load('/src/ui/components/CardDetail.tsx');

async function details(set) {
  const file = `${DIR}/${set}.json.local`;
  const cache = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { complete: false, cards: {} };
  if (cache.complete) return Object.values(cache.cards);
  for (let page = 1, last = 1; page <= last; page++) {
    const r = await dm.searchOfficial({ products: set, sort: 'release_new', page });
    last = r.lastPage;
    // 公式の壊れた項目（dmrp07-s06$ のような記号入りのID）は中身がないので飛ばす
    for (const { id } of r.cards) if (/^[\w-]+$/.test(id)) cache.cards[id] ??= await dm.fetchOfficialDetail(id);
    writeFileSync(file, JSON.stringify(cache));
  }
  cache.complete = Object.keys(cache.cards).length > 0;
  writeFileSync(file, JSON.stringify(cache));
  return Object.values(cache.cards);
}

// --text '<能力>' …: 文の読み取り結果を出す（--spell で呪文として）
if (args.includes('--text')) {
  const { parseAbilityText } = await load('/src/core/cards/textParser.ts');
  for (const t of sets) {
    const p = parseAbilityText(t, args.includes('--spell') ? 'spell' : 'creature');
    console.log(t, '\n  ', JSON.stringify({ k: p.keywords, a: p.abilities, s: p.statics, r: p.replacements, m: p.manualLines }));
  }
  sets.length = 0;
}

const { parseAbilityText: parseLine } = await load('/src/core/cards/textParser.ts');
const faceManual = (a, type) => {
  const p = parseLine(a, /呪文/.test(type) ? 'spell' : /クリーチャー/.test(type) ? 'creature' : 'other');
  return p.manualLines.length > 0 || JSON.stringify(p).includes('"type":"manual"');
};

for (const set of sets) {
  const found = new Map(); // 手動の文 -> カード
  const all = await details(set);
  let bad = 0;
  for (const d of all) {
    // 公式の詳細ページが空のカードは調べようがないので、番号だけ出して飛ばす
    if (!d.faces.length) { console.log(`(公式ページが空: ${d.id})`); continue; }
    const card = convertOfficialCard(d);
    if (card.support === 'full') continue;
    bad++;
    let lines = manualLines(card);
    // 裏面など、行が特定できない時は面ごとに読み直して探す
    if (!lines.length) lines = d.faces.flatMap((f) => f.abilities.filter((a) => faceManual(a, f.type)).map((a) => `[${f.name}] ${a}`));
    for (const l of lines.length ? lines : [`(手動の行が特定できない ${d.id})`]) {
      if (!found.has(l)) found.set(l, `${card.name}〔${d.id}〕`);
    }
  }
  console.log(`## ${set}: ${all.length}枚中 手動あり${bad}枚 / 文${found.size}`);
  if (!brief) for (const [line, name] of found) console.log(`- ${line}  <${name}>`);
}
await server.close();

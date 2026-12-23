// 調査用（コミットしない）：デフォルトデッキのカードを公式から取ってくる
import { it } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fetchOfficialDetail, resolveCardName } from '../server/dmOfficial';
import { DEFAULT_DECKS } from '../core/deck/defaultDecks';
import { parseDeckText } from '../core/deck/deckText';

const SP = process.env.SP!;
it('sd1fetch', async () => {
  const names = [...new Set(DEFAULT_DECKS.flatMap((d) => parseDeckText(d.text).entries.map((e) => e.name)))];
  const outPath = `${SP}/sd1cards.json`;
  const out: Record<string, unknown> = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')) : {};
  console.log('names', names.length);
  for (const n of names) {
    if (out[n]) continue;
    try {
      const r = await resolveCardName(n);
      const best = r.candidates[0];
      if (!best) { console.log('NOTFOUND', n); out[n] = { notFound: true }; continue; }
      if (best.score < 2) console.log('WEAK', n, '->', best.name);
      out[n] = { score: best.score, detail: await fetchOfficialDetail(best.id) };
    } catch (e) { console.log('ERR', n, String(e)); }
    writeFileSync(outPath, JSON.stringify(out));
  }
}, 3600000);

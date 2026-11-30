import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fetchOfficialDetail, searchOfficial } from '../server/dmOfficial';
it('madogu', async () => {
  const ids = new Map<string, string>();
  for (const kt of [['race'], ['card_text']]) {
    for (let page = 1; page <= 12; page++) {
      const r = await searchOfficial({ keyword: '魔導具', keywordTypes: kt, page });
      for (const c of r.cards) ids.set(c.id, (c as any).name ?? '');
      if (r.cards.length === 0 || !(r as any).hasNext && r.cards.length < 20) break;
    }
  }
  const out: unknown[] = [];
  for (const id of ids.keys()) {
    try { out.push(await fetchOfficialDetail(id)); } catch (e) { out.push({ id, error: String(e) }); }
  }
  writeFileSync(process.env.SP + '/madogu.json', JSON.stringify(out));
}, 1200000);

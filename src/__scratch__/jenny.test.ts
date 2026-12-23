// 調査用（コミットしない）
import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fetchOfficialDetail, searchOfficial } from '../server/dmOfficial';
import { convertOfficialCard, faceKind } from '../core/cards/officialConvert';
import { explainManual, parseAbilityText, splitAbilityLines } from '../core/cards/textParser';
const names = ['ジェニムーン','CRYMAX'];
it('jenny', async () => {
  const out: unknown[] = []; const rep: string[] = [];
  for (const n of names) {
    const r = await searchOfficial({ keyword: n, keywordTypes: ['card_name'], page: 1 });
    const t = r.cards.find((x:any)=>true); if (!t) { rep.push('NOTFOUND ' + n); continue; }
    const d = await fetchOfficialDetail(t.id); out.push(d);
    const c = convertOfficialCard(d);
    rep.push(`■ ${c.name} [${t.id}] ${JSON.stringify(d.faces.map((f: any) => [f.name, f.type, f.race, f.civilization, f.cost, f.power]))}`);
    const faces: [string, any][] = [[c.text, faceKind(c)]]; if (c.twin) faces.push([c.twin.text, 'spell']);
    for (const [tx, k] of faces) {
      const p = parseAbilityText(tx, k); const set = new Set(p.manualLines);
      for (const { line, options } of splitAbilityLines(tx)) {
        const key = [line, ...options.map((o) => `▶${o}`)].join('\n');
        rep.push((set.has(key) ? '  ✗ ' + explainManual(line, k, options) + ' ｜ ' : '  ○ ') + key.replace(/\n/g, ' | '));
      }
    }
  }
  writeFileSync(process.env.SP + '/jenny2.json', JSON.stringify(out));
  writeFileSync(process.env.SP + '/jenny2.txt', rep.join('\n'));
}, 600000);

// 調査用（コミットしない）：保存した jenny*.json の全カードの読めない行
import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard, faceKind } from '../core/cards/officialConvert';
import { explainManual, parseAbilityText, splitAbilityLines } from '../core/cards/textParser';
it('jprobe', () => {
  const rep: string[] = [];
  for (const f of (process.env.FILES ?? 'jenny.json').split(',')) {
    let d: any[] = []; try { d = JSON.parse(readFileSync(process.env.SP + '/' + f, 'utf8')); } catch { continue; }
    for (const x of d) {
      const c: any = convertOfficialCard(x);
      const faces: [string, any][] = [[c.text, faceKind(c)]]; if (c.twin) faces.push([c.twin.text, 'spell']); if (c.hyperText) faces.push([c.hyperText, 'creature']);
      for (const [tx, k] of faces) {
        const p = parseAbilityText(tx, k); const set = new Set(p.manualLines);
        for (const { line, options } of splitAbilityLines(tx)) {
          const key = [line, ...options.map((o) => `▶${o}`)].join('\n');
          if (set.has(key)) rep.push(`✗ ${c.name}: ${explainManual(line, k, options)} ｜ ${key.replace(/\n/g, ' | ')}`);
        }
      }
    }
  }
  writeFileSync(process.env.SP + '/jprobe.txt', rep.join('\n'));
});

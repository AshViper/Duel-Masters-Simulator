import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard, faceKind } from '../core/cards/officialConvert';
import { explainManual, parseAbilityText, splitAbilityLines } from '../core/cards/textParser';
const SP = process.env.SP!;
for (const name of (process.env.SETS ?? 'saved,corpus_all').split(',')) {
  it(name, () => {
    const cards = JSON.parse(readFileSync(`${SP}/${name}.json`, 'utf8'));
    const out: string[] = []; const reasons: string[] = [];
    let full = 0, partial = 0, manual = 0, lines = 0;
    for (const d of cards) {
      const c = convertOfficialCard(d);
      const faces: [string, 'creature' | 'spell' | 'other'][] = [[c.text, faceKind(c)]];
      if (c.twin) faces.push([c.twin.text, 'spell']);
      let ok = 0, ng = 0; const mine: string[] = [];
      for (const [t, k] of faces) {
        const p = parseAbilityText(t, k);
        ok += p.parsedLines.length; ng += p.manualLines.length;
        const set = new Set(p.manualLines);
        for (const { line, options } of splitAbilityLines(t)) {
          const key = [line, ...options.map((o) => `▶${o}`)].join('\n');
          if (set.has(key)) { const e = explainManual(line, k, options); mine.push('  ✗ ' + e + ' ｜ ' + key.replace(/\n/g, ' | ')); reasons.push(e.replace(/\d+/g, 'N')); }
        }
      }
      lines += ng;
      if (ng === 0) full++; else if (ok === 0) manual++; else partial++;
      if (mine.length) out.push(`■ ${d.id} ${c.name}\n${mine.join('\n')}`);
    }
    writeFileSync(`${SP}/${name}.manual.txt`, `${JSON.stringify({ full, partial, manual, lines })}\n${out.join('\n')}`);
    writeFileSync(`${SP}/${name}.explain.txt`, reasons.join('\n'));
  });
}

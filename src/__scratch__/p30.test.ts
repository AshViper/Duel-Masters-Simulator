import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseAbilityText } from '../core/cards/textParser';
it('p', () => {
  const cards = JSON.parse(readFileSync('src/core/cards/cards.sample30.cards.json', 'utf8'));
  const out: string[] = [];
  let n = 0;
  for (const d of cards) for (const f of d.faces) {
    const p: any = parseAbilityText(f.abilities.join('\n'), f.type.includes('呪文') && !f.type.includes('城') ? 'spell' : 'creature');
    for (const l of p.manualLines) { out.push(`${d.id} ${f.name}: ${l}`); n++; }
    const j = JSON.stringify([p.abilities, p.statics, p.replacements]);
    for (const m of j.matchAll(/"type":"manual","text":"([^"]+)"/g)) { out.push(`${d.id} ${f.name}: INNER ${m[1]}`); n++; }
  }
  out.push('N ' + n);
  writeFileSync('src/__scratch__/p30.out', out.join('\n'));
});

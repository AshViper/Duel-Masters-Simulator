import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseAbilityText, splitAbilityLines } from '../core/cards/textParser';
it('d', () => {
  const cards = JSON.parse(readFileSync('src/core/cards/cards.sample30.cards.json', 'utf8'));
  const sents: { s: string }[] = JSON.parse(readFileSync('src/__scratch__/sentences30.json', 'utf8'));
  const norm = (x: string) => x.replace(/[\s。]/g, '');
  const out: string[] = [];
  for (const d of cards) for (const f of d.faces) {
    const kind = f.type.includes('呪文') && !f.type.includes('城') ? 'spell' : 'creature';
    for (const { line, options } of splitAbilityLines(f.abilities.join('\n'))) {
      const full = [line, ...options].join('');
      if (!sents.some((s) => norm(full).includes(norm(s.s)) || norm(s.s).includes(norm(full)))) continue;
      const p: any = parseAbilityText([line, ...options].join('\n'), kind);
      const r: any = {};
      for (const k of Object.keys(p)) if (!['manualLines', 'parsedLines'].includes(k) && JSON.stringify(p[k]) !== '[]' && JSON.stringify(p[k]) !== '{}') r[k] = p[k];
      const j = JSON.stringify(r).replace(/"(\w+)":/g, '$1:').replace(/"/g, '');
      out.push(`${d.id.slice(5)} ${full.replace(/（[^（）]*）/g, '')}\n  ${j}`);
    }
  }
  writeFileSync('src/__scratch__/dump.txt', out.join('\n'));
});

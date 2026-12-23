import { it } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
import { parseAbilityText, explainManual } from '../core/cards/textParser';

it('diag', () => {
  const cards = JSON.parse(readFileSync('src/core/cards/cards.sample29.cards.json', 'utf8'));
  const base = JSON.parse(readFileSync('src/__scratch__/base.json', 'utf8'));
  const out: string[] = [];
  for (const raw of cards) {
    const c = convertOfficialCard({ id: raw.id, detailUrl: '', faces: raw.faces.map((f: any) => ({ ...base, name: f.name, race: f.race, civilization: f.civ, type: f.type, power: f.power, cost: f.cost, abilities: f.abilities })) } as never);
    if (c.support === 'full') continue;
    const faces: [string, any][] = [[c.text, c.type === 'spell' && (!c.typeLabel || c.typeLabel.includes('呪文')) ? 'spell' : 'creature']];
    if (c.twin) faces.push([c.twin.text, 'spell']);
    let n = 0;
    for (const [t, k] of faces) {
      const p = parseAbilityText(t, k);
      const manual: string[] = [...p.manualLines];
      const walk = (x: any) => { if (!x || typeof x !== 'object') return; if (x.type === 'manual') manual.push('≫' + x.text); else Object.values(x).forEach(walk); };
      walk(p.abilities);
      for (const m of manual) { n++; out.push(`${raw.id.slice(3)} ${c.name} | ${m.replace(/\s+/g, ' ')} | ${m.startsWith('≫') ? '' : explainManual(m.split('\n')[0], k).replace(/\s+/g, ' ').slice(0, 70)}`); }
    }
    if (!n) out.push(`${raw.id.slice(3)} ${c.name} | NOT FULL ${c.support} but no manual found`);
  }
  writeFileSync('src/__scratch__/diag.out', out.join('\n'));
  console.log(out.length);
});

import { it } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
import { parseAbilityText, splitAbilityLines, lineDefKey } from '../core/cards/textParser';
it('keys', () => {
  const cards = JSON.parse(readFileSync('src/core/cards/cards.sample29.cards.json', 'utf8'));
  const base = JSON.parse(readFileSync('src/__scratch__/base.json', 'utf8'));
  const out: Record<string, string[]> = {};
  const seen = new Set<string>();
  for (const raw of cards) {
    const c = convertOfficialCard({ id: raw.id, detailUrl: '', faces: raw.faces.map((f: any) => ({ ...base, name: f.name, race: f.race, civilization: f.civ, type: f.type, power: f.power, cost: f.cost, abilities: f.abilities })) } as never);
    if (c.support === 'full') continue;
    const faces: [string, any][] = [[c.text, c.type === 'spell' && (!c.typeLabel || c.typeLabel.includes('呪文')) ? 'spell' : 'creature']];
    if (c.twin) faces.push([c.twin.text, 'spell']);
    const set = raw.id.split('-')[0].slice(3);
    for (const [t, k] of faces) for (const { line, options } of splitAbilityLines(t)) {
      const p = parseAbilityText([line, ...options.map((o) => '▶' + o)].join('\n'), k);
      if (!p.manualLines.length && !JSON.stringify(p.abilities).includes('"manual"')) continue;
      const key = lineDefKey(line, options);
      if (seen.has(key)) continue; seen.add(key);
      (out[set] ??= []).push(`${raw.id.split('-')[1]} ${k[0]} ${key}`);
    }
  }
  for (const [s, v] of Object.entries(out)) writeFileSync(`src/__scratch__/keys-${s}.txt`, v.join('\n'));
  console.log(Object.entries(out).map(([s, v]) => s + ':' + v.length + ':' + v.join('\n').length).join(' '));
});

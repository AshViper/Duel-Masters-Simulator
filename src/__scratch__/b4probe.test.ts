import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
const IDS = (process.env.IDS ?? '').split(',');
it('probe', () => {
  const cards = JSON.parse(readFileSync('design/sd1cards.json.local', 'utf8'));
  const out: string[] = [];
  for (const d of cards) if (IDS.includes(d.id)) {
    const c = convertOfficialCard(d);
    out.push(`=== ${d.id} ${c.name} ${c.civilizations} cost${c.cost} ${c.races} pw${c.power}\n${c.text}\n${c.twin ? '--twin ' + c.twin.name + '\n' + c.twin.text : ''}\n${JSON.stringify({ k: c.keywords, a: c.abilities, s: c.statics, r: c.replacements, alt: c.altPlays, t: c.twin && { a: c.twin.abilities, s: c.twin.statics } })}`);
  }
  writeFileSync(process.env.OUT ?? 'design/probe.local', out.join('\n'));
});

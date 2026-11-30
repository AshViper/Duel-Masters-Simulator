import { it } from 'vitest';
import { readFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
const IDS = (process.env.IDS ?? 'dm23rp4-030,dm22rp1-049,dmrp17-025,dm23rp1-S8,dm24ex1-007,dm23rp2-S07,dm23rp4-S07,dm23rp3-S08,dm24rp4-014,dm23rp4-011,dm23ex1-005,dm23ex1-058,dm28-033,dm23ex1-013,dm23ex1-024').split(',');
it('probe', () => {
  const cards = JSON.parse(readFileSync('design/sd1cards.json.local', 'utf8'));
  for (const d of cards) if (IDS.includes(d.id)) {
    const c = convertOfficialCard(d);
    console.log('■', d.id, c.name, '|', c.typeLabel ?? '', c.cardType, c.cost, c.civilizations, c.races, c.power, '\n', JSON.stringify(c.text), c.twin ? '\nTWIN ' + JSON.stringify(c.twin.text) : '');
    if (process.env.FULL) console.log(JSON.stringify(c.abilities ?? c, null, 0).slice(0, 3000));
  }
});

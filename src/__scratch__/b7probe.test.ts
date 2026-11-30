import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
const IDS = (process.env.IDS ?? 'dm23rp2-OR01,dm24rp1-031,dm22rp1-2A,dm23rp3-S06,dmr09-s01,dmr19-025,dm23bd5-002,dmex16-081,dm30-007,dm24bd5-010,dm24rp4-S11,dm23bd6-001,dmrp06-025,dm23ex1-011,dmrp19-044,dmex18-029,dm23ex3-024,dm24rp1-075,dmrp22-033,promoy20-cp12,dm14-040').split(',');
it('probe', () => {
  const cards = JSON.parse(readFileSync('design/sd1cards.json.local', 'utf8'));
  const out: string[] = [];
  for (const d of cards) if (IDS.includes(d.id)) {
    const c = convertOfficialCard(d) as never as Record<string, unknown>;
    const { text, ...rest } = c;
    out.push(`■ ${d.id} ${c.name}\nTEXT ${JSON.stringify(text)}\n${JSON.stringify(rest)}`);
  }
  writeFileSync(process.env.OUTP ?? 'src/__scratch__/b7probe.out.txt', out.join('\n\n'));
});

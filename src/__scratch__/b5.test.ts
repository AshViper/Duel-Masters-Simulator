import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
const ids = ['dm23ex2-017','dmrp21-1B','dmex19-023','dmrp21-014','dm23rp2-060','dm22rp1-012','dm24rp2-S10','dmrp18-km1','dmrp03-s09','dmrp04s-s10','dmrp08-029','dmex06-026','dmrp01-027','dmrp06-s09','dm22rp2-S8'];
it('dump', () => {
  const out: string[] = [];
  const cards = JSON.parse(readFileSync('design/sd1cards.json.local', 'utf8'));
  for (const d of cards) if (ids.includes(d.id)) {
    const c = convertOfficialCard(d);
    const { text, ...rest } = c as any;
    out.push('===== ' + d.id + ' ' + JSON.stringify(d.faces.map((f: any) => [f.name, f.type, f.civilization, f.cost, f.power, f.race, f.abilities])) + '\n' + JSON.stringify(rest));
  }
  writeFileSync('design/b5dump.txt.local', out.join('\n'));
});

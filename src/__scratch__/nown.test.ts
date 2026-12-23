// 調査用（コミットしない）
import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fetchOfficialDetail } from '../server/dmOfficial';
const ids = 'dmrp12-s01 dmr13-s02 promoy15-063 dmr17-017 dmex04-036 dmex15-b014 dmx21-066 dm38-021 dm02-039 dmd08-007 dm01-022 dm01-052 dmrp14-024 dmr22-012 dm32-015 dmex04-016 dmrp05-003 dmrp05-s02 dm10-s04 dmr23-014 dmrp08-003 dmr17-006'.split(' ');
it('nown', async () => {
  const out: unknown[] = [];
  for (const id of ids) out.push(await fetchOfficialDetail(id));
  writeFileSync(process.env.SP + '/nown.json', JSON.stringify(out));
}, 600000);

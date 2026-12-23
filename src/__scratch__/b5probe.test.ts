import { it } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { parseAbilityText } from '../core/cards/textParser';
it('probe', () => {
  const lines = readFileSync('design/b5probe.txt.local', 'utf8').split('\n').filter(Boolean);
  const out = lines.map((l) => { const [k, t] = l.split('|'); const p = parseAbilityText(t, k as never); return l + '\n  ' + JSON.stringify({ ...p, parsedLines: undefined }); });
  writeFileSync('design/b5probe.out.local', out.join('\n'));
});

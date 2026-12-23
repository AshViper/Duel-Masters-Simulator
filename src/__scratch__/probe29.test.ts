import { it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseAbilityText } from '../core/cards/textParser';
it('probe', () => {
  const lines = readFileSync(process.env.P ?? 'src/__scratch__/probe.txt', 'utf8').split('\n').filter(Boolean);
  for (const l of lines) {
    const spell = l.startsWith('s ');
    const t = l.replace(/^s /, '');
    const p = parseAbilityText(spell ? t : t, spell ? 'spell' : 'creature');
    const bad = p.manualLines.length || JSON.stringify(p.abilities).includes('"manual"');
    console.log('R ' + (bad ? 'NG ' : 'OK ') + t.slice(0, 40) + (bad ? '' : ' ' + JSON.stringify([p.abilities, p.statics.length ? p.statics : 0, p.replacements.length ? p.replacements : 0]).slice(0, 260)));
  }
});

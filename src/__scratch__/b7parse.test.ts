import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseAbilityText } from '../core/cards/textParser';
it('parse', () => {
  const lines = readFileSync('src/__scratch__/b7lines.txt', 'utf8').split(/\r?\n/).filter(Boolean);
  const out: string[] = [];
  for (const l of lines) {
    const [kind, t] = l.startsWith('S:') ? ['spell', l.slice(2)] : l.startsWith('O:') ? ['other', l.slice(2)] : ['creature', l];
    const p = parseAbilityText(t.replace(/\n/g, '\n'), kind as never);
    const { manualLines, parsedLines, ...rest } = p as never as Record<string, unknown>;
    const clean = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length) && !(typeof v === 'object' && v && !Array.isArray(v) && !Object.keys(v).length)));
    out.push('■ ' + t + '\n  manual: ' + JSON.stringify(manualLines) + '\n  ' + JSON.stringify(clean));
  }
  writeFileSync('src/__scratch__/b7parse.out.txt', out.join('\n'));
});

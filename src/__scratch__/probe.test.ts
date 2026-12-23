// 調査用（コミットしない）：PROBE=ファイル の各行を読み、読めたか・どう読めたかを出す
import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { explainManual, parseAbilityText } from '../core/cards/textParser';

it('probe', () => {
  const f = process.env.PROBE;
  if (!f) return;
  const out: string[] = [];
  for (const raw of readFileSync(f, 'utf8').split(/\r?\n/)) {
    if (!raw.trim() || raw.startsWith('#')) continue;
    const [kind, text] = raw.includes('\t') ? (raw.split('\t') as ['creature' | 'spell' | 'other', string]) : (['creature', raw] as const);
    const p = parseAbilityText(text.replace(/\\n/g, '\n'), kind);
    const manual = p.manualLines.length ? `MANUAL ${explainManual(text, kind)}` : 'OK';
    const { manualLines: _m, parsedLines: _p, ...rest } = p as unknown as Record<string, unknown>;
    out.push(`## ${text}\n${manual}\n${JSON.stringify(rest, (_k, v) => (Array.isArray(v) && v.length === 0 ? undefined : v))}`);
  }
  writeFileSync(f + '.out', out.join('\n\n'));
});

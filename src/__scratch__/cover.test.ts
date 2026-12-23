// 調査用（コミットしない）：能力語ごとの代表カードで、その能力が自動処理できるかを一覧にする
import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard, faceKind } from '../core/cards/officialConvert';
import { explainManual, parseAbilityText, splitAbilityLines } from '../core/cards/textParser';

const SP = process.env.SP!;
const norm = (s: string) => s.normalize('NFKC').replace(/[\s　]+/g, '');

it('cover', () => {
  if (!process.env.COVER) return;
  const reps: Record<string, { label: string; cards: Parameters<typeof convertOfficialCard>[0][] }> = JSON.parse(readFileSync(`${SP}/reps.json`, 'utf8'));
  const rows: { label: string; card: string; status: 'ok' | 'ng' | 'none' | 'nocard'; line: string }[] = [];
  for (const { label, cards } of Object.values(reps)) {
    if (!cards.length) {
      rows.push({ label, card: '', status: 'nocard', line: '' });
      continue;
    }
    const d = cards[0];
    const c = convertOfficialCard(d);
    const faces: [string, 'creature' | 'spell' | 'other'][] = [[c.text, faceKind(c)]];
    if (c.twin) faces.push([c.twin.text, 'spell']);
    if (c.hyperText) faces.push([c.hyperText, 'creature']);
    if (c.psychic) faces.push([c.psychic.back.text, 'creature']);
    if (c.forbidden) faces.push([c.forbidden.creature.text, 'creature']);
    let status: 'ok' | 'ng' | 'none' = 'none';
    let hit = '';
    const key = norm(label).replace(/\[.*?\]/g, '');
    for (const [t, k] of faces) {
      const manual = new Set(parseAbilityText(t, k).manualLines);
      for (const { line, options } of splitAbilityLines(t)) {
        if (!norm(line).includes(key)) continue;
        const full = [line, ...options.map((o) => `▶${o}`)].join('\n');
        hit ||= line;
        if (manual.has(full)) {
          status = 'ng';
          const raw = line.normalize('NFKC').replace(/\s+/g, '');
          const lm = raw.match(/^([^()。、]{1,28})\(([^()]+)\)。?$/);
          hit = (lm ? `[補足] ${explainManual(lm[2], k, options)}` : `[本文] ${explainManual(line, k, options)}`) + ' ‖ ' + line;
        } else if (status === 'none') status = 'ok';
      }
    }
    // 能力語が文の中に見つからない時は、カード全体が自動かどうかで見る
    if (status === 'none') status = c.support === 'full' ? 'ok' : 'none';
    rows.push({ label, card: c.name, status, line: hit.replace(/\s+/g, ' ').slice(0, 400) });
  }
  writeFileSync(`${SP}/cover.json`, JSON.stringify(rows, null, 1));
});

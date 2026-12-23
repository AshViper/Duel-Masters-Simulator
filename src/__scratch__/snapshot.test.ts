// 調査用（コミットしない）：公式600枚＋保存89枚＋SD1 280枚の変換結果を書き出す（変更前後を比べる）
// OUT=<ファイル> npx vitest run src/__scratch__/snapshot.test.ts
import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { convertOfficialCard } from '../core/cards/officialConvert';
it('snapshot', () => {
  const lines: string[] = [];
  for (const f of ['design/corpus600.json.local', 'design/saved89.json.local', 'design/sd1cards.json.local']) {
    const raw = JSON.parse(readFileSync(f, 'utf8'));
    const list = Array.isArray(raw) ? raw : raw.cards;
    for (const d of list) {
      try {
        const c = convertOfficialCard(d);
        lines.push(JSON.stringify(c));
      } catch (e) {
        lines.push(JSON.stringify({ id: d.id, error: String(e) }));
      }
    }
  }
  writeFileSync(process.env.OUT ?? 'snapshot.json.local', lines.join('\n'));
}, 120000);

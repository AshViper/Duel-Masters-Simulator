// 調査用（コミットしない）：公式の「特殊能力」の一覧と、能力語ごとの代表カードを集める
import { it } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fetchOfficialDetail, fetchOfficialOptions, searchOfficial } from '../server/dmOfficial';

const SP = process.env.SP!;

it('options', async () => {
  if (process.env.JOB !== 'options') return;
  writeFileSync(`${SP}/options.json`, JSON.stringify(await fetchOfficialOptions(), null, 1));
}, 60000);

it('collect', async () => {
  if (process.env.JOB !== 'collect') return;
  const todo: { value: string; label: string }[] = JSON.parse(readFileSync(`${SP}/todo.json`, 'utf8'));
  const outPath = `${SP}/reps.json`;
  const out: Record<string, { label: string; cards: unknown[] }> = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')) : {};
  const per = Number(process.env.PER ?? 2);
  for (const a of todo) {
    if (out[a.value]) continue;
    try {
      // 新しいカードから（書き方が今の形にそろっている）
      const r = await searchOfficial({ ability: a.value });
      const cards: unknown[] = [];
      for (const c of r.cards.slice(0, per)) cards.push(await fetchOfficialDetail(c.id));
      out[a.value] = { label: a.label, cards };
    } catch (e) {
      out[a.value] = { label: a.label, cards: [] };
      console.log('ERR', a.label, String(e));
    }
    writeFileSync(outPath, JSON.stringify(out));
  }
}, 1200000);

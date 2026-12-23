import { expect, it, vi } from 'vitest';
import { judgeCard } from './ManualCheck';

it('手動のカードは取り直さず、自動になったら覚え直す', async () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
  const detail = (text: string) => ({ id: 'x', faces: [{ name: 'テスト', packName: '', type: 'クリーチャー', civilization: '火', cost: '1', power: '1000', race: '', abilities: [text] }] });
  const fetchDetail = vi.fn(async () => detail('読めない能力のテスト文。') as never);
  expect((await judgeCard('x', fetchDetail)).lines.length).toBe(1);
  expect((await judgeCard('x', fetchDetail)).lines.length).toBe(1);
  expect(fetchDetail).toHaveBeenCalledTimes(1);
  // 読み取りが良くなったことを、覚えた中身の差し替えで再現する
  store.set('dm-sim:official-manual', JSON.stringify({ x: detail('W・ブレイカー') }));
  expect((await judgeCard('x', fetchDetail)).lines).toEqual([]);
  expect(store.get('dm-sim:official-manual')).toBe('{}');
  expect(store.get('dm-sim:official-auto')).toBe('["x"]');
});

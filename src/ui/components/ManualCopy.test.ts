import { expect, it } from 'vitest';
import { manualToText } from './ManualCopy';

it('依頼文は読めなくなった所を見出しにし、前の読めた文を載せない', () => {
  const card = { id: 'x', name: 'テスト' } as never;
  const text = manualToText([{ line: '全文', cards: [card], diag: { line: '全文', readText: '前の読めた文。', partText: '自分の', stuckText: 'ふしぎなことをする。', restText: '', stage: 'body', unknown: [] } }]);
  expect(text).toContain('1. ふしぎなことをする。〔テスト〕');
  expect(text).toContain('自分の【ここから読めない】ふしぎなことをする。');
  expect(text).not.toContain('前の読めた文');
});

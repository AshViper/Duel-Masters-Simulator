import { useState } from 'react';
import type { ManualDiagnosis } from '../../core/cards/textParser';
import type { CardDefinition } from '../../core/cards/types';
import { manualDiags, manualLines } from './CardDetail';

type ManualGroup = { line: string; cards: CardDefinition[]; diag?: ManualDiagnosis };

type ManualOf = { lines: string[]; diags: ManualDiagnosis[] };
/** 1枚のカードの、手動の能力の行と診断（重いので usePerCard で結果を使い回す） */
export const manualOf = (c: CardDefinition): ManualOf => ({ diags: manualDiags(c), lines: manualLines(c).map((l) => l.replace(/\n/g, '')) });

/** 手動の能力を文ごとにまとめる（同じ文のカードを束ねる）。多いカードの文から並べる */
export function groupManualLines(items: { card: CardDefinition; value: ManualOf }[]): ManualGroup[] {
  const map = new Map<string, ManualGroup>();
  for (const { card: c, value: { lines, diags } } of items) {
    for (const line of new Set(lines)) {
      const g = map.get(line) ?? { line, cards: [], diag: diags[lines.indexOf(line)] };
      g.cards.push(c);
      map.set(line, g);
    }
  }
  return [...map.values()].sort((a, b) => b.cards.length - a.cards.length || a.line.localeCompare(b.line, 'ja'));
}

/** 依頼文の1項目：読めなくなった所を見出しにする。前の読めた文は載せない */
function fixItem({ line, cards, diag: d }: ManualGroup, i: number): string[] {
  const names = `〔${cards.map((c) => c.name).join(' / ')}〕`;
  const stuck = d?.stuckText.replace(/\n/g, '');
  const out = [`${i + 1}. ${stuck || line}${names}`];
  // 途中で止まった文は、直すのに要るのでその1文だけ添える
  if (d?.partText) out.push(`   - 止まった文：${d.partText}【ここから読めない】${stuck}`);
  if (d?.restText) out.push(`   - 後ろの文（未確認）：${d.restText.replace(/\n/g, '')}`);
  if (d?.note) out.push(`   - 理由：${d.note}`);
  return out;
}

/** Claude に効果処理を作らせるための依頼文：読めなくなった所と、それを持つカード */
export function manualToText(groups: ManualGroup[]): string {
  const count = new Set(groups.flatMap((g) => g.cards.map((c) => c.id))).size;
  const out = [
    `# 依頼：読めなくなった所を読めるようにする（${groups.length}種類・カード${count}枚）`,
    '',
    '次は、テキストの読み取り（textParser / grammar）が読めなくなった所で、対戦中は手動処理になっている。',
    'CLAUDE.md と vault の手順に従って、この「読めなくなった所」を直してほしい（読み取りの追加と、足りなければエンジンに処理を追加）。読めている部分は直さなくてよい。',
    '- カード名で決め打ちせず、同じ形の文が読めるように一般化する。似た文はまとめて実装する',
    '- 文ごとにテストを足す（既存のカード能力テストの書き方に合わせる）',
    '- ルールの解釈が分かれる所は総合ルールに従い、判断した内容を vault/decisions.md に書く',
    '- 実装できなかった文は、理由（エンジンに無い仕組みなど）を最後に一覧にする',
    '',
    '## 読めなくなった所（〔〕は持っているカード）',
    '',
  ];
  groups.forEach((g, i) => out.push(...fixItem(g, i)));
  return out.join('\n') + '\n';
}

/** 手動の能力を自動処理にしてもらう依頼文をコピーするボタン */
export function ManualCopyButton({ groups, disabled }: { groups: ManualGroup[]; disabled?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(manualToText(groups)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  };
  return (
    <button disabled={disabled} onClick={copy} title="手動の能力を自動処理にしてもらうための依頼文（読めなくなった所・カード名）をコピーします。Claude にそのまま貼り付けて使います">
      {copied ? 'コピーしました' : '実装依頼をコピー'}
    </button>
  );
}

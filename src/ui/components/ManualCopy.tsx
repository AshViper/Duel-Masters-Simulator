import { useState } from 'react';
import { CARD_TYPE_LABEL, CIV_LABEL, type CardDefinition } from '../../core/cards/types';
import { manualLines } from './CardDetail';

type ManualGroup = { line: string; cards: CardDefinition[] };

/** 手動の能力を文ごとにまとめる（同じ文のカードを束ねる）。多いカードの文から並べる */
export function groupManualLines(cards: CardDefinition[]): ManualGroup[] {
  const map = new Map<string, CardDefinition[]>();
  for (const c of cards) {
    for (const raw of new Set(manualLines(c).map((l) => l.replace(/\n/g, '')))) {
      const list = map.get(raw) ?? [];
      list.push(c);
      map.set(raw, list);
    }
  }
  return [...map.entries()].map(([line, cs]) => ({ line, cards: cs })).sort((a, b) => b.cards.length - a.cards.length || a.line.localeCompare(b.line, 'ja'));
}

/** カード1枚の、実装に要る情報（数値・種族・能力の全文） */
function cardBrief(c: CardDefinition): string[] {
  const civ = c.civilizations.map((x) => CIV_LABEL[x]).join('/');
  const stats = [c.typeLabel ?? CARD_TYPE_LABEL[c.type], civ, `コスト${c.cost}`, c.power !== undefined ? `パワー${c.power}` : '', c.races.length ? `種族 ${c.races.join('/')}` : ''].filter(Boolean).join('・');
  const out = [`### ${c.name}（${c.id}）`, stats, '```', c.text.trim(), '```'];
  if (c.twin) out.push(`呪文側：${c.twin.name}（コスト${c.twin.cost}・${c.twin.civilizations.map((x) => CIV_LABEL[x]).join('/')}）`, '```', c.twin.text.trim(), '```');
  return out;
}

/** Claude に効果処理を作らせるための依頼文：手動の能力の文と、それを持つカードの全文 */
function manualToText(groups: ManualGroup[]): string {
  const cards = [...new Map(groups.flatMap((g) => g.cards.map((c) => [c.id, c] as const))).values()];
  const out = [
    `# 依頼：手動処理になっている能力を自動処理にする（${groups.length}種類・カード${cards.length}枚）`,
    '',
    '次の能力の文は、テキストの読み取り（textParser / grammar）で読めず、対戦中は手動処理になっている。',
    'CLAUDE.md と vault の手順に従って、各文を自動で処理できるようにしてほしい（読み取りの追加と、足りなければエンジンに処理を追加）。',
    '- カード名で決め打ちせず、同じ形の文が読めるように一般化する。似た文はまとめて実装する',
    '- 文ごとにテストを足す（既存のカード能力テストの書き方に合わせる）',
    '- ルールの解釈が分かれる所は総合ルールに従い、判断した内容を vault/decisions.md に書く',
    '- 実装できなかった文は、理由（エンジンに無い仕組みなど）を最後に一覧にする',
    '',
    '## 手動の能力（文ごと。〔〕は持っているカード）',
    '',
  ];
  groups.forEach((g, i) => out.push(`${i + 1}. ${g.line}〔${g.cards.map((c) => c.name).join(' / ')}〕`));
  out.push('', '## カードの全文（ほかの能力との関係を見るため）', '');
  for (const c of cards) out.push(...cardBrief(c), '');
  return out.join('\n').trimEnd() + '\n';
}

/** 手動の能力を自動処理にしてもらう依頼文をコピーするボタン */
export function ManualCopyButton({ groups, disabled }: { groups: ManualGroup[]; disabled?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(manualToText(groups)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  };
  return (
    <button disabled={disabled} onClick={copy} title="手動の能力を自動処理にしてもらうための依頼文（能力の文・カードの全文）をコピーします。Claude にそのまま貼り付けて使います">
      {copied ? 'コピーしました' : '実装依頼をコピー'}
    </button>
  );
}

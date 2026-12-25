import { useMemo, useState } from 'react';
import { faceKind, mainFaceText } from '../../core/cards/officialConvert';
import { registerRaces } from '../../core/cards/lexer';
import { diagnoseManualLine, parseAbilityText, type ManualDiagnosis } from '../../core/cards/textParser';
import { isRealWorldText, type CardDefinition } from '../../core/cards/types';
import { useApp } from '../../store/appStore';
import { usePerCard } from '../../store/parsedCards';
import { CardDetail, manualEffectTexts } from '../components/CardDetail';
import { Header } from '../components/AppShell';
import { ManualCopyButton } from '../components/ManualCopy';
import { ManualDiag, ManualLegend } from '../components/ManualDiag';

type Row = { diag: ManualDiagnosis; cards: CardDefinition[] };

/** 選択肢（▶）の行は除く */
const isChoice = (line: string) => line.includes('▶');

/**
 * 手動操作のある能力の行を集めて、文のどこで読めなくなったかを診断する（同じ行は束ねる）。
 * 読み取りで手動になった行と、カード定義に入っている手動の効果の両方。選択肢の行は除く
 */
function collectRows(items: { card: CardDefinition; value: CardLine[] }[]): Row[] {
  const map = new Map<string, Row>();
  for (const { card, value } of items)
    for (const { key, diag } of value) {
      const row = map.get(key) ?? { diag, cards: [] };
      row.cards.push(card);
      map.set(key, row);
    }
  return [...map.values()].sort((a, b) => b.cards.length - a.cards.length || a.diag.line.localeCompare(b.diag.line, 'ja'));
}

type CardLine = { key: string; diag: ManualDiagnosis };
/** 1枚のカードの、手動操作のある行と診断（重いので usePerCard で結果を使い回す） */
function linesOf(c: CardDefinition): CardLine[] {
  const map = new Map<string, CardLine>();
  const add = (line: string, kind: 'creature' | 'spell' | 'other') => {
    const key = `${kind}|${line}`;
    if (!isChoice(line) && !isRealWorldText(line) && !map.has(key)) map.set(key, { key, diag: diagnoseManualLine(line, kind) });
  };
  const faces: [string, 'creature' | 'spell' | 'other'][] = [
    [mainFaceText(c), faceKind(c)],
    ...(c.twin ? [[c.twin.text, 'spell'] as [string, 'spell']] : []),
    ...(c.forbidden ? [[c.forbidden.creature.text, 'creature'] as [string, 'creature']] : []),
  ];
  for (const [text, kind] of faces) for (const line of new Set(parseAbilityText(text, kind).manualLines)) add(line, kind);
  for (const t of manualEffectTexts(c, new Set())) add(t, faceKind(c));
  if (c.twin) for (const t of manualEffectTexts(c.twin, new Set())) add(t, 'spell');
  return [...map.values()];
}

type Filter = 'all' | 'trigger' | 'body' | 'engine' | 'other';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'すべて' },
  { id: 'trigger', label: '誘発・常在の言い方で止まる' },
  { id: 'body', label: '効果の本文で止まる' },
  { id: 'engine', label: '文は読めた（処理が無い）' },
  { id: 'other', label: '診断できない行' },
];
const kindOf = (d: ManualDiagnosis): Filter => (d.note && !d.stuckText ? 'engine' : d.note ? 'other' : d.stage === 'trigger' ? 'trigger' : 'body');

export function CoverageScreen() {
  const cards = useApp((s) => s.cards);
  // 持っているカードの種族名を辞書に足す（「辞書にない語」に種族名を出さない）
  useMemo(() => registerRaces(cards.flatMap((c) => c.races ?? [])), [cards]);
  const items = usePerCard('coverage', cards, linesOf);
  const rows = useMemo(() => collectRows(items ?? []), [items]);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState<CardDefinition | null>(null);
  const counts = useMemo(() => {
    const n: Record<Filter, number> = { all: rows.length, trigger: 0, body: 0, engine: 0, other: 0 };
    for (const r of rows) n[kindOf(r.diag)]++;
    return n;
  }, [rows]);
  const shown = rows.filter((r) => (filter === 'all' || kindOf(r.diag) === filter) && (!q || r.diag.line.includes(q) || r.cards.some((c) => c.name.includes(q))));
  const [copied, setCopied] = useState(false);
  const listText = shown.map((r, i) => `${i + 1}. ${r.diag.line.replace(/\n/g, '')}〔${r.cards.map((c) => c.name).join(' / ')}〕`).join('\n');
  const manualCards = useMemo(() => new Set(rows.flatMap((r) => r.cards.map((c) => c.id))).size, [rows]);

  return (
    <div className="screen cov-screen">
      <Header title="未対応の能力" sub={<span className="muted">手動操作のあるカード {manualCards}枚（選択を除く）・能力の文 {rows.length}種類</span>} />
      <div className="cov-bar">
        {FILTERS.map((f) => (
          <button key={f.id} className={'tiny' + (filter === f.id ? ' primary' : '')} onClick={() => setFilter(f.id)}>
            {f.label}（{counts[f.id]}）
          </button>
        ))}
        <input placeholder="文・カード名で絞り込み" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="pad">
        <ManualLegend />
      </div>
      {shown.length > 0 && (
        <details className="pad cov-copy">
          <summary>コピペ用の一覧（{shown.length}種類）</summary>
          <button className="primary" onClick={() => void navigator.clipboard?.writeText(listText).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
            {copied ? 'コピーしました' : '一覧をコピー'}
          </button>{' '}
          <ManualCopyButton groups={shown.map((r) => ({ line: r.diag.line.replace(/\n/g, ''), cards: r.cards, diag: r.diag }))} />
          <textarea readOnly aria-label="コピペ用の一覧" rows={12} value={listText} onFocus={(e) => e.target.select()} />
        </details>
      )}
      {shown.length === 0 && <p className="muted pad">{items ? '該当する能力はありません' : 'カードを調べています…'}</p>}
      <ol className="cov-list">
        {shown.map((r) => {
          const d = r.diag;
          return (
            <li key={d.line + r.cards[0].id} className="cov-row">
              <ManualDiag diag={d} />
              <div className="cov-cards">
                {r.cards.map((c) => (
                  <button key={c.id} className="tiny" onClick={() => setDetail(c)}>
                    {c.name}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      {detail && <CardDetail card={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { faceKind, mainFaceText } from '../../core/cards/officialConvert';
import { registerRaces } from '../../core/cards/lexer';
import { diagnoseManualLine, parseAbilityText, type ManualDiagnosis } from '../../core/cards/textParser';
import type { CardDefinition } from '../../core/cards/types';
import { useApp } from '../../store/appStore';
import { CardDetail } from '../components/CardDetail';
import { Header } from '../components/AppShell';
import { ManualCopyButton } from '../components/ManualCopy';

type Row = { diag: ManualDiagnosis; cards: CardDefinition[] };

/** カード定義の中の手動の効果（{ type: 'manual' }）の文 */
function manualEffectTexts(v: unknown, out: Set<string>): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => manualEffectTexts(x, out));
  else if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (o.type === 'manual' && typeof o.text === 'string') out.add(o.text);
    for (const [k, x] of Object.entries(o)) if (k !== 'twin' && k !== 'text') manualEffectTexts(x, out);
  }
  return out;
}

/** 選択肢（▶）の行は除く */
const isChoice = (line: string) => line.includes('▶');

/**
 * 手動操作のある能力の行を集めて、文のどこで読めなくなったかを診断する（同じ行は束ねる）。
 * 読み取りで手動になった行と、カード定義に入っている手動の効果の両方。選択肢の行は除く
 */
function collectRows(cards: CardDefinition[]): Row[] {
  const map = new Map<string, Row>();
  // 持っているカードの種族名を辞書に足す（「辞書にない語」に種族名を出さない）
  registerRaces(cards.flatMap((c) => c.races ?? []));
  const add = (line: string, kind: 'creature' | 'spell' | 'other', c: CardDefinition) => {
    if (isChoice(line)) return;
    const key = `${kind}|${line}`;
    const row = map.get(key) ?? { diag: diagnoseManualLine(line, kind), cards: [] };
    if (!row.cards.includes(c)) row.cards.push(c);
    map.set(key, row);
  };
  for (const c of cards) {
    const faces: [string, 'creature' | 'spell' | 'other'][] = [
      [mainFaceText(c), faceKind(c)],
      ...(c.twin ? [[c.twin.text, 'spell'] as [string, 'spell']] : []),
      ...(c.forbidden ? [[c.forbidden.creature.text, 'creature'] as [string, 'creature']] : []),
    ];
    for (const [text, kind] of faces) for (const line of new Set(parseAbilityText(text, kind).manualLines)) add(line, kind, c);
    for (const t of manualEffectTexts(c, new Set())) add(t, faceKind(c), c);
    if (c.twin) for (const t of manualEffectTexts(c.twin, new Set())) add(t, 'spell', c);
  }
  return [...map.values()].sort((a, b) => b.cards.length - a.cards.length || a.diag.line.localeCompare(b.diag.line, 'ja'));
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
  const rows = useMemo(() => collectRows(cards), [cards]);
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
      <p className="muted pad cov-legend">
        <span className="cov-read">読めた部分</span> <span className="cov-part">止まった文の読めた所</span> <span className="cov-stuck">読めなくなった所</span> <span className="cov-rest">未確認（後ろの文）</span>
      </p>
      {shown.length > 0 && (
        <details className="pad cov-copy">
          <summary>コピペ用の一覧（{shown.length}種類）</summary>
          <button className="primary" onClick={() => void navigator.clipboard?.writeText(listText).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
            {copied ? 'コピーしました' : '一覧をコピー'}
          </button>{' '}
          <ManualCopyButton groups={shown.map((r) => ({ line: r.diag.line.replace(/\n/g, ''), cards: r.cards }))} />
          <textarea readOnly aria-label="コピペ用の一覧" rows={12} value={listText} onFocus={(e) => e.target.select()} />
        </details>
      )}
      {shown.length === 0 && <p className="muted pad">該当する能力はありません</p>}
      <ol className="cov-list">
        {shown.map((r) => {
          const d = r.diag;
          return (
            <li key={d.line + r.cards[0].id} className="cov-row">
              <div className="cov-text">
                <span className="cov-read">{d.readText}</span>
                <span className="cov-part">{d.partText}</span>
                <span className="cov-stuck">{d.stuckText}</span>
                <span className="cov-rest">{d.restText}</span>
              </div>
              <div className="cov-meta">
                {d.note ? <span className="cov-tag">{d.note}</span> : <span className="cov-tag">{d.stage === 'trigger' ? '誘発・常在効果の言い方で止まった' : '効果の本文で止まった'}</span>}
                {d.unknown.length > 0 && <span className="cov-tag warn">辞書にない語：{d.unknown.join('・')}</span>}
              </div>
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

import { useMemo, useState } from 'react';
import { faceKind } from '../../core/cards/officialConvert';
import { diagnoseManualLine, parseAbilityText, type ManualDiagnosis } from '../../core/cards/textParser';
import type { CardDefinition } from '../../core/cards/types';
import { useApp } from '../../store/appStore';
import { CardDetail } from '../components/CardDetail';
import { Header } from '../components/AppShell';

type Row = { diag: ManualDiagnosis; cards: CardDefinition[] };

/** 手動の能力の行を集めて、文のどこで読めなくなったかを診断する（同じ行は束ねる） */
function collectRows(cards: CardDefinition[]): Row[] {
  const map = new Map<string, Row>();
  for (const c of cards) {
    if (c.support === 'full') continue;
    const faces: [string, 'creature' | 'spell' | 'other'][] = [[c.text, faceKind(c)], ...(c.twin ? [[c.twin.text, 'spell'] as [string, 'spell']] : [])];
    for (const [text, kind] of faces) {
      for (const line of new Set(parseAbilityText(text, kind).manualLines)) {
        const key = `${kind}|${line}`;
        const row = map.get(key) ?? { diag: diagnoseManualLine(line, kind), cards: [] };
        if (!row.cards.includes(c)) row.cards.push(c);
        map.set(key, row);
      }
    }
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
  const manualCards = cards.filter((c) => c.support !== 'full').length;

  return (
    <div className="screen">
      <Header title="未対応の能力" sub={<span className="muted">手動処理のカード {manualCards}枚・能力の文 {rows.length}種類</span>} />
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

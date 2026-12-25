import { useEffect, useState } from 'react';
import { create } from 'zustand';
import type { OfficialOptions, OfficialSearchQuery, OfficialSearchResult } from '../../server/dmOfficial';
import { api } from '../officialApi';
import { useBridgeConnected } from '../officialBridge';

// 公式カード検索の条件欄とページ送り（公式カード検索の画面と、デッキ構築の「公式から探す」で共通）。

const KEYWORD_TYPES = [
  { value: 'card_name', label: 'カード名' },
  { value: 'card_ruby', label: '読み' },
  { value: 'card_text', label: 'テキスト' },
  { value: 'race', label: '種族' },
  { value: 'flavor', label: 'フレーバー' },
  { value: 'illustrator_name', label: 'イラストレーター' },
];
const CIVS = [
  { value: '光', color: '#fee900' },
  { value: '水', color: '#00bffe' },
  { value: '闇', color: '#c5b8cc' },
  { value: '火', color: '#ff0000' },
  { value: '自然', color: '#00e526' },
  { value: 'ゼロ', color: '#ffffff' },
];
const SELECTS: { name: keyof OfficialSearchQuery; label: string }[] = [
  { name: 'cardtype', label: 'カードの種類' },
  { name: 'twinpact', label: 'ツインパクト' },
  { name: 'race', label: '種族' },
  { name: 'rarity', label: 'レアリティ' },
  { name: 'ability', label: '特殊能力' },
  { name: 'products', label: '商品名' },
  { name: 'format', label: 'フォーマット' },
  { name: 'sort', label: '並び順' },
];

/** 選択肢（種族・商品名など）は一度読めば両方の画面で使い回す */
const useOptions = create<{ options: OfficialOptions | null }>(() => ({ options: null }));

interface Props {
  query: OfficialSearchQuery;
  update: (p: Partial<OfficialSearchQuery>) => void;
  /** パワーと選択式の条件を折りたたむ（デッキ構築の狭い欄用） */
  compact?: boolean;
}

export function OfficialConditions({ query, update, compact }: Props) {
  const { options } = useOptions();
  const [error, setError] = useState('');
  // 公式サイトとつながった時（Pages 版）にも読み直す
  const bridged = useBridgeConnected();
  useEffect(() => {
    if (options) return;
    setError('');
    api<OfficialOptions>('/dm-api/options')
      .then((o) => useOptions.setState({ options: o }))
      .catch((e: Error) => setError(`検索条件の読み込みに失敗しました: ${e.message}`));
  }, [options, bridged]);

  const toggle = (key: 'keywordTypes' | 'civilizations', v: string) => {
    const cur = query[key] ?? [];
    update({ [key]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  const num = (v: string) => (v === '' ? undefined : Number(v));
  const active = SELECTS.filter((s) => query[s.name]).length + (query.powerMin !== undefined || query.powerMax !== undefined ? 1 : 0);

  const more = (
    <>
      <label className="row span2">
        パワー
        <input type="number" min={0} step={500} className="num wide" value={query.powerMin ?? ''} onChange={(e) => update({ powerMin: num(e.target.value) })} />〜
        <input type="number" min={0} step={500} className="num wide" value={query.powerMax ?? ''} onChange={(e) => update({ powerMax: num(e.target.value) })} />
      </label>
      {SELECTS.map((s) => (
        <select key={s.name} value={(query[s.name] as string) ?? ''} onChange={(e) => update({ [s.name]: e.target.value || undefined })} disabled={!options}>
          <option value="">{s.label}：指定なし</option>
          {(options?.[s.name] ?? []).map((o, i) => (
            <option key={`${i}-${o.value}`} value={o.value}>{o.label}</option>
          ))}
        </select>
      ))}
    </>
  );
  return (
    <>
      <div className="check-row">
        {KEYWORD_TYPES.map((t) => (
          <label key={t.value}>
            <input type="checkbox" checked={query.keywordTypes?.includes(t.value) ?? false} onChange={() => toggle('keywordTypes', t.value)} />
            {t.label}
          </label>
        ))}
      </div>
      <div className={compact ? 'row' : 'filter'}>
        <div className="civ-toggles">
          {CIVS.map((c) => (
            <button type="button" key={c.value} className={'civ-btn' + (query.civilizations?.includes(c.value) ? ' on' : '')} style={{ ['--c' as string]: c.color }} onClick={() => toggle('civilizations', c.value)}>
              {c.value}
            </button>
          ))}
        </div>
        <label className="row">
          コスト
          <input type="number" min={0} className="num" value={query.costMin ?? ''} onChange={(e) => update({ costMin: num(e.target.value) })} />〜
          <input type="number" min={0} className="num" value={query.costMax ?? ''} onChange={(e) => update({ costMax: num(e.target.value) })} />
        </label>
      </div>
      {error && <p className="ng small">{error}</p>}
      {compact ? (
        <details className="official-more" data-testid="picker-more">
          <summary>くわしい条件{active > 0 && `（${active}件指定中）`}</summary>
          <div className="filter compact">{more}</div>
        </details>
      ) : (
        more
      )}
    </>
  );
}

export function OfficialPager({ result, onPage }: { result: OfficialSearchResult; onPage: (p: number) => void }) {
  if (result.lastPage <= 1) return null;
  return (
    <div className="row pager">
      <button disabled={result.page <= 1} onClick={() => onPage(1)}>«</button>
      <button disabled={result.page <= 1} onClick={() => onPage(result.page - 1)}>‹ 前へ</button>
      <span>
        {result.page} / {result.lastPage} ページ
      </span>
      <button disabled={result.page >= result.lastPage} onClick={() => onPage(result.page + 1)}>次へ ›</button>
      <button disabled={result.page >= result.lastPage} onClick={() => onPage(result.lastPage)}>»</button>
    </div>
  );
}

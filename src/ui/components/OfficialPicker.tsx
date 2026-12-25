import { useState } from 'react';
import { create } from 'zustand';
import { officialCardId } from '../../core/cards/officialConvert';
import type { OfficialSearchQuery, OfficialSearchResult } from '../../server/dmOfficial';
import { useCachedImage } from '../../db/imageCache';
import { useApp } from '../../store/appStore';
import { saveOfficialCard } from '../../store/officialCards';
import { api } from '../officialApi';
import { OfficialBridgePanel } from './OfficialBridgePanel';
import { OfficialConditions, OfficialPager } from './OfficialConditions';
import { OfficialDetail } from './OfficialDetail';

// デッキ構築画面から公式カード検索を使い、見つけたカードをそのままデッキに入れる。
// まだ保存していないカードは、入れる時に情報と画像をブラウザへ保存する（以後は通信しない）。

const INITIAL_QUERY: OfficialSearchQuery = { keywordTypes: ['card_name', 'card_ruby'], page: 1 };

const usePicker = create<{
  query: OfficialSearchQuery;
  result: OfficialSearchResult | null;
  set: (p: Partial<{ query: OfficialSearchQuery; result: OfficialSearchResult | null }>) => void;
}>((set) => ({ query: INITIAL_QUERY, result: null, set }));

interface Props {
  /** 保存済みのカードID（dm:...）を受け取ってデッキに1枚入れる */
  onPick: (cardId: string) => void;
  count: (cardId: string) => number;
  max: (cardId: string) => number;
  onDetail: (cardId: string) => void;
}

export function OfficialPicker({ onPick, count, max, onDetail }: Props) {
  const { query, result, set } = usePicker();
  const registry = useApp((s) => s.registry);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);

  const update = (p: Partial<OfficialSearchQuery>) => set({ query: { ...query, ...p } });
  const run = async (page = 1) => {
    const q = { ...query, page };
    set({ query: q });
    setLoading(true);
    setError('');
    try {
      set({ result: await api<OfficialSearchResult>('/dm-api/search', q) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  const pick = async (id: string) => {
    if (saving.has(id)) return;
    const cardId = officialCardId(id);
    if (registry[cardId]) {
      if (count(cardId) < max(cardId)) onPick(cardId);
      return;
    }
    setSaving((s) => new Set(s).add(id));
    setError('');
    try {
      await saveOfficialCard(id);
      onPick(cardId);
    } catch (e) {
      setError(`${id}: ${(e as Error).message}`);
    } finally {
      setSaving((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    }
  };

  return (
    <div className="official-picker">
      <OfficialBridgePanel compact />
      <form
        className="filter"
        onSubmit={(e) => {
          e.preventDefault();
          // 開いたままだと結果の場所がなくなる
          e.currentTarget.querySelector('details')?.removeAttribute('open');
          void run(1);
        }}
      >
        <div className="row">
          <input className="grow" placeholder="キーワード" value={query.keyword ?? ''} onChange={(e) => update({ keyword: e.target.value })} data-testid="picker-keyword" />
          <button type="submit" className="primary" disabled={loading} data-testid="picker-search">検索</button>
          <button type="button" onClick={() => set({ query: INITIAL_QUERY, result: null })} data-testid="picker-clear">クリア</button>
        </div>
        <OfficialConditions query={query} update={update} compact />
      </form>
      <p className="muted small">クリックでデッキに追加（未保存のカードは追加時にブラウザへ保存）。右クリックで詳細（未保存のカードも見られます）。</p>
      {error && <p className="ng small">{error}</p>}
      {loading && <p className="muted">公式サイトから取得中…</p>}
      {result && !loading && (
        <>
          {result.cards.length === 0 && <p className="muted">該当するカードがありません</p>}
          <div className="official-grid picker-grid" data-testid="picker-results">
            {result.cards.map((c) => {
              const cardId = officialCardId(c.id);
              const saved = !!registry[cardId];
              const n = count(cardId);
              const busy = saving.has(c.id);
              return (
                <button
                  key={c.id}
                  className={'official-thumb' + (saved ? ' saved' : '') + (busy ? ' busy' : '')}
                  // disabled にすると右クリック（詳細）も効かなくなる
                  aria-disabled={busy || (saved && n >= max(cardId))}
                  onClick={() => void pick(c.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (saved) onDetail(cardId);
                    else setDetailId(c.id);
                  }}
                  title={saved ? registry[cardId].name : c.id}
                >
                  <Thumb thumbUrl={c.thumbUrl} imageRef={saved ? registry[cardId].imageRef : undefined} alt={c.id} />
                  {busy && <span className="saved-badge busy-badge">保存中…</span>}
                  {saved && !busy && <span className="saved-badge">{n}/{max(cardId)}</span>}
                </button>
              );
            })}
          </div>
          <OfficialPager result={result} onPage={(n) => void run(n)} />
        </>
      )}
      {detailId && <OfficialDetail id={detailId} onClose={() => setDetailId(null)} />}
    </div>
  );
}

/** 保存済みならブラウザ内の画像、未保存なら公式サイトのサムネイル */
function Thumb({ thumbUrl, imageRef, alt }: { thumbUrl: string; imageRef?: string; alt: string }) {
  const cached = useCachedImage(imageRef);
  return <img src={cached ?? thumbUrl} alt={alt} loading="lazy" referrerPolicy="no-referrer" />;
}

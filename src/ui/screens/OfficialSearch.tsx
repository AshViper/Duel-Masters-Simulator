import { useState } from 'react';
import { create } from 'zustand';
import type { OfficialSearchQuery, OfficialSearchResult } from '../../server/dmOfficial';
import { officialCardId } from '../../core/cards/officialConvert';
import { useApp } from '../../store/appStore';
import { saveOfficialCards } from '../../store/officialCards';
import { OfficialBridgePanel } from '../components/OfficialBridgePanel';
import { OfficialConditions, OfficialPager } from '../components/OfficialConditions';
import { OfficialDetail } from '../components/OfficialDetail';
import { api } from '../officialApi';
import { Header } from './Menus';

// 公式カード検索。検索・閲覧は公式サイトからその都度取得する。
// 「保存」したカードだけ、カード情報と画像をブラウザ（IndexedDB）に保存し、デッキ構築・対戦で使う。
// 保存済みのカードは公式サーバーに再アクセスしない。

/** 画面を離れても検索条件と結果を保つ（メモリ上のみ。保存はしない） */
const useOfficial = create<{
  query: OfficialSearchQuery;
  result: OfficialSearchResult | null;
  set: (p: Partial<{ query: OfficialSearchQuery; result: OfficialSearchResult | null }>) => void;
}>((set) => ({ query: { keywordTypes: ['card_name'], page: 1 }, result: null, set }));

export function OfficialSearchScreen() {
  const { query, result, set } = useOfficial();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);
  const registry = useApp((st) => st.registry);
  const [bulk, setBulk] = useState<{ done: number; total: number; errors: string[]; signal: { cancelled: boolean } } | null>(null);
  const [bulkMsg, setBulkMsg] = useState('');
  const saveAll = async () => {
    if (!result) return;
    const ids = result.cards.map((c) => c.id).filter((id) => !registry[officialCardId(id)]);
    if (ids.length === 0) return setBulkMsg('このページのカードはすべて保存済みです');
    const signal = { cancelled: false };
    setBulk({ done: 0, total: ids.length, errors: [], signal });
    setBulkMsg('');
    const r = await saveOfficialCards(ids, (done, total, errors) => setBulk({ done, total, errors, signal }), signal);
    setBulk(null);
    setBulkMsg(`${r.saved}枚を保存しました${r.errors.length ? `（失敗${r.errors.length}枚：${r.errors.slice(0, 2).join('、')}）` : ''}`);
  };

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
  return (
    <div className="screen">
      <Header title="公式カード検索" />
      <div className="library official">
        <aside className="panel library-side">
          <form
            className="filter"
            onSubmit={(e) => {
              e.preventDefault();
              void run(1);
            }}
          >
            <input placeholder="カード名やテキスト" value={query.keyword ?? ''} onChange={(e) => update({ keyword: e.target.value })} data-testid="official-keyword" />
            <OfficialConditions query={query} update={update} />
            <div className="row">
              <button type="submit" className="primary" disabled={loading} data-testid="official-search">検索</button>
              <button type="button" onClick={() => set({ query: { keywordTypes: ['card_name'], page: 1 }, result: null })}>条件をクリア</button>
            </div>
          </form>
          <p className="muted small">
            検索結果は
            <a href="https://dm.takaratomy.co.jp/card/" target="_blank" rel="noreferrer">デュエル・マスターズ公式カード検索</a>
            からその都度取得しています。「保存」したカードだけ、情報と画像をこのブラウザ内に保存し、デッキ構築・対戦ではそれを使います（公式サーバーに再アクセスしません）。個人利用の範囲でお使いください。著作権は各権利者に帰属します。
          </p>
        </aside>
        <main className="panel library-side">
          <OfficialBridgePanel />
          {error && <p className="ng">{error}</p>}
          {loading && <p className="muted">公式サイトから取得中…</p>}
          {result && !loading && (
            <>
              <OfficialPager result={result} onPage={(p) => void run(p)} />
              {result.cards.length > 0 && (
                <div className="row save-bar">
                  {bulk ? (
                    <>
                      <progress max={bulk.total} value={bulk.done} />
                      <span>{bulk.done} / {bulk.total} 枚を保存中…</span>
                      <button onClick={() => (bulk.signal.cancelled = true)}>中止</button>
                    </>
                  ) : (
                    <button onClick={() => void saveAll()} data-testid="official-save-page">このページのカードを保存（デッキ構築・対戦用）</button>
                  )}
                  <span className="muted small">保存済み {result.cards.filter((c) => registry[officialCardId(c.id)]).length} / {result.cards.length}</span>
                  {bulkMsg && <span className="small">{bulkMsg}</span>}
                </div>
              )}
              {result.cards.length === 0 && <p className="muted">該当するカードがありません</p>}
              <div className="official-grid" data-testid="official-results">
                {result.cards.map((c) => (
                  <button key={c.id} className={'official-thumb' + (registry[officialCardId(c.id)] ? ' saved' : '')} onClick={() => setDetailId(c.id)} title={c.id}>
                    <img src={c.thumbUrl} alt={c.id} loading="lazy" referrerPolicy="no-referrer" />
                    {registry[officialCardId(c.id)] && <span className="saved-badge">保存済</span>}
                  </button>
                ))}
              </div>
              <OfficialPager result={result} onPage={(p) => void run(p)} />
            </>
          )}
          {!result && !loading && <p className="muted official-empty">条件を指定して検索してください（条件なしで検索すると新しい順に表示します）。</p>}
        </main>
      </div>
      {detailId && <OfficialDetail id={detailId} onClose={() => setDetailId(null)} />}
    </div>
  );
}

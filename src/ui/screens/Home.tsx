import { needsManual } from '../../core/cards/types';
import { useEffect, useMemo, useState } from 'react';
import type { CardDefinition } from '../../core/cards/types';
import { usePerCard } from '../../store/parsedCards';
import { groupManualLines, manualOf } from '../components/ManualCopy';
import { deckCountLabel, isDeckLegal, type Deck } from '../../core/deck/rules';
import { db, type SavedGame } from '../../db/db';
import { DEFAULT_DECKS, type DefaultDeck } from '../../core/deck/defaultDecks';
import { normalizeCardName } from '../../core/deck/deckText';
import { useCachedImage } from '../../db/imageCache';
import { useApp } from '../../store/appStore';
import { useBattle } from '../../store/battleStore';
import { Header } from '../components/AppShell';
import { CardView } from '../components/CardView';
import { CivDots, deckSummary } from '../components/DeckPicker';

const HOME_MENU: { icon: string; art: string; label: string; desc: string; testId?: string; primary?: boolean; run: () => void }[] = [
  { icon: '⚔', art: 'battle', label: '対戦開始', desc: 'CPU戦・1人回し', testId: 'menu-battle', primary: true, run: () => useApp.getState().go('setup') },
  { icon: '✚', art: 'build', label: 'デッキ構築', desc: '新しいデッキを作る', run: () => void useApp.getState().newDeck() },
  { icon: '▤', art: 'decks', label: 'デッキ一覧', desc: '保存したデッキ', testId: 'menu-decks', run: () => useApp.getState().go('decks') },
  { icon: '⇄', art: 'online', label: 'オンライン対戦', desc: '部屋コードで友達と', run: () => useApp.getState().go('online') },
  { icon: '❖', art: 'library', label: 'カード図鑑', desc: '保存したカード・バックアップ', testId: 'menu-library', run: () => useApp.getState().go('library') },
  { icon: '⌕', art: 'search', label: '公式カード検索', desc: 'カードを探して保存', testId: 'menu-official', run: () => useApp.getState().go('official') },
  { icon: '☰', art: 'history', label: '対戦履歴', desc: '過去の対戦とログ', run: () => useApp.getState().go('history') },
  { icon: '⚙', art: 'settings', label: '設定', desc: '構築ルール・CPU', run: () => useApp.getState().go('settings') },
];

export function HomeScreen() {
  const { go, decks, recentDeckIds, editDeck, cards, registry } = useApp();
  const loadGame = useBattle((s) => s.loadGame);
  const [saves, setSaves] = useState<SavedGame[]>([]);
  const [resumeError, setResumeError] = useState('');
  useEffect(() => {
    void db.savedGames.orderBy('savedAt').reverse().limit(3).toArray().then(setSaves);
  }, []);
  const recent = recentDeckIds.map((id) => decks.find((d) => d.id === id)).filter((d): d is Deck => !!d);
  return (
    <div className="screen home">
      <Header title="ホーム" sub={<span className="muted">保存カード {cards.length}枚 ・ デッキ {decks.length}個</span>} />
      <div className="home-body">
        <section className="home-hero">
          <div className="logo-mark">◆</div>
          <div>
            <h2>Card Duel Simulator</h2>
            <p>デッキ構築と対戦のシミュレーター</p>
          </div>
        </section>
        <nav className="home-menu">
          {HOME_MENU.map((m) => (
            <button key={m.label} className={'home-tile art-' + m.art + (m.primary ? ' primary' : '')} onClick={m.run} data-testid={m.testId}>
              <span className="home-tile-icon" aria-hidden>{m.icon}</span>
              <b>{m.label}</b>
              <small>{m.desc}</small>
            </button>
          ))}
        </nav>
        <aside className="home-side">
          {cards.length === 0 && (
            <section className="panel getting-started">
              <h3>はじめに</h3>
              <p className="small">カードがまだありません。「公式カード検索」で使いたいカードを保存すると、デッキ構築と対戦で使えるようになります。</p>
              <button className="primary" onClick={() => go('official')}>公式カード検索へ</button>
            </section>
          )}
          {saves.length > 0 && (
            <section className="panel">
              <h3>中断した対戦</h3>
              {saves.map((s) => (
                <button key={s.id} className="list-item resume" onClick={() => void loadGame(s.id).then((err) => setResumeError(err ?? ''))}>
                  <span>▶ {s.title}</span> <span className="muted">{new Date(s.savedAt).toLocaleString()}</span>
                </button>
              ))}
              {resumeError && <p className="small ng" role="alert">{resumeError}</p>}
            </section>
          )}
          <ManualAbilitiesPanel cards={cards} />
          <section className="panel home-recent">
            <h3>最近使用したデッキ</h3>
            {recent.length === 0 && <p className="muted">まだありません</p>}
            <div className="recent-decks">
              {recent.map((d) => {
                const { cover, civ } = deckSummary(d, registry);
                return (
                  <button key={d.id} className="recent-deck" onClick={() => editDeck(d.id)}>
                    <span className="recent-cover">{cover ? <CardView card={cover} size="sm" /> : <span className="cover-empty">◆</span>}</span>
                    <span className="recent-info">
                      <b>{d.name}</b>
                      <span className="muted">{deckCountLabel(d, registry)}</span>
                      <CivDots civ={civ} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

/** 保存カードのうち、手動で処理する能力の一覧。コピーは未対応の画面でする */
function ManualAbilitiesPanel({ cards }: { cards: CardDefinition[] }) {
  // 手動の能力が残るカードだけ調べる
  const targets = useMemo(() => cards.filter(needsManual), [cards]);
  const items = usePerCard('manual', targets, manualOf);
  const groups = useMemo(() => groupManualLines(items ?? []), [items]);
  if (groups.length === 0) return null;
  return (
    <section className="panel home-manual" data-testid="home-manual">
      <h3>
        手動の能力 <span className="muted small">{groups.length}種類</span>
        <button className="home-manual-copy" onClick={() => useApp.getState().go('coverage')}>未対応で見る・コピー</button>
      </h3>
      <ul className="home-manual-list small">
        {groups.map((g) => (
          <li key={g.line}>
            <span>{g.line}</span>
            <span className="muted"> — {g.cards.map((c) => c.name).join(' / ')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DeckListScreen() {
  const { decks, editDeck, duplicateDeck, deleteDeck, newDeck, registry, settings } = useApp();
  const [sort, setSort] = useState<'updated' | 'name'>('updated');
  const [filter, setFilter] = useState('');
  const shown = decks
    .filter((d) => !filter || d.name.includes(filter))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name, 'ja') : b.updatedAt - a.updatedAt));
  const fromText = async () => {
    useApp.setState({ pendingTextImport: true });
    await newDeck();
  };
  const fromDefault = async (d: DefaultDeck) => {
    useApp.setState({ pendingTextImport: d.text });
    await newDeck(d.name);
  };
  return (
    <div className="screen">
      <Header title="デッキ一覧" sub={<span className="muted">{decks.length}個</span>}>
        <input className="header-search" placeholder="デッキ名で絞り込み" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value as 'updated' | 'name')}>
          <option value="updated">最終更新順</option>
          <option value="name">名前順</option>
        </select>
        <button onClick={() => void fromText()} data-testid="new-deck-from-text">＋ テキストから作成</button>
        <button className="primary" onClick={() => void newDeck()}>＋ 新しいデッキ</button>
      </Header>
      <div className="screen-body">
        <div className="deck-grid">
          <button className="deck-tile new" onClick={() => void newDeck()}>
            <span className="deck-tile-new-icon">＋</span>
            <b>新しいデッキ</b>
            <small className="muted">空のデッキから作る</small>
          </button>
          {shown.map((d) => {
            const legal = isDeckLegal(d, settings.format, registry);
            const { cover, civ } = deckSummary(d, registry);
            return (
              <div key={d.id} className="deck-tile" onClick={() => editDeck(d.id)}>
                <div className="deck-tile-cover">{cover ? <CardView card={cover} size="sm" /> : <span className="cover-empty">◆</span>}</div>
                <div className="deck-tile-info">
                  <div className="deck-tile-name">{d.name}</div>
                  <div className="small">
                    {deckCountLabel(d, registry)} {legal ? <span className="ok">✓ 使用可能</span> : <span className="ng">✗ 構築ルール違反</span>}
                  </div>
                  <CivDots civ={civ} />
                  <div className="muted small">更新 {new Date(d.updatedAt).toLocaleDateString()}</div>
                  <div className="deck-tile-actions" onClick={(e) => e.stopPropagation()}>
                    <button className="primary" onClick={() => editDeck(d.id)}>編集</button>
                    <button onClick={() => void duplicateDeck(d.id)}>複製</button>
                    <button className="danger" onClick={() => confirm(`「${d.name}」を削除しますか？`) && void deleteDeck(d.id)}>削除</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <DefaultDecks decks={decks} onPick={(d) => void fromDefault(d)} />
      </div>
    </div>
  );
}

const DEFAULT_OPEN_KEY = 'dm-sim:default-decks-open';
/** 公式サイトのサムネイル（未保存の時に使う） */
const officialThumb = (id: string) => `https://dm.takaratomy.co.jp/wp-content/card/cardthumb/${id}.jpg`;

/** デフォルトデッキ：見出しごとに、切り札の絵・名前・説明のタイルを並べる。開閉は覚えておく */
function DefaultDecks({ decks, onPick }: { decks: Deck[]; onPick: (d: DefaultDeck) => void }) {
  const [open, setOpen] = useState(() => localStorage.getItem(DEFAULT_OPEN_KEY) !== '0');
  const groups = Array.from(new Set(DEFAULT_DECKS.map((d) => d.group ?? 'その他')));
  return (
    <details
      className="default-decks"
      data-testid="default-decks"
      open={open}
      onToggle={(e) => {
        const v = (e.currentTarget as HTMLDetailsElement).open;
        setOpen(v);
        localStorage.setItem(DEFAULT_OPEN_KEY, v ? '1' : '0');
      }}
    >
      <summary>
        <h3>デフォルトデッキ</h3>
        <span className="muted small">{DEFAULT_DECKS.length}種</span>
      </summary>
      <p className="muted small">押すとデッキを作り、カード名を公式カード検索で照合します（保存済みのカードは通信しません）。「デッキをこの内容にする」で完成です。</p>
      {groups.map((g) => (
        <div key={g} className="default-deck-group">
          <h4>{g}</h4>
          <div className="default-deck-grid">
            {DEFAULT_DECKS.filter((d) => (d.group ?? 'その他') === g).map((d) => (
              <DefaultDeckTile key={d.id} deck={d} added={decks.some((x) => x.name === d.name)} onPick={() => onPick(d)} />
            ))}
          </div>
        </div>
      ))}
    </details>
  );
}

function DefaultDeckTile({ deck, added, onPick }: { deck: DefaultDeck; added: boolean; onPick: () => void }) {
  const registry = useApp((s) => s.registry);
  // 切り札を保存済みならその絵（オフラインでも出る）、なければ公式のサムネイル
  const saved = useMemo(() => {
    if (!deck.cover) return undefined;
    const want = normalizeCardName(deck.cover);
    return Object.values(registry).find((c) => normalizeCardName(c.name) === want || normalizeCardName(c.name.split(/\s*[/／]\s*/)[0]) === want);
  }, [registry, deck.cover]);
  const cached = useCachedImage(saved?.imageRef);
  const [broken, setBroken] = useState(false);
  const src = cached ?? (deck.coverId && !broken ? officialThumb(deck.coverId) : null);
  const letter = deck.note?.match(/^([A-Z])：/)?.[1];
  const sub = deck.note?.replace(/^[A-Z]：/, '');
  return (
    <button
      className={'default-deck-tile' + (added ? ' added' : '')}
      onClick={onPick}
      data-testid={`default-deck-${deck.id}`}
      title={[deck.cover && `切り札：${deck.cover}`, added ? '同じ名前のデッキがすでにあります（押すともう1つ作ります）' : ''].filter(Boolean).join('\n') || undefined}
    >
      <span className="default-deck-art">
        {src ? <img src={src} alt={deck.cover ?? deck.name} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} /> : <span className="default-deck-art-empty">{deck.name.slice(0, 2)}</span>}
        {letter && <span className="default-deck-letter">{letter}</span>}
        {added && <span className="default-deck-added">✓ 作成済み</span>}
      </span>
      <span className="default-deck-name">{deck.name}</span>
      {sub && <span className="default-deck-sub">{sub}</span>}
      {deck.cover && <span className="default-deck-cover">切り札：{deck.cover}</span>}
    </button>
  );
}

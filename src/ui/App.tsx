import { useEffect } from 'react';
import { useApp } from '../store/appStore';
import { repairBackImages } from '../store/officialCards';
import { BattleScreen } from './screens/Battle';
import { BattleSetupScreen } from './screens/BattleSetup';
import { DeckBuilderScreen } from './screens/DeckBuilder';
import { LibraryScreen } from './screens/Library';
import { CoverageScreen } from './screens/Coverage';
import { OfficialSearchScreen } from './screens/OfficialSearch';
import { OnlineScreen } from './screens/Online';
import { DeckListScreen, HistoryScreen, HomeScreen, SettingsScreen } from './screens/Menus';
import { useBridgeConnected, useBridgeKind } from './officialBridge';
import { BridgeImport } from './components/BridgeImport';
import { AppShell } from './components/AppShell';
import { useDeckSleeve } from './sleeves';
import { deckNameFromText, readDeckShare } from '../core/deck/deckShare';

export function App() {
  return (
    <>
      <SleeveRoot />
      <BridgeImport />
      <Shell />
    </>
  );
}

/** 全体の標準のスリーブを、画面全体の CSS 変数 --sleeve にする（対戦ではプレイヤーごとに上書き） */
function SleeveRoot() {
  const css = useDeckSleeve(undefined);
  useEffect(() => {
    document.documentElement.style.setProperty('--sleeve', css);
  }, [css]);
  return null;
}

/** 対戦画面は全画面、それ以外は左ナビつきの枠に入れる */
function Shell() {
  const screen = useApp((s) => s.screen);
  if (screen === 'battle') return <CurrentScreen />;
  return (
    <AppShell>
      <CurrentScreen />
    </AppShell>
  );
}

function CurrentScreen() {
  const { screen, ready, init, editingDeckId, go } = useApp();
  useEffect(() => {
    // 対戦画面との行き来でこの部品は作り直されるので、読み込みは起動時の1回だけにする
    if (useApp.getState().ready) return;
    // 起動後、裏面の画像が抜けている公式カード（禁断・サイキック）の画像を裏で取り直す
    void init().then(() => repairBackImages());
  }, [init]);
  // 共有 URL（#deck=…）で開かれたら、新しいデッキを作ってテキスト取込を開く
  useEffect(() => {
    if (!ready) return;
    const open = async () => {
      const hash = location.hash;
      if (!hash.startsWith('#deck=')) return;
      history.replaceState(null, '', location.pathname + location.search);
      const share = await readDeckShare(hash);
      if (!share) return;
      useApp.setState({ pendingTextImport: share.text, pendingTextImportIds: share.ids });
      void useApp.getState().newDeck(deckNameFromText(share.text));
    };
    void open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [ready]);
  // ブックマークレットで公式サイトから開かれたら、ホームから公式カード検索へ進む
  // （ユーザースクリプトは開くたびに自動でつながるので、その時は進まない）
  const bridged = useBridgeConnected();
  const bridgeKind = useBridgeKind();
  useEffect(() => {
    if (bridgeKind === 'tab' && ready && useApp.getState().screen === 'home') go('official');
  }, [bridgeKind, ready, go]);
  // 公開版では中継（ブックマークレット）がつながってから公式へアクセスできるので、つながった時にも取り直す
  useEffect(() => {
    if (bridged && ready) void repairBackImages();
  }, [bridged, ready]);
  if (!ready) return <div className="loading">読み込み中…</div>;
  switch (screen) {
    case 'home':
      return <HomeScreen />;
    case 'decks':
      return <DeckListScreen />;
    case 'builder':
      return <DeckBuilderScreen key={editingDeckId ?? ''} />;
    case 'library':
      return <LibraryScreen />;
    case 'coverage':
      return <CoverageScreen />;
    case 'setup':
      return <BattleSetupScreen />;
    case 'battle':
      return <BattleScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'history':
      return <HistoryScreen />;
    case 'official':
      return <OfficialSearchScreen />;
    case 'online':
      return <OnlineScreen />;
  }
}

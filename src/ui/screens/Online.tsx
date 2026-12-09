import { useEffect, useState } from 'react';
import { isDeckLegal } from '../../core/deck/rules';
import { useApp } from '../../store/appStore';
import { useOnline, type OnlineStatus } from '../../store/onlineStore';
import { DeckPicker } from '../components/DeckPicker';
import { Header } from './Menus';

const STATUS_LABEL: Record<OnlineStatus, string> = {
  idle: '未接続',
  opening: '部屋を作成中…',
  waiting: '相手を待っています',
  connecting: '接続中…',
  lobby: '対戦相手と接続しました',
  playing: '対戦中',
  disconnected: '接続が切れました',
  error: 'エラー',
};

/** オンライン対戦：プレイヤーとデッキ（左）｜部屋を作る／部屋に入る（右） */
export function OnlineScreen() {
  const { decks, registry, settings, updateSettings, touchRecent, go, editDeck } = useApp();
  const net = useOnline();
  const { role, status, code, message, host, join, leave } = net;
  const [deckId, setDeckId] = useState(net.deck?.id ?? decks[0]?.id ?? '');
  const lobby = status === 'lobby';
  // 相手からのお知らせ（デッキ変更など）
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!net.notice) return;
    setNotice(net.notice);
    net.clearNotice();
  }, [net.notice, net]);
  // 待合室で編集から戻ったら、編集後のデッキを相手に送り直す
  useEffect(() => {
    if (!lobby || !net.deck) return;
    const cur = decks.find((d) => d.id === net.deck!.id);
    if (cur && cur !== net.deck) net.changeDeck(cur);
  }, [lobby, decks, net]);
  const pickDeck = (id: string) => {
    setDeckId(id);
    const d = decks.find((x) => x.id === id);
    if (lobby && d && isDeckLegal(d, settings.format, registry)) net.changeDeck(d);
  };
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const deck = decks.find((d) => d.id === deckId);
  const legal = !!deck && isDeckLegal(deck, settings.format, registry);
  const busy = status === 'opening' || status === 'waiting' || status === 'connecting';
  const canJoin = legal && !!input.trim() && !busy;

  const back = () => {
    leave();
    go('setup');
  };
  const doJoin = () => {
    void touchRecent(deck!.id);
    void join(input, deck!);
  };

  return (
    <div className="screen fill">
      <Header title="オンライン対戦" sub={<span className={'net-status ' + status}><i />{STATUS_LABEL[status]}</span>}>
        <button onClick={back}>CPU対戦・1人回しへ</button>
      </Header>
      <div className="setup-body online">
        <div className="online-left">
          <section className="panel online-player">
            <div className="panel-title">プレイヤー名 <span>相手の画面に表示されます</span></div>
            <input
              value={settings.playerName}
              placeholder={role === 'guest' ? 'ゲスト' : 'ホスト'}
              maxLength={20}
              onChange={(e) => void updateSettings({ playerName: e.target.value })}
              disabled={busy || lobby}
              data-testid="online-name"
            />
          </section>
          <DeckPicker label="使うデッキ" value={deckId} onChange={pickDeck} disabled={busy} testId="online-deck" />
        </div>

        <section className="panel online-room">
          <div className="panel-title">部屋</div>
          {lobby ? (
            <div className="room-waiting" data-testid="online-lobby">
              <p>対戦相手と接続しました。<br />ふたりとも「準備OK」を押すと対戦が始まります。デッキはここで変更・編集できます。</p>
              <div className="lobby-players">
                <div className={'lobby-player' + (net.ready ? ' ready' : '')} data-testid="lobby-me">
                  <b>あなた（{settings.playerName.trim() || (role === 'host' ? 'ホスト' : 'ゲスト')}）</b>
                  <span>{net.deck?.name ?? '—'}</span>
                  <em>{net.ready ? '✓ 準備OK' : '準備中…'}</em>
                </div>
                <div className={'lobby-player' + (net.opponentReady ? ' ready' : '')} data-testid="lobby-opponent">
                  <b>相手（{net.opponentName || '—'}）</b>
                  <span>{net.opponentDeckName || '—'}</span>
                  <em>{net.opponentReady ? '✓ 準備OK' : '準備中…'}</em>
                </div>
              </div>
              {notice && <p className="small" data-testid="lobby-notice">{notice}</p>}
              <div className="row center">
                <button className={net.ready ? '' : 'gold big'} disabled={!net.ready && !legal} onClick={() => net.setReady(!net.ready)} data-testid="online-ready">
                  {net.ready ? '準備OKを取り消す' : '準備OK'}
                </button>
                <button
                  disabled={!net.deck}
                  onClick={() => {
                    if (!net.deck) return;
                    net.setReady(false);
                    net.sendNotice('相手がデッキを編集しています');
                    editDeck(net.deck.id);
                  }}
                  data-testid="online-lobby-edit"
                >
                  デッキを編集
                </button>
                <button className="danger" onClick={leave}>退出</button>
              </div>
            </div>
          ) : status === 'waiting' && role === 'host' ? (
            <div className="room-waiting" data-testid="online-waiting">
              <p>この部屋コードを相手に伝えてください。<br />相手が入ったら、ふたりで「準備OK」を押すと対戦が始まります。</p>
              <div className="room-code" data-testid="room-code">{code}</div>
              <div className="row center">
                <button className="primary" onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true))}>
                  {copied ? '✓ コピーしました' : 'コードをコピー'}
                </button>
                <button className="danger" onClick={leave}>部屋を閉じる</button>
              </div>
              <div className="waiting-pulse" aria-hidden><span /><span /><span /></div>
            </div>
          ) : (
            <div className="room-choices">
              <div className="room-choice">
                <div className="room-choice-head">
                  <span className="room-choice-icon" aria-hidden>✦</span>
                  <div>
                    <b>部屋を作る</b>
                    <small>あなたがホストになります。先攻・後攻はランダムです。</small>
                  </div>
                </div>
                <button
                  className="gold big"
                  disabled={!legal || busy}
                  onClick={() => {
                    void touchRecent(deck!.id);
                    setCopied(false);
                    void host(deck!);
                  }}
                  data-testid="online-host"
                >
                  {status === 'opening' ? '部屋を作成中…' : '部屋を作る'}
                </button>
              </div>
              <div className="room-or"><span>または</span></div>
              <div className="room-choice">
                <div className="room-choice-head">
                  <span className="room-choice-icon" aria-hidden>⇥</span>
                  <div>
                    <b>部屋に入る</b>
                    <small>相手から聞いた部屋コードを入力します。</small>
                  </div>
                </div>
                <input
                  className="room-input"
                  value={input}
                  placeholder="部屋コード"
                  maxLength={12}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && canJoin && doJoin()}
                  disabled={busy}
                  data-testid="online-code"
                />
                <button className="primary big" disabled={!canJoin} onClick={doJoin} data-testid="online-join">
                  {status === 'connecting' ? '接続中…' : '入る'}
                </button>
              </div>
            </div>
          )}
          {decks.length > 0 && !legal && <p className="ng small">構築ルールを満たすデッキを選んでください</p>}
          {status === 'error' && message && <p className="ng" data-testid="online-error">{message}</p>}
          <p className="online-note">
            接続の仲介に PeerJS の公開サーバーを使い、対戦データはブラウザ同士で直接やり取りします。デッキのカード情報と画像は対戦中だけ相手に渡し、相手の端末には保存しません。
            回線（携帯回線や一部のルーター）によっては接続できないことがあります。
          </p>
        </section>
      </div>
    </div>
  );
}

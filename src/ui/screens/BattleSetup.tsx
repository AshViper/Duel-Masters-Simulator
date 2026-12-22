import { useState } from 'react';
import { DIFFICULTY_LABEL } from '../../core/ai/cpu';
import { isDeckLegal } from '../../core/deck/rules';
import type { PlayerId } from '../../core/engine/types';
import { useApp } from '../../store/appStore';
import { useBattle, type BattleMode, type Opponent } from '../../store/battleStore';
import { DeckPicker } from '../components/DeckPicker';
import { Header } from './Menus';

const MODES: { mode: BattleMode | 'online'; art: string; label: string; desc: string; testId: string }[] = [
  { mode: 'cpu', art: 'battle', label: 'CPU対戦', desc: 'コンピューターと対戦', testId: 'mode-cpu' },
  { mode: 'solo', art: 'decks', label: '1人回し', desc: '両方のプレイヤーを操作', testId: 'mode-solo' },
  { mode: 'online', art: 'online', label: 'オンライン', desc: '部屋コードで友達と', testId: 'mode-online' },
];

/** 外部AIの窓口は開発サーバー（npm run dev）にしかないので、公開版では出さない */
const OPPONENTS: Partial<Record<Opponent, string>> = {
  ...DIFFICULTY_LABEL,
  ...(import.meta.env.DEV ? { agent: '外部AI：Muse や Claude などが操作' } : {}),
};

/** 対戦開始：対戦方法（上）｜自分のデッキ VS 相手のデッキ｜強さ・先攻・開始（下） */
export function BattleSetupScreen() {
  const { decks, registry, settings, touchRecent, go } = useApp();
  const start = useBattle((s) => s.start);
  const [mode, setMode] = useState<BattleMode>('cpu');
  const [mine, setMine] = useState(decks[0]?.id ?? '');
  const [theirs, setTheirs] = useState(decks[1]?.id ?? decks[0]?.id ?? '');
  const [difficulty, setDifficulty] = useState<Opponent>('normal');
  const [first, setFirst] = useState<'random' | '0' | '1'>('random');
  const d0 = decks.find((d) => d.id === mine);
  const d1 = decks.find((d) => d.id === theirs);
  const legal = (id?: string) => {
    const d = decks.find((x) => x.id === id);
    return !!d && isDeckLegal(d, settings.format, registry);
  };
  const ok = d0 && d1 && legal(mine) && legal(theirs);
  const cpu = mode === 'cpu';
  const [copied, setCopied] = useState(false);
  const agentPrompt = `このPCで動いているデュエマの対戦相手をしてください。${location.origin}/ai を GET すると使い方が出ます。決着がつくまで続けてください。`;

  return (
    <div className="screen fill">
      <Header title="対戦開始" sub={<span className="muted">デッキと対戦方法を選んでください</span>} />
      <div className="setup-body battle">
        <div className="setup-modes">
          {MODES.map((m) => (
            <button
              key={m.mode}
              className={'home-tile setup-mode art-' + m.art + (m.mode === mode ? ' on' : '')}
              onClick={() => (m.mode === 'online' ? go('online') : setMode(m.mode))}
              data-testid={m.testId}
              aria-pressed={m.mode === mode}
            >
              <b>{m.label}</b>
              <small>{m.desc}</small>
            </button>
          ))}
        </div>

        <DeckPicker label={cpu ? 'あなたのデッキ' : 'プレイヤー1のデッキ'} value={mine} onChange={setMine} testId="deck-0" />
        <div className="vs-mark" aria-hidden>VS</div>
        <DeckPicker label={cpu ? 'CPU のデッキ' : 'プレイヤー2のデッキ'} value={theirs} onChange={setTheirs} testId="deck-1" accent="red" />

        <section className="panel setup-bar">
          {cpu && (
            <div className="setup-option">
              <div className="panel-title">
                CPU の強さ <span>{OPPONENTS[difficulty]!.split('：')[1]}</span>
              </div>
              <div className="segmented">
                {(Object.keys(OPPONENTS) as Opponent[]).map((d) => (
                  <button key={d} className={d === difficulty ? 'on' : ''} onClick={() => setDifficulty(d)} title={OPPONENTS[d]} data-testid={`difficulty-${d}`}>
                    {OPPONENTS[d]!.split('：')[0]}
                  </button>
                ))}
              </div>
              {difficulty === 'agent' && (
                <button className="small" data-testid="copy-agent-prompt" title={agentPrompt} onClick={() => void navigator.clipboard.writeText(agentPrompt).then(() => setCopied(true))}>
                  {copied ? 'コピーしました。AIに送ってください' : 'AIへの依頼文をコピー'}
                </button>
              )}
            </div>
          )}

          <div className="setup-option">
            <div className="panel-title">先攻</div>
            <div className="segmented">
              {([['random', 'ランダム'], ['0', cpu ? 'あなた' : 'プレイヤー1'], ['1', cpu ? 'CPU' : 'プレイヤー2']] as const).map(([v, l]) => (
                <button key={v} className={first === v ? 'on' : ''} onClick={() => setFirst(v)}>{l}</button>
              ))}
            </div>
          </div>

          <div className="setup-go">
            {decks.length === 0 && <p className="muted small">デッキがありません。公式カード検索でカードを保存し、デッキ構築で40枚のデッキを作ってください。</p>}
            {decks.length > 0 && !ok && <p className="ng small">構築ルールを満たすデッキを選んでください（デッキ構築画面で確認できます）</p>}
            <button
              className="gold start-btn"
              disabled={!ok}
              data-testid="start-battle"
              onClick={() => {
                void touchRecent(d0!.id);
                start({ mode, decks: [d0!, d1!], difficulty, firstPlayer: first === 'random' ? undefined : (Number(first) as PlayerId) });
              }}
            >
              ⚔ 対戦開始
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

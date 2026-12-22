import { LOOP_MAX } from '../../core/engine/loop';
import { other, type Action, type GameState, type PlayerId } from '../../core/engine/types';

/** ループ証明の記録中・承認待ちの帯 */
export function LoopBar({ g, canControl, act }: { g: GameState; canControl: (p: PlayerId) => boolean; act: (a: Action) => void }) {
  const loop = g.loop;
  if (!loop || g.gameOverReason !== null) return null;
  const { player, steps, proposal } = loop;
  const opponent = other(player);
  const prove = () => {
    const n = prompt(`何回くり返しますか？（1〜${LOOP_MAX}）`, '10');
    if (n) act({ type: 'LOOP_PROVE', player, count: Number(n) });
  };
  return (
    <div className="loop-bar" role="status" data-testid="loop-bar">
      {proposal ? (
        <span>
          <b>{g.players[player].name}のループ宣言：{proposal.count}回</b>
          <small>記録した{steps.length}手をくり返します。1周につき {proposal.delta.join('、') || '増減なし'}</small>
        </span>
      ) : (
        <span>
          <b>ループ記録中（{steps.length}手）</b>
          <small>1周分を操作してから「証明する」を押してください</small>
        </span>
      )}
      {!proposal && canControl(player) && <button className="primary" disabled={!steps.length} onClick={prove}>証明する</button>}
      {proposal && canControl(opponent) && (
        <>
          <button className="primary" onClick={() => act({ type: 'LOOP_ANSWER', player: opponent, accept: true })}>認める</button>
          <button onClick={() => act({ type: 'LOOP_ANSWER', player: opponent, accept: false })}>認めない</button>
        </>
      )}
      {canControl(player) && <button onClick={() => act({ type: 'LOOP_CANCEL', player })}>やめる</button>}
    </div>
  );
}

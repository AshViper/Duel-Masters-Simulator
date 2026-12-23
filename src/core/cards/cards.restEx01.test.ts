import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX01 } from './officialRestEx01';

// 手動が残っていた公式カードの文（officialRestEx01.ts）
const L = lineFinder(REST_EX01);
const h = harness({
  chain: spell('チェーン', L('この呪文を裏向きにし')),
  nworld: c('ワールド', L('各プレイヤーは自身の手札と墓地'), { race: 'サイバー・コマンド' }),
  civ: c('ディアボロス', L('火のクリーチャー、自然のクリーチャー')),
  foe: c('敵', [], { civ: '火' }),
  castle: c('城', L('かわりに自分のシールドを１つ手札に加えてもよい'), { type: '城' }),
  attacker: c('攻撃役', [], { power: '3000' }),
});
const { T, put, cast, attack, setup, zone, bodies } = h;

describe('ex01', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('唱えた呪文は裏向きのシールドになり、シールドを1つ墓地に置く', () => {
    let s = setup();
    bodies(s, 0, 'shield', 2);
    s = cast(s, T.chain.id);
    expect(s.players[0].zones.shield).toHaveLength(2);
    expect(s.players[0].zones.graveyard).toHaveLength(1);
  });
  it('各プレイヤーは手札と墓地を山札に戻して5枚引く', () => {
    let s = setup();
    for (const p of [0, 1] as const) {
      bodies(s, p, 'graveyard', 3);
      bodies(s, p, 'deck', 10);
    }
    s = cast(s, T.nworld.id);
    expect(s.players[0].zones.hand).toHaveLength(5);
    expect(s.players[1].zones.hand).toHaveLength(5);
    expect(s.players[1].zones.graveyard).toHaveLength(0);
  });
  it('攻撃時に相手の該当する文明のクリーチャーを破壊する', () => {
    let s = setup();
    const a = put(s, 0, T.civ.id, 'battle');
    const v = put(s, 1, T.foe.id, 'battle');
    bodies(s, 1, 'shield', 2);
    s = attack(s, a);
    expect(zone(s, v)).toEqual(['graveyard']);
  });
  it('城のシールドがブレイクされる時、かわりに別のシールドを手札に加えられる', () => {
    let s = setup();
    const a = put(s, 0, T.attacker.id, 'battle');
    const [x, y] = bodies(s, 1, 'shield', 2);
    const k = put(s, 1, T.castle.id, 'shield');
    s.players[1].zones.shield = s.players[1].zones.shield.filter((i) => i !== k);
    s.cards[k].faceUp = true;
    s.cards[x].under = [k];
    s = attack(s, a, undefined, (p) => (p.candidates?.includes(y) && p.min === 0 ? [y] : p.candidates?.includes(x) ? [x] : undefined));
    expect(zone(s, x, y)).toEqual(['shield', 'hand']);
  });
});

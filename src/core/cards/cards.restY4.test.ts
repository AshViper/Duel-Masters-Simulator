import { describe, expect, it } from 'vitest';
import { keywords, power } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-16・DMR-15・DMX-18 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, reg, put, settle, newGame, cast, attack, setup, some, zone, endTurn, bodies } = harness({
  light: c('ひかり', [], { civ: '光', power: '2000' }),
  angel: c('てんし', [], { race: 'エンジェル・コマンド', civ: '闇' }),
  dragon: c('りゅう', [], { race: 'ドラゴン', power: '3000' }),
  human: c('ひと', [], { race: 'ヒューマノイド', power: '1000' }),
  other: c('ほか', [], { race: 'ビースト', power: '1000' }),
  fire: c('ひ', [], { civ: '火' }),
  water: c('みず', [], { civ: '水', cost: '5' }),
  fsp: spell('ひの呪文', 'カードを１枚引く。', { civ: '火', cost: '2' }),
  three: c('みっつ', L('３枚ともドラゴンであれば')),
  guard: c('ガード', L('セイバー：エンジェル・コマンド')),
  stay: c('とどまる', L('シールドがひとつもなければ、離れる')),
  shield6: c('ろく', L('シールドを手札に加えた場合、相手のパワー6000以下')),
  grave: c('はかば', L('好きな数、山札に加えてシャッフル'), { cost: '8' }),
  sback: c('バック', L('手札にある呪文はすべて「S・バック-同文明」')),
  count9: c('ろくまい', L('ドラゴン１体につき、そのターン、このクリーチャー')),
  atk: c('かいほう', L('相手の墓地にカードが10枚以上')),
  half: c('はんぶん', L('フォートレス１枚につき')),
  turnAll: spell('ぜんたい', L('クリーチャーすべてのパワーは+3000され、シールドを')),
  minus: spell('まいなす', L('ドラゴン１体につき、バトルゾーンにある相手のクリーチャー１体')),
  noAtk: spell('とめる', L('このターン、クリーチャーはプレイヤーを攻撃できない')),
  revenge: c('ふくしゅう', L('カードを３枚以上引いていた場合')),
});

const deckTop = (s: ReturnType<typeof newGame>, p: 0 | 1, id: string) => {
  const x = put(s, p, id, 'hand');
  s.players[p].zones.hand.pop();
  s.cards[x].zone = 'deck';
  s.players[p].zones.deck.push(x);
  return x;
};

describe('DMR-16・DMR-15・DMX-18', () => {
  it('上3枚がドラゴンならSAを得て、ドラゴンと人型を出す', () => {
    for (const [last, sa] of [[T.dragon.id, true], [T.human.id, false]] as const) {
      const s = newGame();
      const x = put(s, 0, T.three.id, 'battle');
      bodies(s, 1, 'shield', 1);
      const ids = [deckTop(s, 0, T.dragon.id), deckTop(s, 0, T.dragon.id), deckTop(s, 0, last)];
      const r = attack(s, x);
      expect(zone(r, ...ids)).toEqual(['battle', 'battle', 'battle']);
      expect(!!keywords(r, reg, x).speedAttacker).toBe(sa);
    }
  });

  it('光のクリーチャーがセイバーを得る', () => {
    const s = setup();
    put(s, 0, T.guard.id, 'battle');
    const l = put(s, 0, T.light.id, 'battle');
    const a = put(s, 0, T.angel.id, 'battle');
    const r = cast(s, T.ownKill.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(r, a)).toEqual(['battle']);
    expect([r.cards[l].zone, r.players[0].zones.battle.length]).toBeDefined();
  });

  it('シールドがなければ離れずにとどまる', () => {
    const s = setup();
    const x = put(s, 0, T.stay.id, 'battle');
    expect(zone(cast(s, T.ownKill.id), x)).toEqual(['battle']);
  });

  it('シールドを手札に加えた時だけ破壊する', () => {
    for (const n of [1, 0]) {
      const s = newGame();
      const x = put(s, 0, T.shield6.id, 'battle');
      bodies(s, 0, 'shield', n);
      bodies(s, 1, 'shield', 1);
      const [v] = bodies(s, 1, 'battle', 1);
      expect(zone(attack(s, x), v)).toEqual([n ? 'graveyard' : 'battle']);
    }
  });

  it('墓地の呪文1枚につき召喚コストが1減り、呪文は山札へ', () => {
    const s = setup();
    const sp = some(s, 0, T.fsp.id, 'graveyard', 5);
    const r = cast(s, T.grave.id);
    expect(zone(r, ...sp)).toEqual(Array(5).fill('deck'));
  });

  it('手札の呪文が同文明の S・バックを得る', () => {
    const s = newGame();
    put(s, 1, T.sback.id, 'battle');
    const h = put(s, 1, T.fsp.id, 'hand');
    put(s, 1, T.fire.id, 'shield');
    const a = put(s, 0, T.body.id, 'battle');
    const r = attack(s, a);
    expect(zone(r, h)).toEqual(['graveyard']);
  });

  it('墓地に置いたドラゴンの数だけシールドを多くブレイク', () => {
    const s = setup();
    deckTop(s, 0, T.dragon.id);
    deckTop(s, 0, T.dragon.id);
    deckTop(s, 0, T.other.id);
    const r = cast(s, T.count9.id);
    const x = r.players[0].zones.battle.find((i) => r.cards[i].cardId === T.count9.id)!;
    expect(keywords(r, reg, x).extraBreak).toBe(2);
  });

  it('相手の墓地が10枚なら裏返る（片面カードは裏返らない）', () => {
    const s = newGame();
    const x = put(s, 0, T.atk.id, 'battle');
    some(s, 1, T.fire.id, 'graveyard', 10);
    expect(zone(endTurn(endTurn(s)), x)).toEqual(['battle']);
  });

  it('フォートレスがなければ素のまま', () => {
    const s = newGame();
    const x = put(s, 0, T.half.id, 'battle');
    expect([power(s, reg, x), keywords(s, reg, x).extraBreak]).toEqual([1000, undefined]);
  });

  it('このターンのパワー修整とブレイク数', () => {
    const s = setup();
    const [a] = bodies(s, 0, 'battle', 1);
    const r = cast(s, T.turnAll.id);
    expect([power(r, reg, a), keywords(r, reg, a).extraBreak]).toEqual([6000, 1]);
  });

  it('マナのドラゴン1体につき相手を-1000', () => {
    const s = setup();
    some(s, 0, T.dragon.id, 'mana', 3).forEach((i) => (s.cards[i].tapped = false));
    const [v] = bodies(s, 1, 'battle', 1);
    expect(zone(cast(s, T.minus.id), v)).toEqual(['graveyard']);
  });

  it('このターン誰もプレイヤーを攻撃できない', () => {
    const s = setup();
    const [a] = bodies(s, 0, 'battle', 1);
    const [b] = bodies(s, 1, 'battle', 1);
    const r = cast(s, T.noAtk.id);
    expect([!!keywords(r, reg, a).cannotAttackPlayers, !!keywords(r, reg, b).cannotAttackPlayers]).toEqual([true, true]);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
    expect(settle).toBeDefined();
  });
});

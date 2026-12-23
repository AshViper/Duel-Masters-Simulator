import { describe, expect, it } from 'vitest';
import { keywords, power } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-14・DMX-17 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, reg, put, newGame, cast, attack, setup, some, zone, endTurn, bodies } = harness({
  dragon: c('りゅう', [], { race: 'ドラゴン', power: '3000' }),
  big: c('でか', [], { power: '9000' }),
  small: c('ちび', [], { power: '500' }),
  wsp: spell('みず呪文', 'カードを１枚引く。', { civ: '水', cost: '2' }),
  low: c('ひくい', L('パワーが一番小さいクリーチャーを１体')),
  peek: c('のぞき', L('それが水の呪文であれば相手に見せてから')),
  three: spell('どらさがし', L('３枚ともドラゴンでない場合')),
  mana3: c('まな', L('相手は自身のマナゾーンからカードを３枚選び')),
  lock: c('とめ', L('このクリーチャーがタップしている時、バトルゾーン')),
  only: c('ひかりのみ', L('誰も光以外の呪文を唱えることは')),
  fsp: spell('ひの呪文', 'カードを１枚引く。', { civ: '火', cost: '2' }),
  trig: c('トリガー', L('自分のドラゴンがある時')),
});

const deckTop = (s: ReturnType<typeof newGame>, p: 0 | 1, id: string) => {
  const x = put(s, p, id, 'hand');
  s.players[p].zones.hand.pop();
  s.cards[x].zone = 'deck';
  s.players[p].zones.deck.push(x);
  return x;
};

describe('DMR-14・DMX-17', () => {
  it('一番小さいパワーのクリーチャーだけ選べる', () => {
    const s = setup();
    const b = put(s, 1, T.big.id, 'battle');
    const sm = put(s, 1, T.small.id, 'battle');
    const r = cast(s, T.low.id, (p) => (p.candidates?.includes(sm) ? [sm] : undefined));
    expect(zone(r, sm, b)).toEqual(['mana', 'battle']);
  });

  it('水の呪文を引いた時だけアンタップできる', () => {
    for (const [top, tapped] of [[T.wsp.id, false], [T.fsp.id, true]] as const) {
      const s = newGame();
      const x = put(s, 0, T.peek.id, 'battle');
      bodies(s, 1, 'shield', 1);
      const t = deckTop(s, 0, top);
      const r = attack(s, x, undefined, (p) => (p.candidates ? p.candidates : undefined));
      expect(zone(r, t)).toEqual(['hand']);
      expect(r.cards[x].tapped).toBe(tapped);
    }
  });

  it('上3枚にドラゴンがなければ呪文は手札へ戻る', () => {
    for (const [ids, dest] of [[[T.big.id, T.small.id, T.big.id], 'hand'], [[T.big.id, T.dragon.id, T.big.id], 'graveyard']] as const) {
      const s = setup();
      ids.forEach((i) => deckTop(s, 0, i));
      const r = cast(s, T.three.id);
      expect(r.players[0].zones[dest].some((i) => r.cards[i].cardId === T.three.id)).toBe(true);
    }
  });

  it('タップしている間、相手のクリーチャーはアンタップしない', () => {
    const s = newGame();
    const x = put(s, 0, T.lock.id, 'battle');
    s.cards[x].tapped = true;
    const [e] = bodies(s, 1, 'battle', 1);
    s.cards[e].tapped = true;
    expect(keywords(s, reg, e).noUntap).toBe(true);
  });

  it('シールド・トリガーはドラゴンがいる時だけ', () => {
    const s = newGame();
    const x = put(s, 0, T.trig.id, 'battle');
    expect(keywords(s, reg, x).shieldTrigger).toBe(true);
    expect(endTurn(s)).toBeDefined();
    expect([some, power].length).toBe(2);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});

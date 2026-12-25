import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell, type Pick } from '../testing/cardHarness';
import { REST_HC } from './officialRestHC';

// officialRestHC.ts の定義がエンジンで動く
const L = lineFinder(REST_HC);
const isSpell = (line: string) => !!REST_HC[line].abilities?.some((a) => a.when === 'onCast');
const none: Pick = (p) => (p.kind === 'selectCards' ? [] : undefined);

const KIRI = 'このクリーチャーがバトルに勝った時、コスト７以下のクリーチャーを\n\n１体、自分のマナゾーンから出してもよい。';

const { T, put, cast, foeCast, setup, zone, attack, endTurn } = harness({
  kiri: c('きりてむ', [KIRI], { power: '9000' }),
  nature: c('しぜん', [], { civ: '自然', cost: '3' }),
  pagos: c('ぱごす', [L('自然のコスト５以下')]),
  peekHand: c('がいさーが', [L('それが進化ではないドラゴンまたは')], { type: 'ドラグハート・ウエポン' }),
  peekPut: c('ばとらい刃', [L('ドラゴンまたはヒューマノイドなら出す')], { type: 'ドラグハート・ウエポン' }),
  dragon: c('どら', [], { race: 'アーマード・ドラゴン' }),
  human: c('ひと', [], { race: 'ヒューマノイド' }),
  batorai: c('ばとらい武神', [L('すべて出す。こうして表向き')], { power: '9000' }),
  samurai: c('さむらい', [], { race: 'サムライ' }),
  rodomia: c('ろどみあ', [L('サムライとバトルする時')], { power: '9000' }),
  master: c('じょにー', [L('マスター・ブレイカー'), 'スピードアタッカー'], { power: '9000' }),
  sleeper: c('しゅうまつ', [L('４体以上離れていれば')]),
  mekura: c('めくら', [L('メカ・メクレイド５する')], { power: '9000' }),
  meka: c('めか', [], { race: 'メカ', cost: '5' }),
  watcher: c('かんし', [L('コスト８以上のカードを使った時')]),
  cheap: spell('やすい', 'カードを１枚引く。', { cost: '7' }),
  huge: c('きょだい', [], { cost: '8' }),
  handTax: c('ぜい', [L('手札以外から自身のマナゾーン')]),
  charge: spell('ちゃーじ', '自分の墓地からカードを１枚、マナゾーンに置く。'),
  drill: c('どりる', [L('相手の山札または墓地から')]),
  martus: c('まるたす', [L('パワーは+4000される')], { power: '1000' }),
  back: spell('かいしゅう', '自分のマナゾーンからカードを１枚、手札に戻す。'),
  cyber: spell('さいばー', L('サイバーロードがあれば')),
  lord: c('ろーど', [], { race: 'サイバーロード' }),
  wall: c('かべ', [L('相手はシールドゾーンにカードを置けない')]),
  shieldUp: spell('しーるど', '自分の山札の上から１枚目をシールド化する。'),
});
const drop = (s: ReturnType<typeof setup>, x: string) => s.cards[x].zone;

describe('officialRestHC の定義', () => {
  it('定義した文はすべて全自動', () => {
    const cards = Object.keys(REST_HC).map((line, i) => (isSpell(line) ? spell(`hc${i}`, line) : c(`hc${i}`, line)));
    expect(cards.filter((d) => d.support !== 'full').map((d) => d.text)).toEqual([]);
  });

  it('途中改行された「１体、自分のマナゾーンから」は前の文とつながる', () => {
    expect(T.kiri.support).toBe('full');
    const s = setup();
    const a = put(s, 0, T.kiri.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    s.cards[f].tapped = true;
    const m = put(s, 0, T.body.id, 'mana');
    expect(zone(attack(s, a, f, (p) => (p.candidates?.includes(m) ? [m] : undefined)), m)).toEqual(['battle']);
  });

  it('手札から召喚した時、自然のコスト５以下のクリーチャーをマナから出せる', () => {
    const s = setup();
    put(s, 0, T.pagos.id, 'battle');
    const n = put(s, 0, T.nature.id, 'mana');
    expect(drop(cast(s, T.body.id, (p) => (p.candidates?.includes(n) ? [n] : undefined)), n)).toBe('battle');
  });

  it('装備クリーチャーの攻撃で、当たりは手札・バトルゾーン、外れは山札の下', () => {
    for (const [weapon, top, to] of [[T.peekHand.id, T.dragon.id, 'hand'], [T.peekPut.id, T.human.id, 'battle'], [T.peekPut.id, T.body.id, 'deck']] as const) {
      const s = setup();
      const a = put(s, 0, T.body.id, 'battle');
      const w = put(s, 0, weapon, 'battle');
      s.cards[w].equippedTo = a;
      const t = put(s, 0, top, 'deck');
      const r = attack(s, a);
      expect(drop(r, t)).toBe(to);
      if (to === 'deck') expect(r.players[0].zones.deck[0]).toBe(t);
    }
  });

  it('３枚ともドラゴンなら全部出て、自分のクリーチャーがスピードアタッカーになる。混ざれば出るだけ', () => {
    for (const [third, fast] of [[T.dragon.id, true], [T.human.id, false]] as const) {
      const s = setup();
      const a = put(s, 0, T.batorai.id, 'battle');
      const tops = [T.dragon.id, T.dragon.id, third].map((id) => put(s, 0, id, 'deck'));
      const r = attack(s, a);
      expect(zone(r, ...tops)).toEqual(['battle', 'battle', 'battle']);
      expect(JSON.stringify(r).includes('speedAttacker')).toBe(fast);
    }
  });

  it('サムライとのバトルで呪文を山札から手札に加える', () => {
    const s = setup();
    const a = put(s, 0, T.rodomia.id, 'battle');
    const f = put(s, 1, T.samurai.id, 'battle');
    s.cards[f].tapped = true;
    const x = put(s, 0, T.sp.id, 'deck');
    expect(drop(attack(s, a, f, (p) => (p.candidates?.includes(x) ? [x] : undefined)), x)).toBe('hand');
  });

  it('出たターンは、ブレイクの前に相手クリーチャーを破壊する', () => {
    for (const [entered, to] of [[3, 'graveyard'], [0, 'battle']] as const) {
      const s = setup();
      const a = put(s, 0, T.master.id, 'battle');
      s.cards[a].enteredTurn = entered;
      const f = put(s, 1, T.body.id, 'battle');
      put(s, 1, T.body.id, 'shield');
      const r = attack(s, a);
      expect(drop(r, f)).toBe(to);
    }
  });

  it('相手のターンの終わりに、４体以上離れていれば召喚できる', () => {
    for (const [n, to] of [[4, 'battle'], [3, 'hand']] as const) {
      const s = setup();
      const mine = Array.from({ length: n }, () => put(s, 0, T.body.id, 'battle'));
      const x = put(s, 0, T.sleeper.id, 'hand');
      let t = endTurn(s);
      for (let i = 0; i < 6; i++) t.cards[put(t, 1, T.mana.id, 'mana')].tapped = false;
      for (const m of mine) t = foeCast(t, T.foeKill.id, (p) => (p.candidates?.includes(m) ? [m] : undefined));
      expect(drop(endTurn(t), x)).toBe(to);
    }
  });

  it('メカをタップしたらメクレイドする。タップしなければしない', () => {
    for (const tapIt of [true, false]) {
      const s = setup();
      const a = put(s, 0, T.mekura.id, 'battle');
      const m = put(s, 0, T.meka.id, 'battle');
      const t = put(s, 0, T.meka.id, 'deck');
      const r = attack(s, a, undefined, tapIt ? undefined : none);
      expect([r.cards[m].tapped, drop(r, t)]).toEqual(tapIt ? [true, 'battle'] : [false, 'deck']);
    }
  });

  it('相手がコスト８以上を使うと、手札のコスト７以下の呪文を唱える', () => {
    const s = setup();
    put(s, 0, T.watcher.id, 'battle');
    const x = put(s, 0, T.cheap.id, 'hand');
    let t = endTurn(s);
    for (let i = 0; i < 8; i++) t.cards[put(t, 1, T.mana.id, 'mana')].tapped = false;
    expect(drop(foeCast(t, T.huge.id), x)).toBe('graveyard');
  });

  it('相手が手札以外からマナに置くと、相手は手札を捨てる', () => {
    const s = setup();
    put(s, 0, T.handTax.id, 'battle');
    let t = endTurn(s);
    for (let i = 0; i < 3; i++) t.cards[put(t, 1, T.mana.id, 'mana')].tapped = false;
    const h = put(t, 1, T.body.id, 'hand');
    const g = put(t, 1, T.body.id, 'graveyard');
    const r = foeCast(t, T.charge.id, (p) => (p.candidates?.includes(g) ? [g] : p.candidates?.includes(h) ? [h] : undefined));
    expect(zone(r, g, h)).toEqual(['mana', 'graveyard']);
  });

  it('相手の墓地からマナに置かれると、相手はマナを山札の下に置く', () => {
    const s = setup();
    let t = endTurn(s);
    for (let i = 0; i < 3; i++) t.cards[put(t, 1, T.mana.id, 'mana')].tapped = false;
    put(t, 0, T.drill.id, 'battle');
    const g = put(t, 1, T.body.id, 'graveyard');
    const before = t.players[1].zones.mana.length;
    const r = foeCast(t, T.charge.id, (p) => (p.candidates?.includes(g) ? [g] : undefined));
    expect(r.players[1].zones.mana.length).toBe(before);
  });

  it('マナから離れるとパワー+4000', () => {
    const s = setup();
    const a = put(s, 0, T.martus.id, 'battle');
    const r = cast(s, T.back.id);
    expect(r.cards[a].powerModTurn).toBe(4000);
  });

  it('引いてもよい。サイバーロードがあれば引いて手札を山札の下に', () => {
    const s = setup();
    put(s, 0, T.lord.id, 'battle');
    const n = s.players[0].zones.deck.length;
    const r = cast(s, T.cyber.id);
    expect([r.players[0].zones.hand.length, r.players[0].zones.deck.length]).toEqual([1, n - 1]);
  });

  it('相手のターン中、相手だけシールドを置けない', () => {
    const s = setup();
    put(s, 0, T.wall.id, 'battle');
    expect(cast(s, T.shieldUp.id).players[0].zones.shield.length).toBe(1);
    let t = endTurn(cast(setup(), T.sp.id));
    put(t, 0, T.wall.id, 'battle');
    for (let i = 0; i < 2; i++) t.cards[put(t, 1, T.mana.id, 'mana')].tapped = false;
    t = foeCast(t, T.shieldUp.id);
    expect(t.players[1].zones.shield.length).toBe(0);
  });

});

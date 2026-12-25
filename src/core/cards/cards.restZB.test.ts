import { describe, expect, it } from 'vitest';
import { Ctx } from '../engine/engine';
import { c, harness, lineFinder, spell, type Pick } from '../testing/cardHarness';
import { REST_ZB } from './officialRestZB';

// officialRestZB.ts の定義がエンジンで動く
const L = lineFinder(REST_ZB);
const none: Pick = (p) => (p.kind === 'selectCards' ? [] : undefined);
const opt = (i: number): Pick => (p) => (p.kind === 'chooseMode' ? [String(i)] : undefined);

const { T, reg, put, cast, setup, attack, some, endTurn, settle, act, bodies } = harness({
  ramen: c('らーめん', [L('ラーメン一丁')]),
  noLose: c('ざめい', [L('以外の方法でゲームに負けない')]),
  jorry: c('じょりー', [L('唱えられない')], { race: 'ジョーカーズ' }),
  joker: c('じょーかー', [], { race: 'ジョーカーズ' }),
  baramon: c('ばらもん', [L('同じ枚数になるまで')]),
  kero: c('けろ', ['スペース・チャージ：多色（自分のマナゾーンに多色カードが置かれた時、このクリーチャーの q 能力を使ってもよい）', 'q ' + L('シールドとして持ち主')]),
  itada: c('いただき', ['スペース・チャージ：多色（自分のマナゾーンに多色カードが置かれた時、このクリーチャーの q 能力を使ってもよい）', 'q ' + L('すべての文明のカードとして扱う')]),
  azuchi: c('あづち', [L('かわりにこのクリーチャーをタップ')], { power: '8000' }),
  xana: c('ざなどぅ', [L('一番下のカードを表向き')]),
  dosukoi: c('どすこい', [L('パワーアタッカー+5000')]),
  kiru: c('きる', [L('さらに-1000')]),
  psy: c('さいきっく', [], { type: 'サイキック・クリーチャー' }),
  merabito: c('めら', [L('マスター・メラビート')]),
  danke: c('だんけ', [L('そのシールドの上に置く')]),
  romanov: c('ろま', [L('メテオバーン')]),
  katsudon: c('かつ', [L('アウトレイジであれば')]),
  outrage: c('あうと', [], { race: 'アウトレイジ' }),
  jii: c('じい', [L('でんぢゃら')]),
  tsukkomi: c('まと', [L('ツッコん')]),
  verbena: c('ばーべな', [L('そのエレメント以下')]),
  win: spell('ざんふだ', L('気にいった')),
  texas: spell('てきさす', L('山札の上からバトルゾーンに戻す')),
  latorie: c('らと', [L('コストが違う')]),
  abyss: c('あびす', [L('EXライフ」シールドがなければ')]),
  manifest: c('まに', [L('このターンの後に自分のターン')]),
  tsura: c('つら', [L('裏向きのカードを２枚')]),
  moru: c('もる', [L('アーマード・ドラゴン')]),
  armored: c('あま', [], { race: 'アーマード・ドラゴン' }),
  bird: c('とり', [], { race: 'ファイアー・バード' }),
  nibai: c('にばい', [L('マナを２に')]),
  costly: c('こすと', [], { cost: '6', power: '6000' }),
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`g${n}`, c(`g${n}`, [], { cost: String(n) })])),
});
const zoneOf = (s: ReturnType<typeof setup>, i: string) => s.cards[i].zone;

describe('officialRestZB', () => {
  it('ラーメン：相手が選ばなければ全部', () => {
    const r = cast(setup(), T.ramen.id, opt(3));
    expect(r.players[0].zones.hand.length).toBe(2);
  });
  it('攻撃以外では負けない', () => {
    const s = setup();
    put(s, 0, T.noLose.id, 'battle');
    new Ctx(s, reg).gameOver(1, '山札切れ');
    expect(s.gameOverReason).toBeNull();
    new Ctx(s, reg).gameOver(1, 'ダイレクトアタック');
    expect(s.winner).toBe(1);
  });
  it('ジョリー：5枚以上なら選んだ文明の呪文を止める', () => {
    const s = setup();
    some(s, 0, T.joker.id, 'mana', 4);
    expect(cast(s, T.jorry.id, opt(2)).turnStatics.length).toBe(1);
  });
  it('バラモン：相手の手札の枚数まで引く', () => {
    const s = setup();
    bodies(s, 1, 'hand', 3);
    expect(cast(s, T.baramon.id).players[0].zones.hand.length).toBe(3);
  });
  it('ケロディス・イタダキ：多色がマナに置かれた時', () => {
    const s = setup();
    put(s, 0, T.kero.id, 'battle');
    put(s, 0, T.itada.id, 'battle');
    const a = put(s, 1, T.body.id, 'battle');
    const x = put(s, 0, T.mana.id, 'hand');
    s.phase = 'charge' as typeof s.phase;
    const r = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: x }), (p) => (p.candidates?.includes(a) ? [a] : p.kind === 'chooseMode' && JSON.stringify(p.options).includes('シールドに加える') ? ['2'] : undefined));
    expect(zoneOf(r, a)).not.toBe('battle');
    expect(r.turnStatics[0].static.type).toBe('ownAllCivs');
  });
  it('安土：他のかわりにタップしてバトルする', () => {
    const s = setup();
    const me = put(s, 0, T.body.id, 'battle');
    const z = put(s, 0, T.azuchi.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, me, foe);
    expect(zoneOf(r, me)).toBe('battle');
    expect(zoneOf(r, z)).toBe('graveyard');
  });
  it('ザナドゥ：離れた時、相手の山札の下を出せる', () => {
    const s = setup();
    const x = put(s, 0, T.xana.id, 'battle');
    const bottom = put(s, 1, T.body.id, 'deck');
    s.players[1].zones.deck = [bottom, ...s.players[1].zones.deck.filter((y) => y !== bottom)];
    expect(zoneOf(cast(s, T.ownKill.id, (p) => (p.candidates?.includes(x) ? [x] : undefined)), bottom)).toBe('battle');
  });
  it('ドスコイ：他の1体に与える', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    const r = cast(s, T.dosukoi.id);
    expect(JSON.stringify(r.cards[a])).toContain('5000');
  });
  it('キルマジロ：サイキックの分も下げる', () => {
    const s = setup();
    put(s, 0, T.psy.id, 'battle');
    const a = put(s, 1, T.costly.id, 'battle');
    const b = put(s, 1, T.body.id, 'battle');
    s.cards[b].tapped = false;
    const r = cast(s, T.kiru.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(r.cards[a].powerModTurn).toBe(-2000);
  });
  it('メラビート：J・O・Eがなければ何も出ない', () => {
    const s = setup();
    const j = put(s, 0, T.joker.id, 'hand');
    expect(zoneOf(cast(s, T.merabito.id), j)).toBe('hand');
  });
  it('ダンケ：裏向きのシールドに表向きを重ねる', () => {
    const r = cast(setup(), T.danke.id);
    const [sh] = r.players[0].zones.shield;
    expect(r.players[0].zones.shield.length).toBe(1);
    expect(r.cards[sh].under.length).toBe(1);
  });
  it('大邪眼：下を墓地に置いた数だけ相手の手札を山札の下へ', () => {
    const s = setup();
    const a = put(s, 0, T.romanov.id, 'battle');
    const u = put(s, 0, T.body.id, 'deck');
    s.players[0].zones.deck = s.players[0].zones.deck.filter((y) => y !== u);
    s.cards[u].zone = 'battle';
    s.cards[a].under = [u];
    bodies(s, 1, 'hand', 2);
    const r = attack(s, a);
    expect(r.players[1].zones.hand.length).toBeLessThan(2);
  });
  it('カツドン：2枚ともアウトレイジなら+7777', () => {
    const s = setup();
    const a = put(s, 0, T.katsudon.id, 'battle');
    for (let i = 0; i < 2; i++) {
      const x = put(s, 0, T.outrage.id, 'deck');
      s.players[0].zones.deck = [...s.players[0].zones.deck.filter((y) => y !== x), x];
    }
    expect(attack(s, a).cards[a].powerModTurn).toBe(7777);
  });
  it('じーさん：攻撃を止めてブレイクして破壊', () => {
    const s = setup();
    const j = put(s, 0, T.jii.id, 'battle');
    some(s, 0, T.body.id, 'shield', 1);
    some(s, 1, T.body.id, 'shield', 1);
    const a = put(s, 1, T.body.id, 'battle');
    s.activePlayer = 1;
    const r = attack(s, a, undefined, undefined, 1);
    expect(r.players[0].zones.shield.length).toBe(1);
    expect(r.players[1].zones.shield.length).toBe(0);
    expect(zoneOf(r, j)).toBe('graveyard');
  });
  it('ツッコミ・バーベナ：相手がタップせずに出した時', () => {
    for (const id of [T.tsukkomi.id, T.verbena.id]) {
      const s = setup();
      put(s, 0, id, 'battle');
      s.activePlayer = 1;
      const x = put(s, 1, T.revive.id, 'hand');
      const g = put(s, 1, T.body.id, 'graveyard');
      some(s, 1, T.mana.id, 'mana', 3).forEach((m) => (s.cards[m].tapped = false));
      const hand = s.players[0].zones.hand.length;
      const r = settle(act(s, { type: 'PLAY_CARD', player: 1, iid: x }));
      if (id === T.tsukkomi.id) expect(zoneOf(r, g)).toBe('deck');
      else expect(r.players[0].zones.hand.length).toBe(hand + 1);
    }
  });
  it('斬札：選べば手札、選ばなければ呪文が戻る', () => {
    const r = cast(setup(), T.win.id);
    expect(r.players[0].zones.hand.length).toBe(1);
    expect(r.players[0].zones.graveyard.length).toBe(3);
    const t = cast(setup(), T.win.id, none);
    expect(t.players[0].zones.hand.length).toBe(1);
    expect(t.players[0].zones.graveyard.length).toBe(3);
  });
  it('テキサス：出し直してブレイク', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    some(s, 1, T.body.id, 'shield', 2);
    const r = cast(s, T.texas.id);
    expect(zoneOf(r, a)).toBe('battle');
    expect(r.players[1].zones.shield.length).toBe(1);
  });
  it('ラトリエ：コストが8種類なら全部出せる', () => {
    const s = setup();
    put(s, 0, T.latorie.id, 'battle');
    const g = [2, 3, 4, 5, 6, 7, 8, 9].map((n) => put(s, 0, (T as Record<string, { id: string }>)[`g${n}`].id, 'graveyard'));
    const r = endTurn(s);
    expect(g.every((x) => zoneOf(r, x) === 'battle')).toBe(true);
  });
  it('アビス：EXライフがなければ+12000', async () => {
    const { power } = await import('../engine/queries');
    const s = setup();
    const a = put(s, 0, T.abyss.id, 'battle');
    expect(power(s, reg, a)).toBe(13000);
  });
  it('マニフェスト：下の6枚を戻して追加ターン', () => {
    const s = setup();
    const a = put(s, 0, T.manifest.id, 'battle');
    const under = s.players[0].zones.deck.splice(0, 6);
    under.forEach((u) => (s.cards[u].zone = 'battle'));
    s.cards[a].under = under;
    some(s, 1, T.body.id, 'shield', 5);
    const before = s.players[0].zones.deck.length;
    const r = attack(s, a);
    expect(r.players[0].zones.deck.length).toBe(before + 6);
    expect(endTurn(r).activePlayer).toBe(0);
  });
  it('ツラトゥストラ：裏向きマナ2枚を表向きにして残る', () => {
    const s = setup();
    const a = put(s, 0, T.tsura.id, 'battle');
    s.players[0].zones.mana.slice(0, 2).forEach((m) => (s.cards[m].faceUp = false));
    expect(zoneOf(cast(s, T.ownKill.id), a)).toBe('battle');
  });
  it('モルナルク：かわりに手札から出す', () => {
    const s = setup();
    put(s, 0, T.moru.id, 'battle');
    const a = put(s, 0, T.armored.id, 'battle');
    const b = put(s, 0, T.bird.id, 'hand');
    const r = cast(s, T.ownKill.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(zoneOf(r, a)).toBe('battle');
    expect(zoneOf(r, b)).toBe('battle');
  });
  it('ニバイ：マナ3枚でコスト6を出せる', () => {
    const s = setup(3);
    put(s, 0, T.nibai.id, 'battle');
    const x = put(s, 0, T.costly.id, 'hand');
    expect(zoneOf(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x })), x)).toBe('battle');
  });
});

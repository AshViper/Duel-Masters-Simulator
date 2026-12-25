import { describe, expect, it } from 'vitest';
import { Ctx } from '../engine/engine';
import { manaHasAllCivs, power, validEvolveSources, attackTargets, freeCastLocked } from '../engine/queries';
import { c, harness, lineFinder, spell, } from '../testing/cardHarness';
import { REST_ZC } from './officialRestZC';

// officialRestZC.ts の定義がエンジンで動く
const L = lineFinder(REST_ZC);

const { T, reg, put, act, cast, setup, attack, some, settle, bodies, foeCast } = harness({
  moruto: c('もると', [L('火のドラグハート')], { civ: '火' }),
  sword: c('けん', [], { civ: '火', cost: '2', type: 'ドラグハート・ウエポン' }),
  drag: c('どら', [], { race: 'アーマード・ドラゴン' }),
  baru: c('ばる', [L('マナ進化GV：ドラゴン')], { type: '進化クリーチャー' }),
  bades: c('ばで', [L('マナ進化GV-自然'), L('合計のパワー')], { type: '進化クリーチャー', power: '0' }),
  nat: c('し', [], { civ: '自然', power: '4000' }),
  romanov: c('ろま', [L('シールドゾーンを離れた')]),
  sofa: c('そふぁ', [L('合計よりコストが少なく'), 'このクリーチャーが出た時、このクリーチャーをタップする。']),
  cheap: c('やす', [], { cost: '1' }),
  utsugi: c('うつぎ', [L('各ターン、クリーチャーがはじめて')]),
  pana: c('ぱな', ['ブロッカー', L('バトルの後')], { power: '1000' }),
  harpoon: spell('はぷ', L('前のターンで')),
  giga: c('ぎが', [L('それができない場合')]),
  aza: c('あざ', [L('返霊15'), L('他のクリーチャーをすべて破壊')]),
  kaeshi: c('かえし', [L('自分を攻撃できない')]),
  alc: c('ある', [L('唱えられない')]),
  nebula: c('ねび', [L('零龍星雲')]),
  kare: c('かれ', [L('シャッフルする')]),
  crim: c('くり', [L('ファイアー・バード')]),
  bird: c('とり', [], { race: 'ファイアー・バード' }),
  trig: spell('とりが', 'S・トリガー'),
  oni: c('おに', [L('ヒューマノイド')]),
  human: c('ひゅ', [], { race: 'ヒューマノイド' }),
  silk: c('しる', [L('上に置くことはできない')]),
  neo: c('ねお', ['NEO進化：自分のクリーチャー1体の上に置いてもよい。']),
  shoin: c('しょう', [L('下にあるカード１枚につき、相手')]),
  max: spell('まっくす', L('レクスターズ')),
  joker: c('じょ', ['このクリーチャーが出た時、カードを1枚引く。'], { race: 'ジョーカーズ' }),
  negi: c('ねぎ', [L('ビートジョッキー')], { race: 'ビートジョッキー' }),
  beat: c('びー', [], { race: 'ビートジョッキー' }),
  final: c('ふぁい', [L('G(ギャラクシー)')]),
  bals: c('ばるす', [L('攻撃している自分のハンター')], { race: 'ハンター', cost: '6' }),
  hunter: c('はん', [], { race: 'ハンター', cost: '2' }),
  poseidon: c('ぽせ', [L('相手が選ぶ時')]),
  alien: c('えい', [], { race: 'エイリアン' }),
  momo: c('モモキング', [], { type: '進化クリーチャー', cost: '6' }),
  king: c('キング・モモ', [L('自分の手札からその上に')], { type: 'スター進化クリーチャー' }),
  danda: c('だんだ', [L('Jトルネード')]),
  ragi: c('らぎ', [L('ゴッドを攻撃する時')]),
  devil: c('べる', [L('アンタップされている進化ではない')]),
  knight: c('らいこう', [L('手札を１枚捨ててもよい')]),
  crystal: c('すいしょう', [L('水晶武装')]),
  trigDraw: spell('とりどろ', ['S・トリガー', 'カードを１枚引く。']),
  almeric: c('あるめ', [L('カード名をひとつ')]),
});
const zoneOf = (s: ReturnType<typeof setup>, i: string) => s.cards[i].zone;

describe('officialRestZC', () => {
  it('モルトSAGA：ドラゴンの数以下のコストのドラグハートを装備して出す', () => {
    const s = setup();
    some(s, 0, T.drag.id, 'mana', 2);
    const sw = put(s, 0, T.sword.id, 'hyperspatial');
    const r = cast(s, T.moruto.id);
    expect(zoneOf(r, sw)).toBe('battle');
    expect(r.cards[sw].equippedTo).toBeTruthy();
  });
  it('マナ進化GV：3体／3体まで、下の合計がパワー', () => {
    const s = setup();
    const d = some(s, 0, T.drag.id, 'mana', 3);
    const a = put(s, 0, T.baru.id, 'hand');
    expect(validEvolveSources(s, reg, 0, a, d)).toBe(true);
    expect(validEvolveSources(s, reg, 0, a, d.slice(1))).toBe(false);
    const n = some(s, 0, T.nat.id, 'mana', 2);
    const b = put(s, 0, T.bades.id, 'hand');
    expect(validEvolveSources(s, reg, 0, b, n)).toBe(true);
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: b, evolveFrom: n }));
    expect(power(r, reg, b)).toBe(8000);
  });
  it('キング・ロマノフ：相手が選んだシールドをブレイクできる', () => {
    const s = setup();
    put(s, 0, T.romanov.id, 'battle');
    bodies(s, 0, 'shield', 1);
    bodies(s, 1, 'shield', 2);
    const a = put(s, 1, T.body.id, 'battle');
    s.activePlayer = 1;
    const r = attack(s, a, undefined, undefined, 1);
    expect(r.players[1].zones.shield.length).toBe(1);
  });
  it('ソファ：墓地に置いた2枚のコスト合計より少ないコストを破壊', () => {
    const s = setup();
    const a = put(s, 1, T.cheap.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    put(s, 0, T.body.id, 'deck');
    put(s, 0, T.big.id, 'deck');
    const r = cast(s, T.sofa.id);
    expect(zoneOf(r, a)).toBe('graveyard');
    expect(zoneOf(r, b)).toBe('battle');
  });
  it('ウツギ：攻撃した時に山札の上を手札かマナへ', () => {
    const s = setup();
    const u = put(s, 0, T.utsugi.id, 'battle');
    const top = put(s, 0, T.body.id, 'deck');
    const r = attack(s, u);
    expect(zoneOf(r, top)).not.toBe('deck');
  });
  it('パナオン：ブロックしたバトルの後に手札へ戻す', () => {
    const s = setup();
    const p = put(s, 1, T.pana.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    const r = attack(s, a, undefined, (x) => (x.kind === 'block' ? [p] : undefined));
    expect(zoneOf(r, a)).toBe('hand');
  });
  it('ハープーン：相手の前のターンにシールドが増えていれば3枚だけ残す', () => {
    const s = setup();
    bodies(s, 1, 'shield', 5);
    s.players[1].shieldsAddedLastOwnTurn = 1;
    const r = cast(s, T.harpoon.id);
    expect(r.players[1].zones.shield.length).toBe(3);
  });
  it('ギガジャドウ：クリーチャーがいなければシールドをブレイク', () => {
    const s = setup();
    bodies(s, 0, 'shield', 2);
    const f = put(s, 1, T.body.id, 'battle');
    bodies(s, 1, 'shield', 3);
    const r = cast(s, T.giga.id);
    expect(r.players[0].zones.shield.length).toBe(0);
    expect(zoneOf(r, f)).toBe('graveyard');
    expect(r.players[1].zones.shield.length).toBe(2);
  });
  it('アザファウスト：返霊で他を破壊し、1枚ずつ残してブレイク', () => {
    const s = setup();
    const a = put(s, 0, T.aza.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    bodies(s, 0, 'graveyard', 15);
    bodies(s, 0, 'shield', 3);
    bodies(s, 1, 'shield', 3);
    const r = attack(s, a);
    expect(zoneOf(r, f)).toBe('graveyard');
    expect(r.players[0].zones.shield.length).toBe(1);
    expect(r.players[1].zones.shield.length).toBeLessThanOrEqual(1);
  });
  it('返討ち：タップしていれば相手はプレイヤーを攻撃できない', () => {
    const s = setup();
    const k = put(s, 0, T.kaeshi.id, 'battle');
    s.cards[k].tapped = true;
    const a = put(s, 1, T.body.id, 'battle');
    s.activePlayer = 1;
    expect(attackTargets(s, reg, 1, a).some((t) => t.kind === 'player')).toBe(false);
  });
  it('アルカディアス：コストを支払わずに呪文を唱えられない', () => {
    const s = setup();
    put(s, 1, T.alc.id, 'battle');
    const x = put(s, 0, T.sp.id, 'hand');
    expect(freeCastLocked(s, reg, 0, x, 'main')).toBeTruthy();
    expect(cast(s, T.sp.id).players[0].zones.hand.length).toBeGreaterThan(0);
  });
  it('零龍星雲：墓地から出たら零無にリンクする能力が読める', () => {
    expect(T.nebula.abilities![0].when).toBe('onGraveLeft');
  });
  it('カレイコ：山札からマナに置けずシャッフルする', () => {
    const s = setup();
    put(s, 0, T.kare.id, 'battle');
    const top = put(s, 0, T.body.id, 'deck');
    new Ctx(s, reg).moveCard(top, 'mana');
    expect(zoneOf(s, top)).toBe('deck');
  });
  it('クリムゾン：鳥がブレイクしたS・トリガーは墓地', () => {
    const s = setup();
    put(s, 0, T.crim.id, 'battle');
    const b = put(s, 0, T.bird.id, 'battle');
    const sh = put(s, 1, T.trig.id, 'shield');
    expect(zoneOf(attack(s, b), sh)).toBe('graveyard');
  });
  it('鬼丸「爆」：上がヒューマノイドならとどまる', () => {
    const s = setup();
    const o = put(s, 0, T.oni.id, 'battle');
    const h = put(s, 0, T.human.id, 'deck');
    const r = cast(s, T.ownKill.id, (p) => (p.candidates?.includes(o) ? [o] : undefined));
    expect(zoneOf(r, o)).toBe('battle');
    expect(zoneOf(r, h)).toBe('deck');
  });
  it('シルキード：上に置けない', () => {
    const s = setup();
    put(s, 0, T.silk.id, 'battle');
    const n = put(s, 0, T.neo.id, 'hand');
    const sk = s.players[0].zones.battle[0];
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: n, evolveOn: sk })).toThrow();
  });
  it('ショーイン：下のカードの枚数だけ相手が破壊する', () => {
    const s = setup();
    const a = put(s, 0, T.shoin.id, 'battle');
    const u = put(s, 0, T.body.id, 'hand');
    s.players[0].zones.hand = s.players[0].zones.hand.filter((x) => x !== u);
    s.cards[u].zone = 'battle';
    s.cards[a].under = [u];
    const f = some(s, 1, T.body.id, 'battle', 2);
    const r = cast(s, T.ownKill.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(f.filter((x) => zoneOf(r, x) === 'graveyard').length).toBe(1);
  });
  it('MAXジョーカーズ：1枚ずつシールドとマナへ、ジョーカーズの能力を使う', () => {
    const s = setup();
    put(s, 0, T.body.id, 'deck');
    const j = put(s, 0, T.joker.id, 'deck');
    const r = cast(s, T.max.id, (p) => (p.candidates?.includes(j) ? [j] : undefined));
    expect(zoneOf(r, j)).toBe('mana');
    expect(r.players[0].zones.shield.length).toBe(1);
    expect(r.players[0].zones.hand.length).toBe(1);
  });
  it('ネズギアス：落ちたビートジョッキーの数だけ追加ブレイク', () => {
    const s = setup();
    const n = put(s, 0, T.negi.id, 'battle');
    some(s, 0, T.beat.id, 'deck', 2);
    bodies(s, 1, 'shield', 5);
    expect(attack(s, n).players[1].zones.shield.length).toBe(2);
  });
  it('FINALカイザー：すべてブレイクし、その後自分もすべて', () => {
    const s = setup();
    const k = put(s, 0, T.final.id, 'battle');
    bodies(s, 0, 'shield', 3);
    bodies(s, 1, 'shield', 3);
    const r = attack(s, k);
    expect(r.players[0].zones.shield.length).toBe(0);
    expect(r.players[1].zones.shield.length).toBe(0);
  });
  it('バルス：安いハンターを墓地から出せる', () => {
    const s = setup();
    const a = put(s, 0, T.bals.id, 'battle');
    const h = put(s, 0, T.hunter.id, 'deck');
    expect(zoneOf(attack(s, a), h)).toBe('battle');
  });
  it('ポセイドン：他のエイリアンが選ばれたら引く', () => {
    const s = setup();
    put(s, 0, T.poseidon.id, 'battle');
    const al = put(s, 0, T.alien.id, 'battle');
    s.activePlayer = 1;
    const m = put(s, 1, T.mana.id, 'mana');
    s.cards[m].tapped = false;
    const before = s.players[0].zones.hand.length;
    const r = foeCast(s, T.foeKill.id, (p) => (p.candidates?.includes(al) ? [al] : undefined));
    expect(r.players[0].zones.hand.length).toBe(before + 1);
  });
  it('キング・モモキング：出たモモキングの上に手札から重ねる', () => {
    const s = setup(9);
    const k = put(s, 0, T.king.id, 'hand');
    put(s, 0, T.body.id, 'battle');
    const m = put(s, 0, T.momo.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: m, evolveOn: s.players[0].zones.battle[0] }));
    expect(zoneOf(r, k)).toBe('battle');
  });
  it('ダンダルダ：戻したジョーカーズのコスト以下の呪文を唱える', () => {
    const s = setup();
    const d = put(s, 0, T.danda.id, 'battle');
    put(s, 0, T.joker.id, 'battle');
    const sp = put(s, 0, T.sp.id, 'graveyard');
    expect(zoneOf(attack(s, d), sp)).toBe('deck');
  });
  it('レイジング・ザックス／ベル・ヘル／アルメリックの誘発', () => {
    expect(T.ragi.abilities![0]).toMatchObject({ when: 'onAttack', viaEquip: true, oncePerTurn: true });
    expect(T.devil.abilities![0]).toMatchObject({ when: 'onTapAbility', noTap: true });
    const s = setup();
    const a = put(s, 0, T.almeric.id, 'battle');
    put(s, 0, T.cheap.id, 'shield');
    const r = attack(s, a, undefined, (p) => (p.kind === 'chooseMode' ? [String(p.options!.indexOf('やす'))] : undefined));
    expect(r.players[0].zones.shield.length).toBe(2);
  });
  it('雷光の聖騎士：ブレイクのかわりに手札を捨てる', () => {
    const s = setup();
    put(s, 1, T.knight.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    put(s, 1, T.body.id, 'shield');
    put(s, 1, T.body.id, 'hand');
    expect(attack(s, a).players[1].zones.shield.length).toBe(1);
  });
  it('水晶武装４：裏向きが4枚以上なら全文明', () => {
    const s = setup();
    put(s, 0, T.crystal.id, 'battle');
    const m = some(s, 0, T.body.id, 'mana', 4);
    expect(manaHasAllCivs(s, reg, 0, undefined, m[0])).toBe(false);
    for (const x of m) s.cards[x].faceUp = false;
    expect(manaHasAllCivs(s, reg, 0, undefined, m[0])).toBe(true);
  });
  it('アルカディアス：S・トリガーの呪文も唱えられない', () => {
    const s = setup();
    put(s, 0, T.alc.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    const sh = put(s, 1, T.trigDraw.id, 'shield');
    expect(zoneOf(attack(s, a), sh)).toBe('hand');
  });
});

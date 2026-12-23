import { describe, expect, it } from 'vitest';
import { crossCost, def, effectiveCost, isUntargetable, keywords, playRestriction, power } from '../engine/queries';
import type { GameState } from '../engine/types';
import { c, face, harness, lineFinder, spell, two } from '../testing/cardHarness';
import { REST_EX17 } from './officialRestEx17';

// 手動が残っていた公式カードの文（officialRestEx17.ts）
const L = lineFinder(REST_EX17);
const G = { type: 'クロスギア', power: '', race: '' };
const DW = { type: 'ドラグハート・ウエポン', power: '', cost: '2', civ: '火' };
const DC = { type: 'ドラグハート・クリーチャー', cost: '5', power: '4000', civ: '火' };
const PSY = { type: 'サイキック・クリーチャー', cost: '2' };
const h = harness({
  techno: c('テクノ', [L('シンパシー'), L('２体まで破壊してもよい')], { power: '9000', cost: '8' }),
  zero: c('むしょく', [], { civ: '無色', cost: '5' }),
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン', cost: '10', power: '6000' }),
  p6: c('ろくせん', [], { power: '6000' }),
  zetsu: c('ゼットウ', [L('山札の上から１枚目を、自分のシールド１つの上'), L('シールドゾーンにカードが置かれた')], { civ: '光' }),
  holy: c('ひかり', [], { civ: '光', cost: '5' }),
  gacha: c('ガチャンコ', L('それがすべてコストが同じ')),
  zabi: c('ザビ', L('こうして破壊したクリーチャー１体につき、次')),
  storm: c('ストーム', [L('このクリーチャーの下に重ねる。'), L('メテオバーン')], { power: '9000' }),
  forbidden: c('きんだん', [L('この鼓動を出した時'), L('この鼓動はバトル'), L('禁断解放')], { type: '禁断の鼓動', power: '', cost: '2' }),
  hado: c('ハドウ', L('破壊された時、タップしていたら')),
  bolbal: c('ボルバル', L('そのターンの終わりに、自分はゲームに負ける'), { power: '6000' }),
  dup: c('デュプ', L('相手は呪文を唱えることができず')),
  neon: c('ネオン', L('名前に《ブレイン》とある')),
  brain: spell('ブレインなんとか', 'カードを１枚引く。'),
  fel: c('フェルナンド', L('自分の墓地にある呪文１枚につき'), { cost: '8' }),
  gate: spell('ゲート', [L('クリーチャーがなければ、この呪文'), 'カードを１枚引く。'], { cost: '5' }),
  drum: c('ドラム', L('「ナイト・マジック」を持つ')),
  nm: spell('ないとまじっく', ['カードを１枚引く。', 'ナイト・マジック（この呪文を唱える時、バトルゾーンに自分のナイトがあれば、この効果をもう１度使ってもよい）'], { cost: '4', race: 'ナイト' }),
  dolumi: spell('ドリュミーズ', [L('魔導具を２枚自分の手札から捨てて'), 'カードを１枚引く。'], { cost: '9' }),
  tool: c('まどうぐ', [], { race: '魔導具' }),
  borof: c('ボロフ', L('コスト３以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンから出す。'), { civ: '火' }),
  wep: two(face('うえぽん', [L('「パワーアタッカー+2000」'), L('タップされていれば')], DW), face('りゅうかい', [], DC)),
  heart: two(face('はーと', L('相手の呪文の効果またはクリーチャーの能力によって、これを装備'), DW), face('ぎがはーと', [], DC)),
  romanov: c('ロマノフ', L('OMGデッキ進化'), { type: '進化クリーチャー', power: '9000' }),
  metal: c('メタル', L('クリーチャーではないカードを１枚選び')),
  gear: c('ぎあ', [], G),
  vir: c('ヴィルジニア', L('このクリーチャーと同じ種族を１つでも'), { race: 'ダークロード' }),
  evo: c('しんか', '進化-ダークロード１体の上に置く。', { type: '進化クリーチャー', race: 'ダークロード', cost: '6' }),
  nero: c('ネロ', L('自分のナイトが破壊された時'), { race: 'ナイト' }),
  marshal: c('マーシャル', L('手札を３枚までシールド化')),
  nyorai: c('ニョライ', [L('クロスギアが３枚以上'), L('自分のクロスギアが出た時'), L('クロスギアを、コストを支払わずに')]),
  isekai: spell('イセカイ', L('選ばれたクリーチャーよりコストが小さい')),
  aqua: c('アクア', L('相手のターン中に、相手がコストを支払わず')),
  beat: spell('ばんしょく', L('その２体をバトルさせる。そのターンの終わり')),
  jockey: c('じょっきー', [], { race: 'ビートジョッキー', power: '5000' }),
  baby: c('ベイビー', L('２体以上出していたら')),
  untouch: two(face('あんたっちゃぶる', ['自分のクリーチャーを相手が選ぶ時、このクリーチャーは選べない。', L('各ターンの終わりに')], PSY), face('ぱわーど', [], { ...PSY, cost: '7' })),
  waker: two(face('めざめる', '覚醒：自分のターンのはじめに、このクリーチャーをコストの大きいほうに裏返す。', PSY), face('めざめた', [], { ...PSY, cost: '9' })),
  ukidu: spell('ウキドゥ', L('それを持ち主の墓地に置いてもよい')),
  jenny: spell('ジェニー', L('そうしなければ、自分はカードを２枚引く')),
  evil: spell('イビルアイ', L('シールドの数を５から引く')),
  zeroD: c('ぜろりゅう', ['W・ブレイカー', L('シールドを１つもブレイクしない')], { power: '9000' }),
  extra: spell('エクストラ', L('カードを２枚まで選ぶ')),
  syn: spell('シナプス', L('４枚を見て、好きな順序')),
  hunt: spell('ハンターファイア', L('自分のハンター・クリーチャー１体')),
  hunter: c('はんたー', [], { race: 'ハンター', power: '5000' }),
  veg: spell('ベジタブル', L('+6000され')),
  volg: c('ヴォルグ', L('コストを支払わずに呪文を唱えた時、または')),
  genji: c('ゲンジ', ['NEO進化：火のクリーチャー１体の上に置いてもよい。', L('NEO進化クリーチャーとして')], { type: 'NEOクリーチャー', civ: '火', cost: '5' }),
  command: c('こまんど', [], { race: 'デーモン・コマンド' }),
  fire: c('ひ', [], { civ: '火' }),
});
const { T, reg, put, act, newGame, mana, cast, foeCast, attack, setup, some, zone, top, endTurn, bodies, settle } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck' | 'mana') => s.players[p].zones[z].length;

describe('ex17', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('テクノ：無色の数だけ安く、破壊した数だけ無色を出す', () => {
    let s = newGame();
    const t = put(s, 0, T.techno.id, 'battle');
    const [a, b] = bodies(s, 0, 'battle', 2);
    const zs = [put(s, 0, T.zero.id, 'hand'), put(s, 0, T.zero.id, 'deck')];
    s = endTurn(s, (p) => (p.kind === 'selectCards' && p.candidates?.includes(a) ? [a, b] : undefined));
    expect(zone(s, a, b, ...zs, t)).toEqual(['graveyard', 'graveyard', 'battle', 'battle', 'battle']);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.techno.id, 'hand'))).toBe(6);
  });
  it('絶十：シールドに重ね、次の光のカードが3安い', () => {
    const s = setup(1);
    bodies(s, 0, 'shield', 1);
    const t = cast(s, T.zetsu.id);
    expect(t.cards[t.players[0].zones.shield[0]].under).toHaveLength(1);
    expect(effectiveCost(t, reg, 0, put(t, 0, T.holy.id, 'hand'))).toBe(2);
  });
  it('ガチャンコ：3枚が同じコストのクリーチャーならすべて出す', () => {
    let s = setup(2);
    const ok = bodies(s, 0, 'deck', 3);
    s = cast(s, T.gacha.id);
    expect(zone(s, ...ok)).toEqual(['battle', 'battle', 'battle']);
    const ng = [...bodies(s, 0, 'deck', 2), put(s, 0, T.big.id, 'deck')];
    s = cast(s, T.gacha.id);
    expect(zone(s, ...ng)).toEqual(['deck', 'deck', 'deck']);
  });
  it('ザビ・ミラ：破壊した数だけ選ぶ', () => {
    let s = setup(1);
    const xs = bodies(s, 0, 'battle', 2);
    bodies(s, 1, 'hand', 2);
    s = cast(s, T.zabi.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(xs[0]) && s.pending ? xs.filter((x) => p.candidates!.includes(x)).slice(0, p.max) : undefined));
    expect(count(s, 1, 'hand')).toBe(0);
    expect(count(s, 0, 'hand')).toBe(2);
    expect(zone(s, ...xs)).toEqual(['graveyard', 'graveyard']);
  });
  it('ファイナル・ストーム：ドラゴンを下に重ね、下のコスト合計20以上で追加ターン', () => {
    let s = setup(1);
    bodies(s, 1, 'shield', 5);
    const d = put(s, 0, T.dragon.id, 'deck');
    s = cast(s, T.storm.id);
    const x = s.players[0].zones.battle[0];
    expect(s.cards[x].under).toContain(d);
    s.cards[x].enteredTurn = 0;
    const one = attack(s, x);
    expect(one.players[0].extraTurns).toBe(0);
    const d2 = put(s, 0, T.dragon.id, 'hand');
    s.players[0].zones.hand = s.players[0].zones.hand.filter((y) => y !== d2);
    s.cards[x].under.push(d2);
    s.cards[d2].zone = s.cards[d].zone;
    const both = attack(s, x);
    expect(both.players[0].extraTurns).toBe(1);
  });
  it('片面の禁断の鼓動：手札から出て封印6つ、離れず、外れたら出す', () => {
    let s = setup(8);
    s = cast(s, T.forbidden.id);
    const f = s.players[0].zones.battle[0];
    expect(s.cards[f].seals).toHaveLength(6);
    expect(count(s, 0, 'hand')).toBe(1);
    const big = put(s, 0, T.big.id, 'graveyard');
    for (let i = 0; i < 6; i++) {
      expect(s.cards[big].zone).toBe('graveyard');
      s = cast(s, T.command.id, (p) => (p.candidates?.includes(big) ? [big] : undefined));
    }
    expect(zone(s, f, big)).toEqual(['battle', 'battle']);
  });
  it('クラッシュ覇道：タップして破壊された時だけ追加ターン', () => {
    const s = setup(2);
    const x = put(s, 0, T.hado.id, 'battle');
    expect(cast(s, T.ownKill.id).players[0].extraTurns).toBe(0);
    s.cards[x].tapped = true;
    expect(cast(s, T.ownKill.id).players[0].extraTurns).toBe(1);
  });
  it('ボルバルザーク：パワー6000だけ破壊し、追加ターンの終わりに負ける', () => {
    let s = setup(1);
    const [a, b] = [put(s, 1, T.p6.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.bolbal.id);
    expect(zone(s, a, b)).toEqual(['graveyard', 'battle']);
    s = endTurn(s);
    expect(s.activePlayer).toBe(0);
    expect(s.winner ?? null).toBeNull();
    s = endTurn(s);
    expect(s.winner).toBe(1);
  });
  it('Duplicates：相手は呪文を唱えられず、コスト8以下を召喚できない', () => {
    const s = cast(setup(1), T.dup.id);
    expect(playRestriction(s, reg, 1, put(s, 1, T.sp.id, 'hand'))).not.toBeNull();
    expect(playRestriction(s, reg, 1, put(s, 1, T.big.id, 'hand'))).not.toBeNull();
    expect(playRestriction(s, reg, 1, put(s, 1, T.dragon.id, 'hand'))).toBeNull();
  });
  it('ネオンクス：落とした呪文を唱える', () => {
    let s = setup(2);
    const sp = put(s, 0, T.sp.id, 'deck');
    s = cast(s, T.neon.id);
    expect(s.cards[sp].zone).toBe('graveyard');
    expect(count(s, 0, 'hand')).toBe(1);
    const n = count(s, 0, 'graveyard');
    s = cast(s, T.brain.id);
    expect(count(s, 0, 'graveyard')).toBe(n + 2);
  });
  it('コスト軽減：墓地の呪文／クリーチャーなし／ナイト・マジック', () => {
    const s = newGame();
    some(s, 0, T.sp.id, 'graveyard', 3);
    const [f, g, n, o] = [T.fel, T.gate, T.nm, T.sp].map((x) => put(s, 0, x.id, 'hand'));
    expect(effectiveCost(s, reg, 0, f)).toBe(5);
    expect(effectiveCost(s, reg, 0, g)).toBe(4);
    put(s, 0, T.drum.id, 'battle');
    expect(effectiveCost(s, reg, 0, g)).toBe(5);
    expect(effectiveCost(s, reg, 0, n)).toBe(3);
    expect(effectiveCost(s, reg, 0, o)).toBe(1);
  });
  it('ド・リュミーズ：魔導具2枚を捨てて唱える', () => {
    let s = setup(3);
    put(s, 0, T.tool.id, 'mana');
    const ts = some(s, 0, T.tool.id, 'hand', 2);
    const x = put(s, 0, T.dolumi.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 } as never));
    expect(zone(s, x, ...ts)).toEqual(['graveyard', 'graveyard', 'graveyard']);
  });
  it('ウエポンを装備して出し、タップしていれば龍解。種族も増える', () => {
    let s = setup(2);
    bodies(s, 1, 'shield', 2);
    const w = put(s, 0, T.wep.id, 'hyperspatial');
    s = cast(s, T.borof.id);
    const b = s.cards[w].equippedTo!;
    expect(def(s, reg, b).name).toBe('ボロフ');
    expect(def(s, reg, b).races).toContain('ガイアール・コマンド・ドラゴン');
    expect(keywords(s, reg, b).powerAttacker).toBe(2000);
    s.cards[b].enteredTurn = 0;
    s = endTurn(attack(s, b));
    expect(s.cards[w].flipped).toBe(true);
    expect(def(s, reg, b).races).not.toContain('ガイアール・コマンド・ドラゴン');
  });
  it('プロト・ギガハート：装備先が相手の呪文で離れるかわりに龍解する', () => {
    let s = setup(2);
    const w = put(s, 0, T.heart.id, 'hyperspatial');
    s = cast(s, T.borof.id);
    const b = s.cards[w].equippedTo!;
    s = endTurn(s);
    const m = put(s, 1, T.mana.id, 'mana');
    s.cards[m].tapped = false;
    s = foeCast(s, T.foeKill.id, (p) => (p.candidates?.includes(b) ? [b] : undefined));
    expect(s.cards[b].zone).toBe('battle');
    expect(s.cards[w].flipped).toBe(true);
  });
  it('OMGデッキ進化：山札の1枚目に重ねる', () => {
    const s = cast(setup(1), T.romanov.id);
    expect(s.cards[s.players[0].zones.battle[0]].under).toHaveLength(1);
  });
  it('ニョライ：クロスギアで引き、3枚で+5000、タダでクロス', () => {
    let s = setup(1);
    const n = put(s, 0, T.nyorai.id, 'battle');
    const g = some(s, 0, T.gear.id, 'battle', 2);
    expect(power(s, reg, n)).toBe(1000);
    s = cast(s, T.gear.id);
    expect(count(s, 0, 'hand')).toBe(1);
    expect(power(s, reg, n)).toBe(6000);
    expect(crossCost(s, reg, 0, g[0], put(s, 0, T.body.id, 'battle'))).toBe(0);
  });
  it('龍神メタル：マナ1枚とクリーチャー以外1枚', () => {
    let s = setup(1);
    const m = put(s, 1, T.body.id, 'mana');
    const [g, b] = [put(s, 1, T.gear.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.metal.id);
    expect(zone(s, m, g, b)).toEqual(['graveyard', 'graveyard', 'battle']);
  });
  it('ヴィルジニア卿：同じ種族の進化ならそのまま出す', () => {
    const s = setup(2);
    const e = put(s, 0, T.evo.id, 'graveyard');
    expect(cast(s, T.vir.id).cards[e].zone).toBe('battle');
    const t = setup(2);
    const b = put(t, 0, T.body.id, 'graveyard');
    expect(cast(t, T.vir.id).cards[b].zone).toBe('hand');
  });
  it('ネロⅡ世：自身や他のナイトが破壊されたら手札の呪文を唱える', () => {
    let s = setup(1);
    put(s, 0, T.nero.id, 'battle');
    const n = put(s, 0, T.nm.id, 'hand');
    s = cast(s, T.ownKill.id);
    expect(s.cards[n].zone).toBe('graveyard');
  });
  it('マーシャル・クイーン：手札をシールドにし、同じ数を手札へ', () => {
    let s = setup(1);
    const hs = bodies(s, 0, 'hand', 2);
    const sh = bodies(s, 0, 'shield', 4);
    s = cast(s, T.marshal.id, (p) => (p.candidates?.includes(hs[0]) && !p.candidates.includes(sh[0]) ? hs : p.candidates?.includes(sh[0]) ? sh.slice(0, 2) : undefined));
    expect(zone(s, ...hs, ...sh)).toEqual(['shield', 'shield', 'hand', 'hand', 'shield', 'shield']);
  });
  it('イセカイ・プログラム：破壊した相手が、コストの小さいクリーチャーを山札から出す', () => {
    let s = setup(1);
    const b = put(s, 1, T.big.id, 'battle');
    const small = put(s, 1, T.body.id, 'deck');
    put(s, 1, T.dragon.id, 'deck');
    s = cast(s, T.isekai.id);
    expect(zone(s, b, small)).toEqual(['graveyard', 'battle']);
  });
  it('アクア・三兄弟・ヴォルグ：相手がタダで出したら', () => {
    let s = endTurn(newGame());
    put(s, 0, T.aqua.id, 'battle');
    put(s, 0, T.volg.id, 'battle');
    const h0 = count(s, 1, 'hand');
    const g = put(s, 1, T.body.id, 'graveyard');
    s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
    s = foeCast(s, T.revive.id);
    expect(count(s, 1, 'battle')).toBe(0);
    expect(['hand', 'graveyard']).toContain(s.cards[g].zone);
    expect(count(s, 1, 'hand')).toBe(h0);
  });
  it('蛮触礼亞：出してバトル、ターンの終わりに破壊', () => {
    let s = setup(1);
    const j = put(s, 0, T.jockey.id, 'hand');
    const e = put(s, 1, T.body.id, 'battle');
    s = cast(s, T.beat.id);
    expect(zone(s, j, e)).toEqual(['battle', 'graveyard']);
    expect(endTurn(s).cards[j].zone).toBe('graveyard');
  });
  it('ベイビー「刃鬼」：3体目からは墓地', () => {
    let s = endTurn(newGame());
    put(s, 0, T.baby.id, 'battle');
    for (let i = 0; i < 3; i++) s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
    for (let i = 0; i < 3; i++) s = foeCast(s, T.body.id);
    expect(count(s, 1, 'battle')).toBe(2);
    expect(count(s, 1, 'graveyard')).toBe(1);
  });
  it('アンタッチャブル：他のサイキックが覚醒したターンの終わりに覚醒', () => {
    let s = newGame();
    const u = put(s, 0, T.untouch.id, 'battle');
    expect(isUntargetable(s, reg, u)).toBe(true);
    s = endTurn(s);
    expect(!!s.cards[u].flipped).toBe(false);
    put(s, 0, T.waker.id, 'battle');
    s = endTurn(endTurn(s));
    expect(!!s.cards[u].flipped).toBe(true);
  });
  it('ウキドゥ：相手のシールドを墓地に置いたら、相手の山札から補う', () => {
    let s = setup(1);
    const [x] = bodies(s, 1, 'shield', 1);
    const t = top(s, 1);
    s = cast(s, T.ukidu.id, (p) => (p.candidates?.includes(x) ? [x] : undefined));
    expect(zone(s, x, t)).toEqual(['graveyard', 'shield']);
  });
  it('ジェニー・ホール／イビルアイ', () => {
    let s = setup(3);
    bodies(s, 1, 'hand', 1);
    s = cast(s, T.jenny.id);
    expect([count(s, 1, 'hand'), count(s, 0, 'hand')]).toEqual([0, 0]);
    s = cast(s, T.jenny.id);
    expect(count(s, 0, 'hand')).toBe(2);
    bodies(s, 0, 'shield', 3);
    bodies(s, 1, 'hand', 5);
    s = cast(s, T.evil.id);
    expect(count(s, 1, 'hand')).toBe(3);
  });
  it('零龍：シールドをブレイクしない', () => {
    let s = newGame();
    bodies(s, 1, 'shield', 2);
    s = attack(s, put(s, 0, T.zeroD.id, 'battle'));
    expect(count(s, 1, 'shield')).toBe(2);
    expect(s.winner ?? null).toBeNull();
  });
  it('エクストラ・ホール：相手の墓地から2枚まで', () => {
    let s = setup(1);
    bodies(s, 1, 'graveyard', 3);
    s = cast(s, T.extra.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(count(s, 1, 'graveyard')).toBe(1);
  });
  it('シナプス・キューブ：好きな順序で戻す', () => {
    let s = setup(1);
    const xs = bodies(s, 0, 'deck', 4);
    s = cast(s, T.syn.id, (p) => (p.kind === 'selectCards' ? [...xs] : undefined));
    expect([...s.players[0].zones.deck.slice(-4)].sort()).toEqual([...xs].sort());
  });
  it('ハンター・ファイア：自分はハンターだけを選べる', () => {
    let s = setup(1);
    const [b, hh, e] = [put(s, 0, T.body.id, 'battle'), put(s, 0, T.hunter.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.hunt.id);
    expect(zone(s, b, hh, e)).toEqual(['battle', 'battle', 'graveyard']);
  });
  it('ワイルド・ベジタブル：同じ1体が+6000と追加ブレイク', () => {
    let s = setup(1);
    const b = put(s, 0, T.body.id, 'battle');
    s = cast(s, T.veg.id);
    expect(power(s, reg, b)).toBe(9000);
    expect(keywords(s, reg, b).extraBreak).toBe(1);
  });
  it('GENJI：NEO進化で召喚すると1安い', () => {
    const s = setup(0);
    mana(s, 4);
    const b = put(s, 0, T.fire.id, 'battle');
    const g = put(s, 0, T.genji.id, 'hand');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: g })).toThrow();
    const t = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: g, evolveOn: b }));
    expect(t.cards[g].zone).toBe('battle');
  });
});

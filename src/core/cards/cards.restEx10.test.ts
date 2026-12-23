import { describe, expect, it } from 'vitest';
import { attackTargets, breakerCount, effectiveCost, keywords, power } from '../engine/queries';
import type { GameState } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX10 } from './officialRestEx10';

// 手動が残っていた公式カードの文（officialRestEx10.ts：ex10・ex09・ex07・ex06）
const L = lineFinder(REST_EX10);
const water = { civ: '水' };
const J = { race: 'ジョーカーズ' };
const h = harness({
  fire5: c('ひ５', [], { civ: '火', power: '5000' }),
  vice: c('バイス', L('このクリーチャーがバトルゾーンに出た時、相手は自身の手札')),
  fist: spell('鉄拳', L('その中から火のクリーチャー')),
  stick: c('杖', L('そのクリーチャーのコストと同じ枚数')),
  shiba: c('シバカゲ', L('マナ武装５')),
  zaro: c('ザロスト', L('自分のシールドを１つ墓地に')),
  clock: spell('鬼時計', L('合計６つ以下であるかのように')),
  oni: c('鬼', '鬼タイム：自分と相手のシールドの数が合計６つ以下なら、このクリーチャーの召喚コストを４少なくする。', { cost: '6' }),
  hex: c('ヘックス', L('残りの１枚を手札に')),
  bella: c('ベラドマイ', L('自分のマナゾーンにカードを置いた時')),
  nar: c('ナーグル', L('その後、攻撃しているクリーチャー')),
  unknown: c('完全不明', [L('相手がマナゾーンにカードを置いた時'), L('その攻撃の後')], { power: '16000' }),
  buzz: c('チブ', ['バズレンダ [cc02]', '{OL} 数字を１つ言う。次の自分のターンのはじめまで、相手はその数字と同じコストを持つ呪文を唱えられない。'], water),
  back: spell('裏側', ['バズレンダ [cc01]', '{OL}自分の山札の上から２枚を見る。そのうちの１枚を、山札の一番下に置く。']),
  duel: c('決闘者', ['スピードアタッカー', L('はじめてまたは２度目')], { power: '15000' }),
  nik: c('ニクジール', L('自分のクリーチャー１体とシールド１つ'), { cost: '6' }),
  coral: spell('珊瑚', L('自分の手札の枚数以下'), water),
  tsune: c('ツネキン', L('自身のマナゾーンにあるカードの枚数')),
  thunder: c('サンダー', L('かわりにバトルゾーンに出し')),
  pore: c('ポレゴン', ['スピードアタッカー', L('シールドをブレイクしていれば')]),
  discard: spell('ハンデス', '相手の手札を１枚見ないで選び、捨てさせる。'),
  g7: c('G7', L('自分のジョーカーズは、'), J),
  joker: c('ジョーカー', [], { ...J, cost: '4', civ: '無色' }),
  dakka: c('ダッカル', [L('または自分が呪文を唱えた時、自分の山札'), L('無色クリーチャーすべて')], { civ: '光' }),
  dope: c('ドープ', L('このクリーチャーのパワーを２倍'), { power: '4000' }),
  queen: c('クイーン', L('クリーチャーではないカードを')),
  spk: c('SPK', L('この３枚のコスト')),
  shadan: c('シャダン', L('このクリーチャーをタップしてその')),
  kov: c('コヴ', L('表向きのまま、自分のシールド１つの上に置く。'), { civ: '光' }),
  waka: c('ワカメチャ', L('自分の墓地にあるカードをすべてシャッフル')),
  juku: c('塾長', L('「Jチェンジ８」')),
  judge: spell('裁キ', [L('表向きのカードを３枚裏向き'), '相手のクリーチャーをすべてタップする。']),
  galaxy: spell('煌銀河', L('自分のシールドいずれか１つの上')),
  order: spell('最終命令', L('各プレイヤーは自身の墓地と手札')),
  fz: spell('FZ', L('自分の水のGRクリーチャーが攻撃'), water),
  gr: c('ジーアール', [], { type: 'GRクリーチャー', civ: '水' }),
  jor: spell('グランドライン', [L('自分のコスト４以上のジョーカーズ・クリーチャーを１体、手札'), 'カードを１枚引く。'], { cost: '9' }),
  gate: spell('降凰祭', [L('自分の魔導具をバトルゾーンと'), L('その中から自分のドルスザク')], { cost: '8' }),
  tool: c('どうぐ', [], { race: '魔導具' }),
  dols: c('ドルス', [], { race: 'ドルスザク', cost: '9' }),
  gun: spell('ガンマスター', [L('この呪文を唱えるコストは５少なくなる'), L('自分のクリーチャー１体に「ワールド')], { cost: '7' }),
  trap: spell('トラップ', [L('そのクリーチャーのコスト以下の自然'), L('山札の上から４枚目を横向き')]),
  green: c('みどり', [], { civ: '自然', cost: '5' }),
  hum: c('フンボルト', [L('名前が同じクリーチャーが２体'), L('それと同じ名前を持つ相手')]),
  dango: c('ダンガンオー', ['W・ブレイカー', L('自分の他のジョーカーズ１枚')], J),
  crawl: c('クロウラー', L('自分の手札を好きな枚数')),
  gustav: c('グスタフ', 'キズナプラス（このクリーチャーが攻撃する時、その下にあるカードを１枚、自分の墓地に置いてもよい。そうしたら、このクリーチャーと自分の他のクリーチャー１体のP能力を使う）\nP進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出す。'),
  gaim: c('怒英雄 ガイムソウ', L('マナ武装 ７')),
  earth: c('アース', L('あるいは、相手の呪文')),
  ruru: c('ルルフーラ', [L('または相手の呪文の効果'), L('光の呪文を唱えられなくする')]),
  noLight: c('ひかりだめ', '相手は光の呪文を唱えられない。'),
  lightSp: spell('ひかりじゅもん', 'カードを１枚引く。', { civ: '光' }),
  swap: spell('転生', L('選ばれたクリーチャーよりコストが小さい')),
  maku: spell('マクノカ', '次のうちいずれか１つを選ぶ。バトルゾーンに自分のエグザイル・クリーチャーがあれば、両方を選んでもよい。\n　→自分の山札の上から１枚目を、マナゾーンに置く。\n　→カードを１枚、自分のマナゾーンから手札に戻してもよい。'),
  rev: spell('タイマン', L('そのクリーチャーのパワーは+4000')),
  mira: spell('ミラクル', L('さらにもう１枚')),
  ken: spell('ケンザン', L('それが呪文か、')),
  doll: spell('人形劇', L('新しいシールドとして自身')),
  arc: spell('アルカディア', '次のうちいずれか１つを選ぶ。バトルゾーンに自分のエンジェル・コマンドがあれば、両方を選んでもよい。\n　→相手のクリーチャーを１体選ぶ。相手はそれを自身の山札に加えてシャッフルし、その後カードを１枚引く。\n　→相手のクリーチャーをすべてタップする。'),
  johnny: c('ジョニー', L('こうして表向きにした無色'), { power: '5000' }),
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン' }),
});
const { T, reg, put, act, newGame, cast, foeCast, attack, setup, some, zone, endTurn, bodies, settle } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck' | 'mana') => s.players[p].zones[z].length;
const pickOf = (...x: string[]) => (p: { candidates?: string[] }) => (x.some((y) => p.candidates?.includes(y)) ? x.filter((y) => p.candidates!.includes(y)) : undefined);
const foeTurn = (s: GameState, n = 5) => {
  s = endTurn(s);
  for (let i = 0; i < n; i++) s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
  return s;
};

describe('ex10・ex09', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('バイス：相手は手札の呪文をすべて捨てる', () => {
    let s = setup(1);
    some(s, 1, T.sp.id, 'hand', 2);
    bodies(s, 1, 'hand', 1);
    s = cast(s, T.vice.id);
    expect([count(s, 1, 'hand'), count(s, 1, 'graveyard')]).toEqual([1, 2]);
  });
  it('鉄拳：選んだ火のクリーチャー以下のパワーだけ破壊できる', () => {
    let s = setup(1);
    const d = put(s, 0, T.fire5.id, 'deck');
    const [a, b] = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    s = cast(s, T.fist.id);
    expect(zone(s, a, b, d)).toEqual(['graveyard', 'battle', 'deck']);
  });
  it('杖：マナに置いたクリーチャーのコストだけ墓地に置く', () => {
    let s = setup(1);
    put(s, 1, T.big.id, 'battle');
    s = cast(s, T.stick.id);
    expect([count(s, 1, 'mana'), count(s, 0, 'graveyard')]).toEqual([1, 7]);
  });
  it('シバカゲ・ザロスト：自分のターンのはじめに墓地から出る', () => {
    let s = newGame();
    const [a, b] = [put(s, 0, T.shiba.id, 'graveyard'), put(s, 0, T.zaro.id, 'graveyard')];
    some(s, 0, T.body.id, 'mana', 5);
    bodies(s, 0, 'shield', 1);
    s = endTurn(s);
    expect(zone(s, a, b)).toEqual(['graveyard', 'graveyard']);
    s = endTurn(s);
    expect([...zone(s, a, b), count(s, 0, 'shield')]).toEqual(['battle', 'battle', 0]);
  });
  it('鬼時計：シールドが多くても鬼タイムが働く', () => {
    let s = setup(1);
    some(s, 0, T.body.id, 'shield', 5);
    some(s, 1, T.body.id, 'shield', 5);
    const o = put(s, 0, T.oni.id, 'hand');
    expect(effectiveCost(s, reg, 0, o)).toBe(6);
    s = cast(s, T.clock.id);
    expect(effectiveCost(s, reg, 0, o)).toBe(2);
    expect(effectiveCost(endTurn(s), reg, 0, o)).toBe(6);
  });
  it('ヘックス：3枚を墓地・マナ・手札に分ける', () => {
    let s = setup(1);
    s = cast(s, T.hex.id);
    expect([count(s, 0, 'graveyard'), count(s, 0, 'mana'), count(s, 0, 'hand')]).toEqual([1, 2, 1]);
  });
  it('ベラドマイ：マナに置くと山札から墓地へ', () => {
    let s = newGame();
    put(s, 0, T.bella.id, 'battle');
    s.phase = 'charge';
    s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: put(s, 0, T.body.id, 'hand') }));
    expect(count(s, 0, 'graveyard')).toBe(1);
  });
  it('ナーグル：ブロックされなかった攻撃クリーチャーと相打ち', () => {
    let s = newGame();
    bodies(s, 0, 'shield', 2);
    const n = put(s, 0, T.nar.id, 'battle');
    s = endTurn(s);
    const a = put(s, 1, T.big.id, 'battle');
    s = attack(s, a, undefined, undefined, 1);
    expect(zone(s, n, a)).toEqual(['graveyard', 'graveyard']);
  });
  it('完全不明：相手はマナを置く・カードを使う・攻撃すると、ターンが終わる', () => {
    let s = foeTurn(newGame());
    put(s, 0, T.unknown.id, 'battle');
    const t = s.turn;
    expect(foeCast(s, T.sp.id)).toMatchObject({ activePlayer: 0, turn: t + 1 });
    bodies(s, 0, 'shield', 2);
    const a = put(s, 1, T.body.id, 'battle');
    s = attack(s, a, undefined, undefined, 1);
    expect([s.activePlayer, count(s, 0, 'shield')]).toEqual([0, 1]);
  });
  it('バズレンダ：{OL} の本文も読む', () => {
    let s = setup(3);
    s = cast(s, T.back.id, (p) => (p.kind === 'chooseMode' ? ['0'] : undefined));
    expect(count(s, 0, 'graveyard')).toBe(1);
  });
  it('決闘者：2回目のタップまでアンタップする', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 5);
    const d = put(s, 0, T.duel.id, 'battle');
    s = attack(s, d);
    expect(s.cards[d].tapped).toBe(false);
    s = attack(s, d);
    expect(s.cards[d].tapped).toBe(false);
    s = attack(s, d);
    expect(s.cards[d].tapped).toBe(true);
  });
  it('ニクジール：クリーチャー・シールド・手札を山札の下に置いて召喚', () => {
    let s = newGame();
    const xs = [put(s, 0, T.body.id, 'battle'), put(s, 0, T.body.id, 'shield'), put(s, 0, T.body.id, 'hand')];
    const n = put(s, 0, T.nik.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: n, alt: 0 } as never));
    expect(zone(s, n, ...xs)).toEqual(['battle', 'deck', 'deck', 'deck']);
  });
  it('珊瑚：手札の枚数以下のコストの水のカードを使う', () => {
    let s = setup(1);
    const x = put(s, 0, T.gr.id, 'hand');
    const y = put(s, 0, T.coral.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: y }), pickOf(x));
    expect(s.cards[x].zone).toBe('battle');
  });
  it('ツネキン：マナより重い相手のクリーチャーはマナへ', () => {
    let s = newGame();
    put(s, 0, T.tsune.id, 'battle');
    s = foeTurn(s, 1);
    const x = put(s, 1, T.big.id, 'graveyard');
    s = foeCast(s, T.revive.id);
    expect(s.cards[x].zone).toBe('mana');
  });
  it('サンダーボルト：相手に捨てさせられると出て2枚引く', () => {
    let s = newGame();
    const x = put(s, 0, T.thunder.id, 'hand');
    s = foeCast(foeTurnKeep(s, x), T.discard.id);
    expect([s.cards[x].zone, count(s, 0, 'hand')]).toEqual(['battle', 2]);
  });
  it('ポレゴン：ブレイクしたターンの終わりに手札へ', () => {
    let s = newGame();
    bodies(s, 1, 'shield', 2);
    const p = put(s, 0, T.pore.id, 'battle');
    expect(endTurn(s).cards[p].zone).toBe('battle');
    s = endTurn(attack(s, p));
    expect(s.cards[p].zone).toBe('hand');
  });
});

const foeTurnKeep = (s: GameState, _x: string) => foeTurn(s);

describe('ex07', () => {
  it('G7：出たターンのジョーカーズも相手プレイヤーを攻撃できる', () => {
    let s = setup(5);
    put(s, 0, T.g7.id, 'battle');
    s = cast(s, T.joker.id);
    const x = s.players[0].zones.battle.at(-1)!;
    expect(attackTargets(s, reg, 0, x).some((t) => t.kind === 'player')).toBe(true);
  });
  it('ダッカル：呪文を唱えると山札の上をシールドの上に表向きで置き、無色は2重い', () => {
    let s = setup(2);
    bodies(s, 0, 'shield', 1);
    put(s, 0, T.dakka.id, 'battle');
    expect(effectiveCost(s, reg, 0, put(s, 0, T.joker.id, 'hand'))).toBe(6);
    s = cast(s, T.sp.id);
    const x = s.players[0].zones.shield[0];
    expect([count(s, 0, 'shield'), s.cards[x].faceUp, s.cards[x].under.length]).toEqual([1, true, 1]);
  });
  it('ドープ：バトルに勝つとアンタップしてパワー2倍、シールドもブレイク', () => {
    let s = newGame();
    bodies(s, 1, 'shield', 2);
    const d = put(s, 0, T.dope.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    s.cards[f].tapped = true;
    s = attack(s, d, f);
    expect([s.cards[d].tapped, power(s, reg, d), count(s, 1, 'shield')]).toEqual([false, 8000, 1]);
  });
  it('クイーン：山札の呪文をそのまま使う', () => {
    let s = setup(1);
    const x = put(s, 0, T.sp.id, 'deck');
    s = cast(s, T.queen.id, pickOf(x));
    expect([s.cards[x].zone, count(s, 0, 'hand')]).toEqual(['graveyard', 1]);
  });
  it('SPK：コストの合計が6以下の時だけ、タップして出す', () => {
    for (const [last, n] of [[T.body.id, 4], [T.big.id, 1]] as const) {
      let s = setup(1);
      bodies(s, 0, 'deck', 2);
      put(s, 0, last, 'deck');
      s = cast(s, T.spk.id);
      expect(count(s, 0, 'battle')).toBe(n);
    }
  });
  it('シャダンQ：タップして攻撃を中止', () => {
    let s = newGame();
    bodies(s, 0, 'shield', 1);
    const q = put(s, 0, T.shadan.id, 'battle');
    s = endTurn(s);
    s = attack(s, put(s, 1, T.body.id, 'battle'), undefined, undefined, 1);
    expect([count(s, 0, 'shield'), s.cards[q].tapped]).toEqual([1, true]);
  });
  it('コヴ：破壊されるとシールドの上に表向きで乗る', () => {
    let s = setup(1);
    bodies(s, 0, 'shield', 1);
    const k = put(s, 0, T.kov.id, 'battle');
    s = cast(s, T.ownKill.id);
    expect([s.cards[k].zone, s.cards[k].faceUp, s.cards[k].under.length, count(s, 0, 'shield')]).toEqual(['shield', true, 1, 1]);
  });
  it('ワカメチャ：墓地に置かれると墓地をすべて山札の下へ', () => {
    let s = setup(1);
    bodies(s, 0, 'graveyard', 3);
    put(s, 0, T.waka.id, 'battle');
    s = cast(s, T.ownKill.id);
    expect(count(s, 0, 'graveyard')).toBeLessThanOrEqual(1); // 唱えた呪文だけ残ることがある
  });
  it('塾長：Jチェンジでマナのジョーカーズと入れ替わる', () => {
    let s = setup(1);
    bodies(s, 1, 'shield', 2);
    const j = put(s, 0, T.joker.id, 'battle');
    const m = put(s, 0, T.g7.id, 'mana');
    s = cast(s, T.juku.id);
    s = attack(s, j);
    expect(zone(s, j, m)).toEqual(['mana', 'battle']);
  });
  it('裁キ：表向きのシールド3枚を裏返して唱える', () => {
    let s = newGame();
    const sh = some(s, 0, T.body.id, 'shield', 3);
    for (const x of sh) s.cards[x].faceUp = true;
    const j = put(s, 0, T.judge.id, 'hand');
    s = endTurn(s);
    const [a, b] = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = attack(s, a, undefined, undefined, 1);
    expect([s.cards[j].zone, s.cards[b].tapped, s.players[0].zones.shield.filter((x) => s.cards[x].faceUp).length]).toEqual(['graveyard', true, 0]);
  });
  it('最終命令：両者とも墓地と手札を戻して5枚引く', () => {
    let s = setup(1);
    bodies(s, 0, 'graveyard', 2);
    bodies(s, 1, 'hand', 8);
    bodies(s, 1, 'graveyard', 2);
    s = cast(s, T.order.id);
    expect([count(s, 0, 'hand'), count(s, 1, 'hand'), count(s, 1, 'graveyard'), count(s, 0, 'graveyard')]).toEqual([5, 5, 0, 1]);
  });
  it('FZ：水のGRクリーチャーが攻撃した時だけ引く', () => {
    let s = setup(1);
    bodies(s, 1, 'shield', 5);
    const f = put(s, 1, T.body.id, 'battle');
    const [g, b] = [put(s, 0, T.gr.id, 'battle'), put(s, 0, T.body.id, 'battle')];
    s = cast(s, T.fz.id);
    expect(keywords(s, reg, f).cannotBlock).toBe(true);
    s = attack(s, b);
    expect(count(s, 0, 'hand')).toBe(0);
    s = attack(s, g);
    expect(count(s, 0, 'hand')).toBe(1);
  });
  it('グランドライン：相手のターンの終わりにジョーカーズを戻して唱える', () => {
    let s = newGame();
    const j = put(s, 0, T.joker.id, 'battle');
    const x = put(s, 0, T.jor.id, 'hand');
    s = endTurn(endTurn(s));
    expect(zone(s, j, x)).toEqual(['hand', 'graveyard']);
  });
  it('降凰祭：魔導具4枚で唱え、ドルスザクを魔導具の上に出す', () => {
    let s = newGame();
    some(s, 0, T.tool.id, 'battle', 2);
    some(s, 0, T.tool.id, 'graveyard', 2);
    const d = put(s, 0, T.dols.id, 'deck');
    const x = put(s, 0, T.gate.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 } as never));
    expect([s.cards[d].zone, s.cards[d].under.length, count(s, 0, 'battle')]).toEqual(['battle', 4, 1]);
  });
  it('ガンマスター：ジョーカーズ5枚で5軽く、10枚でワールド・ブレイカー', () => {
    let s = setup(2);
    some(s, 0, T.joker.id, 'mana', 4);
    const b = put(s, 0, T.joker.id, 'battle');
    expect(effectiveCost(s, reg, 0, put(s, 0, T.gun.id, 'hand'))).toBe(2);
    expect(breakerCount(cast(s, T.gun.id), reg, b)).toBe(1);
    some(s, 0, T.joker.id, 'mana', 5);
    s = cast(s, T.gun.id);
    expect(breakerCount(s, reg, b)).toBeGreaterThan(50);
  });
  it('トラップ：コスト以下の自然をマナから出し、相手の山札の4枚目を横向きに', () => {
    let s = setup(1);
    put(s, 1, T.big.id, 'battle');
    const g = put(s, 0, T.green.id, 'mana');
    s = cast(s, T.trap.id, pickOf(g));
    expect([s.cards[g].zone, s.cards[s.players[1].zones.deck.at(-4)!].sideways]).toEqual(['battle', true]);
  });
});

describe('ex06', () => {
  it('フンボルト：同じ名前の相手のクリーチャーをすべて表向きのシールドに', () => {
    let s = setup(1);
    const xs = some(s, 1, T.body.id, 'battle', 2);
    const o = put(s, 1, T.big.id, 'battle');
    s = cast(s, T.hum.id, pickOf(xs[0]));
    expect([...zone(s, ...xs, o), s.cards[xs[1]].faceUp]).toEqual(['shield', 'shield', 'battle', true]);
  });
  it('フンボルト：相手に同名が2体いる時だけS・トリガー', () => {
    for (const [n, z] of [[2, 'battle'], [1, 'hand']] as const) {
      let s = newGame();
      const x = put(s, 0, T.hum.id, 'shield');
      const xs = some(s, 1, T.body.id, 'battle', n);
      s = attack(endTurn(s), xs[0], undefined, undefined, 1);
      expect(s.cards[x].zone).toBe(z);
    }
  });
  it('ダンガンオー：出たターンに、他のジョーカーズの数だけ多くブレイク', () => {
    let s = setup(1);
    some(s, 0, T.joker.id, 'battle', 3);
    s = cast(s, T.dango.id);
    const d = s.players[0].zones.battle.at(-1)!;
    expect([breakerCount(s, reg, d), attackTargets(s, reg, 0, d).some((t) => t.kind === 'player')]).toEqual([5, true]);
  });
  it('クロウラー：手札とシールドを同じ数だけ入れ替える', () => {
    let s = setup(1);
    const sh = some(s, 0, T.body.id, 'shield', 3);
    const hd = some(s, 0, T.big.id, 'hand', 2);
    s = cast(s, T.crawl.id, (p) => (p.candidates?.some((x) => hd.includes(x)) && !p.candidates.some((x) => sh.includes(x)) ? hd : p.candidates?.includes(sh[0]) ? sh.slice(0, 2) : undefined));
    expect([...zone(s, ...hd), ...zone(s, ...sh)]).toEqual(['shield', 'shield', 'hand', 'hand', 'shield']);
  });
  it('グスタフ：下のカードを使って墓地から出す', () => {
    let s = newGame();
    bodies(s, 1, 'shield', 2);
    const g = put(s, 0, T.gustav.id, 'battle');
    const u = put(s, 0, T.body.id, 'graveyard');
    s.players[0].zones.graveyard = [];
    s.cards[u].zone = 'battle';
    s.cards[g].under = [u];
    s = attack(s, g);
    expect(s.players[0].zones.battle).toEqual([g, u]);
  });
  it('ガイムソウ：出したクリーチャーはターンの終わりに手札へ', () => {
    let s = setup(1);
    some(s, 0, T.fire5.id, 'mana', 7);
    const x = put(s, 0, T.fire5.id, 'hand');
    s = cast(s, T.gaim.id);
    expect([s.cards[x].zone, keywords(s, reg, x).speedAttacker]).toEqual(['battle', true]);
    expect(endTurn(s).cards[x].zone).toBe('hand');
  });
  it('アース・ルルフーラ：捨てさせられた時にも使える', () => {
    let s = newGame();
    put(s, 0, T.ruru.id, 'hand');
    s = foeCast(foeTurn(s), T.discard.id);
    expect(count(s, 0, 'hand')).toBe(2);
    s = newGame();
    put(s, 0, T.earth.id, 'hand');
    s = foeCast(foeTurn(s), T.discard.id);
    expect(count(s, 0, 'hand') + count(s, 0, 'mana')).toBe(1);
  });
  it('ルルフーラ：光の呪文を唱えられなくする能力を無視', () => {
    const s = setup(1);
    put(s, 1, T.noLight.id, 'battle');
    const x = put(s, 0, T.lightSp.id, 'hand');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: x })).toThrow();
    put(s, 0, T.ruru.id, 'battle');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: x })).not.toThrow();
  });
  it('転生：戻された持ち主が、軽いクリーチャーを出す', () => {
    let s = setup(1);
    const f = put(s, 1, T.big.id, 'battle');
    const y = put(s, 1, T.green.id, 'hand');
    s = cast(s, T.swap.id, (p) => (p.candidates?.includes(f) ? [f] : undefined));
    expect(zone(s, f, y)).toEqual(['hand', 'battle']);
  });
  it('マクノカ・アルカディア：→ の選択肢を読む', () => {
    let s = setup(1);
    s = cast(s, T.maku.id);
    expect(count(s, 0, 'mana')).toBe(2);
    s = setup(1);
    const f = put(s, 1, T.big.id, 'battle');
    s = cast(s, T.arc.id);
    expect(s.cards[f].zone).not.toBe('battle');
    expect(count(s, 1, 'hand')).toBe(1);
  });
  it('タイマン：+4000され、相手プレイヤーを攻撃できない', () => {
    let s = setup(1);
    const f = put(s, 1, T.body.id, 'battle');
    s = endTurn(cast(s, T.rev.id));
    expect([power(s, reg, f), keywords(s, reg, f).cannotAttackPlayers]).toEqual([7000, true]);
  });
  it('ミラクル・ケンザン・人形劇', () => {
    let s = setup(1);
    s = cast(s, T.mira.id);
    expect(count(s, 0, 'mana')).toBe(2);
    const x = put(s, 0, T.sp.id, 'deck');
    s = cast(setupMana(s), T.ken.id);
    expect(s.cards[x].zone).toBe('hand');
    const y = put(s, 1, T.big.id, 'hand');
    s = cast(setupMana(s), T.doll.id);
    expect([s.cards[y].zone, s.cards[y].faceUp]).toEqual(['shield', true]);
  });
  it('ジョニー：無色クリーチャーの数だけ強くなる', () => {
    let s = setup(1);
    some(s, 0, T.joker.id, 'deck', 2);
    s = cast(s, T.johnny.id);
    const j = s.players[0].zones.battle[0];
    expect([power(s, reg, j), breakerCount(s, reg, j)]).toEqual([15000, 3]);
  });
});
function setupMana(s: GameState) {
  s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
  return s;
}

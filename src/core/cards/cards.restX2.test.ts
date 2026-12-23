import { describe, expect, it } from 'vitest';
import { Ctx } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { breakerCount, canAttackWith, def, keywords, power } from '../engine/queries';
import type { GameState, PlayerId } from '../engine/types';
import { c, harness, lineFinder, spell, type Pick } from '../testing/cardHarness';
import { REST_X } from './officialRestX';

// DMR-22・DMX-23 の、手動が残っていた文
const L = lineFinder(REST_X);
const D2 = { type: 'D2フィールド', power: '' };
const DR = { race: 'コマンド・ドラゴン' };
const H = harness({
  field: c('ただのフィールド', [], D2),
  jervis: c('ジェルヴィス', L('次の相手のターンのはじめにそのクリーチャーは')),
  tapper: spell('タップ', '相手のクリーチャーを１体選び、タップする。'),
  wild: c('ワイルド', L('自分のクリーチャーはすべて、種族にソニック・コマンドを')),
  babul: c('バブール', [L('このクリーチャーはアンタップしない。'), L('パワーを+5000され、シールドをさらに１枚')], { power: '5000' }),
  sere: c('セレナーデ', L('はすべて、バトルゾーンに出たターン、攻撃できない')),
  speed: c('はやい', 'スピードアタッカー'),
  wacha: c('ワチャゴナ', L('誰もD２フィールドを')),
  magura: c('マグラ', L('どこからでも墓地に')),
  pppp: c('P・P・P・P', L('《P・P・P・P》を見せて')),
  dice: c('ダイス', [L('出た時、自分の山札の上から１枚目を表向きにする。そのカードのコストが奇数'), L('ゲームに負ける時、または'), L('手札が10枚以上なら')]),
  unodos: c('ウノドス', L('コスト１のクリーチャー、コスト２')),
  cost2: c('に', [], { cost: '2' }),
  cost3: c('さん', [], { cost: '3' }),
  cata: c('カタストロフィ', L('こうして破壊したクリーチャー１体につき')),
  blk: c('かべ', 'ブロッカー'),
  judge: spell('ジャッジ', [L('攻撃もブロックもできず'), 'この呪文を唱えた後、自分の墓地に置くかわりに山札の一番下に置く。']),
  bonga: c('ボンガ', L('自分の多色カードをマナゾーンに置いた時、カードを')),
  malva: c('マルヴァーツ', L('相手がカードを引いた時')),
  jail: c('ジェイル', L('新しい１つのシールドにまとめて'), D2),
  fleet: spell('艦隊', ['クリーチャーを１体選び、持ち主の手札に戻す。', 'マナ武装 ４：自分のマナゾーンに多色カードが４枚以上あれば、クリ－チャーをさらに２体まで選び、持ち主の手札に戻す。']),
  wolf: spell('月下城', ['相手は自身の手札を１枚選んで捨てる。', 'マナ武装 ４：自分のマナゾーンに多色カードが４枚以上あれば、相手は自身の手札をさらに２枚選び、捨てる。']),
  afo: c('オールフォーワン', [L('コストが最大２大きい'), L('その能力は１度のかわりに')], D2),
  water3: c('みずさん', 'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。', { civ: '水', cost: '3' }),
  water4: c('みずよん', [], { civ: '水', cost: '4' }),
  touch: spell('タッチ', L('その中からコストが一番大きい')),
  scramble: spell('スクランブル', L('最大５少なく')),
  fireDr: c('ひりゅう', [], { ...DR, civ: '火', cost: '6', power: '6000' }),
  merry: c('メリーボーイ', [L('それよりパワーの大きい'), L('１枚目のカードを引いた時')], D2),
  crest: spell('賢者', L('もう攻撃されない')),
  lightC: c('ひかり', [], { civ: '光' }),
  waterC: c('みず', [], { civ: '水' }),
  big5: c('ビッグバン', ['自分のクリーチャーすべてのパワーを+5000する。', L('呪文の効果によって相手がクリーチャー'), L('可能であればクリーチャーを攻撃')], D2),
  venom: c('ヴェノミック', [L('自分のターンの終わりに、クリーチャーを１体、自分の墓地から手札に'), L('好きな数捨てる')], D2),
  daichi: spell('大地', L('枚数より小さいコストを持つ、進化ではない')),
  nature: c('しぜん', [], { civ: '自然', cost: '3', power: '9500' }),
  spanner: c('スパナード', L('コマンドを１体またはD２')),
  zero: c('デッドリー', [L('侵略ZERO'), 'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手のタップしているクリーチャーを１体破壊する。'], D2),
  freebie: spell('ただだし', 'クリーチャーを１体、自分の手札からバトルゾーンに出す。'),
  polepole: c('ポレポレ', ['自分のターンのはじめに、このクリーチャーはアンタップしない。', L('カードを２枚タップしてもよい')]),
  tree: spell('霊樹', L('表向きにして、新しいシールド')),
  puppet: spell('パペット', L('それらのクリーチャー同士')),
  ebi: c('エビカツ', L('多色ではないクリーチャーに攻撃されない')),
  multi: c('たしょく', [], { civ: '火/自然' }),
  doracon: c('ドラコン', L('エンジェル・ドラゴンを')),
  doranbu: c('ドランブネ', L('クリスタル・ドラゴンを')),
  dragoon: c('ドラグーン', L('デーモン・ドラゴンを'), { power: '4000' }),
  take: c('タケゾー', L('メガ・ドラゴンを'), { power: '4000' }),
  dolgar: c('ドゥルガー', L('ジュラシック・ドラゴンを')),
  dairyu: c('ダイリュウガン', L('ドラゴンを１体、自分の手札から捨てて')),
  fnDragon: c('ひしぜんりゅう', [], { ...DR, civ: '火/自然' }),
  dorage: c('ドラゲナイ', L('コスト８以下のカードを')),
  maho: c('マホズン', ['ブロッカー', L('攻撃またはブロックする時、カードを１枚')]),
  henza: c('ヘンザ', L('シールドを２つ手札に')),
  vines: c('ヴァインズ', L('もう１体破壊する')),
  shadow: c('ードキンダム', L('封印を２つ付ける')),
  warp: c('ワンダーワープ', L('それと同じ枚数')),
  tobi: c('トビゴンゴン', L('自分のマナゾーンにカードを置いた時')),
  sky: c('スカイソード', L('その後さらにもう１枚')),
  feather: spell('フェザー', L('光のコマンド１体と')),
  lightCom: c('ひかりコマンド', [], { civ: '光', race: 'エンジェル・コマンド' }),
  lightSp: spell('ひかりじゅもん', 'カードを１枚引く。', { civ: '光' }),
  miya: c('ミアンババ', L('マナゾーンに置くか、または')),
  decalpa: c('デカルパ', ['このクリーチャーが攻撃する時、自分の封印を２つ、墓地に置く。', L('自分の封印を墓地に置いた')]),
  seal1: spell('ふういん', '自分の封印をひとつ、墓地に置く。'),
  gatePsy: spell('ガードホール', '闇または光の、コスト10以下の、コマンド・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。'),
  psyCom: c('さいコマンド', [], { type: 'サイキック・クリーチャー', race: 'エンジェル・コマンド' }),
  psyOther: c('さいほか', [], { type: 'サイキック・クリーチャー', race: 'リキッド・ピープル' }),
  multiDr: c('たしょくドラゴン探し', 'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中から多色ドラゴンを１体選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。'),
  dField: c('フィールド回収', 'このクリーチャーがバトルゾーンに出た時、D２フィールドを１枚、自分のマナゾーンから手札に戻してもよい。'),
  taji: c('タージマル', '火のクリーチャーとバトル中、このクリーチャーのパワーを+4000する。', { power: '3000' }),
  mozart: c('モーツァルト', 'このクリーチャーがバトルゾーンに出た時、ドラゴン以外をすべて破壊する。', DR),
  dieHard: c('ダイハード', '自分のドラゴンが攻撃する時、相手のシールドカードを１枚選び、持ち主の墓地に置く。', DR),
  kill9: c('キルホルマン', 'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。それがヒューマノイドかドラゴンであれば、そのターン、このクリーチャーに「スピードアタッカー」を与える。'),
  motors: c('モーターズ', L('バトルの終わりまで+5000'), D2),
});
const { T, reg, put, act, settle, newGame, mana, cast, attack, setup, zone, endTurn, bodies } = H;
const n = (s: GameState, p: PlayerId, z: 'hand' | 'battle' | 'shield' | 'mana' | 'graveyard' | 'deck') => s.players[p].zones[z].length;
/** 効果で出す（出た時の能力も解決） */
const enter = (s: GameState, player: PlayerId, id: string, pick?: Pick) => {
  s.queue.push({ kind: 'enterBattle', player, iid: put(s, player, id, 'hand') });
  const ctx = new Ctx(s, reg);
  ctx.run();
  return settle(ctx.s, pick);
};
const targets = (s: GameState, a: string) => getLegalActions(s, reg, s.cards[a].owner).flatMap((x) => (x.type === 'ATTACK' && x.attacker === a ? [x.target.kind === 'player' ? 'player' : x.target.iid] : []));

describe('DMR-22', () => {
  it('どのカードも手動の処理が残らない', () => {
    for (const card of Object.values(T)) expect(card.support, card.name).toBe('full');
  });
  it('ジェルヴィス：D2フィールドがある時だけ、タップした相手は次のターンに起きない', () => {
    for (const has of [true, false]) {
      const s = setup();
      put(s, 0, T.jervis.id, 'battle');
      if (has) put(s, 0, T.field.id, 'battle');
      const x = put(s, 1, T.body.id, 'battle');
      expect(endTurn(cast(s, T.tapper.id)).cards[x].tapped).toBe(has);
    }
  });
  it('ワイルド・スピード：D2フィールドがある間、種族が増える', () => {
    const s = newGame();
    put(s, 0, T.wild.id, 'battle');
    const x = put(s, 0, T.body.id, 'battle');
    expect(def(s, reg, x).races).not.toContain('ソニック・コマンド');
    put(s, 0, T.field.id, 'battle');
    expect(def({ ...s }, reg, x).races).toContain('ソニック・コマンド');
  });
  it('バブール：フィールドがなければ起きない。起きた時は全体を強化', () => {
    const go = (has: boolean) => {
      const s = newGame();
      const x = put(s, 0, T.babul.id, 'battle');
      s.cards[x].tapped = true;
      if (has) put(s, 0, T.field.id, 'battle');
      const r = endTurn(endTurn(s));
      return [r.cards[x].tapped, power(r, reg, x), breakerCount(r, reg, x)];
    };
    expect(go(false)).toEqual([true, 5000, 1]);
    expect(go(true)).toEqual([false, 10000, 2]);
  });
  it('セレナーデ：スピードアタッカーも出たターンは攻撃できない', () => {
    const s = newGame();
    const r = enter(s, 0, T.speed.id);
    const x = r.players[0].zones.battle[0];
    expect(canAttackWith(r, reg, 0, x)).toBe(true);
    const g = newGame();
    put(g, 1, T.sere.id, 'battle');
    const q = enter(g, 0, T.speed.id);
    expect(canAttackWith(q, reg, 0, q.players[0].zones.battle[0])).toBe(false);
    q.cards[q.players[0].zones.battle[0]].enteredTurn = 1;
    expect(canAttackWith({ ...q }, reg, 0, q.players[0].zones.battle[0])).toBe(true);
  });
  it('ワチャゴナ：自分のD2フィールドがある間、誰もD2フィールドを使えない', () => {
    for (const has of [true, false]) {
      const s = setup();
      put(s, 1, T.wacha.id, 'battle');
      if (has) put(s, 1, T.field.id, 'battle');
      const x = put(s, 0, T.field.id, 'hand');
      expect(getLegalActions(s, reg, 0).some((a) => a.type === 'PLAY_CARD' && a.iid === x)).toBe(!has);
    }
  });
  it('マグラカヅラ：手札から捨てても手札に戻る', () => {
    const s = setup();
    const m = put(s, 0, T.magura.id, 'battle');
    put(s, 0, T.field.id, 'battle');
    expect(zone(cast(s, T.ownKill.id, (p) => (p.kind === 'selectCards' ? [m] : undefined)), m)).toEqual(['hand']);
    const g = setup();
    const k = put(g, 0, T.magura.id, 'battle');
    expect(zone(cast(g, T.ownKill.id), k)).toEqual(['graveyard']);
  });
  it('P・P・P・P：4か所にそろえば勝つ', () => {
    for (const has of [true, false]) {
      const s = newGame();
      put(s, 0, T.pppp.id, 'battle');
      put(s, 0, T.pppp.id, 'mana');
      put(s, 0, T.pppp.id, 'graveyard');
      if (has) put(s, 0, T.pppp.id, 'hand');
      expect(endTurn(endTurn(s)).winner).toBe(has ? 0 : null);
    }
  });
  it('グランドダイス：負けるかわりに山札の上を見て、奇数なら5枚引く。10枚以上で強化', () => {
    const lose = (id: string) => {
      const s = newGame();
      const d = put(s, 1, T.dice.id, 'battle');
      s.cards[d].tapped = false;
      put(s, 1, id, 'deck');
      const a = put(s, 0, T.body.id, 'battle');
      const r = attack(s, a);
      return [r.winner, n(r, 1, 'hand')];
    };
    expect(lose(T.cost3.id)).toEqual([null, 5]);
    expect(lose(T.cost2.id)[0]).toBe(0);
    const s = newGame();
    const d = put(s, 0, T.dice.id, 'battle');
    bodies(s, 0, 'hand', 9);
    expect(power(s, reg, d)).toBe(1000);
    bodies(s, 0, 'hand', 1);
    expect([power({ ...s }, reg, d), breakerCount({ ...s }, reg, d), keywords({ ...s }, reg, d).unblockable]).toEqual([11000, 4, true]);
    const g = newGame();
    put(g, 0, T.cost3.id, 'deck');
    expect(n(enter(g, 0, T.dice.id), 0, 'hand')).toBe(5);
    const h = newGame();
    put(h, 0, T.cost2.id, 'deck');
    expect(n(enter(h, 0, T.dice.id), 0, 'hand')).toBe(0);
  });
  it('ウノドス・トレス：コスト1・2・3を1体ずつ', () => {
    const s = newGame();
    const xs = [T.body.id, T.cost2.id, T.cost3.id, T.cost3.id].map((id) => put(s, 0, id, 'graveyard'));
    const r = enter(s, 0, T.unodos.id);
    expect(zone(r, ...xs).filter((z) => z === 'battle')).toHaveLength(3);
    expect(n(r, 0, 'battle')).toBe(4);
  });
  it('カタストロフィ：破壊したブロッカーの数だけブレイク', () => {
    const s = newGame();
    put(s, 1, T.blk.id, 'battle');
    put(s, 1, T.blk.id, 'battle');
    const x = put(s, 1, T.body.id, 'battle');
    bodies(s, 1, 'shield', 3);
    const r = enter(s, 0, T.cata.id);
    expect([n(r, 1, 'battle'), zone(r, x)[0], n(r, 1, 'shield')]).toEqual([1, 'battle', 1]);
  });
  it('ボンガボンガ・トビゴンゴン：マナに置いた時', () => {
    const s = newGame();
    put(s, 0, T.bonga.id, 'battle');
    put(s, 0, T.tobi.id, 'battle');
    const x = put(s, 1, T.body.id, 'battle');
    const h = put(s, 0, T.multi.id, 'hand');
    s.phase = 'charge';
    const r = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: h }));
    expect([n(r, 0, 'hand'), r.cards[x].tapped]).toEqual([1, true]);
  });
  it('マルヴァーツ：相手が捨てるか、自分が2枚引くか', () => {
    for (const [mode, foeHand, mine] of [['0', 0, 0], ['1', 1, 2]] as const) {
      const s = newGame();
      put(s, 0, T.malva.id, 'battle');
      const r = endTurn(s, (p) => (p.kind === 'chooseMode' ? (expect(p.player).toBe(1), [mode]) : undefined));
      expect([n(r, 1, 'hand'), n(r, 0, 'hand')]).toEqual([foeHand, mine]);
    }
  });
  it('ジェイルハウスロック：タップしている相手を、表向きの1つのシールドにまとめる', () => {
    const s = newGame();
    put(s, 0, T.jail.id, 'battle');
    const xs = bodies(s, 1, 'battle', 3);
    xs.slice(0, 2).forEach((x) => (s.cards[x].tapped = true));
    const old = bodies(s, 1, 'shield', 1);
    const r = endTurn(s);
    expect([zone(r, ...xs), n(r, 1, 'shield'), zone(r, ...old)]).toEqual([['shield', 'shield', 'battle'], 2, ['shield']]);
    const pile = r.players[1].zones.shield.find((x) => x !== old[0])!;
    expect([r.cards[pile].faceUp, r.cards[pile].under.length]).toEqual([true, 1]);
  });
  it('マナ武装4の呪文：多色が4枚あれば追加', () => {
    for (const k of [4, 3]) {
      const s = setup(k);
      bodies(s, 1, 'battle', 4);
      expect(n(cast(s, T.fleet.id), 1, 'battle')).toBe(k === 4 ? 1 : 3);
      const g = setup(k);
      bodies(g, 1, 'hand', 4);
      expect(n(cast(g, T.wolf.id), 1, 'hand')).toBe(k === 4 ? 1 : 3);
    }
  });
  it('オール・フォー・ワン：+2までの水のクリーチャーを出し、能力を2度使える', () => {
    const s = newGame();
    put(s, 0, T.afo.id, 'battle');
    const v = put(s, 0, T.body.id, 'battle');
    const a = put(s, 0, T.water3.id, 'hand');
    const b = put(s, 0, T.water4.id, 'hand');
    const r = endTurn(s, (p) => (p.kind === 'selectCards' && p.candidates?.includes(a) ? (expect(p.candidates).not.toContain(b), [a]) : undefined));
    expect([...zone(r, v, a, b), n(r, 0, 'hand')]).toEqual(['graveyard', 'battle', 'hand', 3]);
  });
  it('ブラック・タッチ：相手の一番コストの大きい手札を捨てさせ、そのコスト以下を回収', () => {
    const s = setup();
    const a = put(s, 1, T.cost3.id, 'hand');
    const b = put(s, 1, T.cost2.id, 'hand');
    const g = put(s, 0, T.big.id, 'graveyard');
    const k = put(s, 0, T.cost3.id, 'graveyard');
    expect(zone(cast(s, T.touch.id), a, b, g, k)).toEqual(['graveyard', 'hand', 'graveyard', 'hand']);
  });
  it('スクランブル・チェンジ：次の火のドラゴンが5少なく、すぐ攻撃できる', () => {
    const s = setup(2);
    const r = cast(s, T.scramble.id);
    const x = put(r, 0, T.fireDr.id, 'hand');
    const q = settle(act(r, { type: 'PLAY_CARD', player: 0, iid: x }));
    expect([zone(q, x)[0], canAttackWith(q, reg, 0, x)]).toEqual(['battle', true]);
  });
  it('メリーボーイラウンド：コスト1はパワーの大きいクリーチャーに攻撃されない', () => {
    const s = newGame();
    put(s, 1, T.merry.id, 'battle');
    const x = put(s, 1, T.body.id, 'battle');
    const y = put(s, 1, T.cost3.id, 'battle');
    s.cards[x].tapped = s.cards[y].tapped = true;
    const big = put(s, 0, T.big.id, 'battle');
    const small = put(s, 0, T.cost2.id, 'battle');
    expect([targets(s, big).includes(x), targets(s, big).includes(y), targets(s, small).includes(x)]).toEqual([false, true, true]);
  });
  it('賢者の紋章：3種類そろえば攻撃されなくなる', () => {
    for (const ok of [true, false]) {
      const s = setup();
      put(s, 0, T.lightC.id, 'deck');
      put(s, 0, ok ? T.waterC.id : T.body.id, 'deck');
      put(s, 0, T.sp.id, 'deck');
      const a = put(s, 1, T.body.id, 'battle');
      const r = cast(s, T.crest.id);
      expect(!!keywords(r, reg, a).cannotAttackPlayers).toBe(ok);
    }
  });
  it('ビッグバン・フェスライブ：+5000・呪文に選ばれない', () => {
    const s = setup();
    put(s, 1, T.big5.id, 'battle');
    const x = put(s, 1, T.body.id, 'battle');
    expect(power(s, reg, x)).toBe(8000);
    expect(zone(cast(s, T.foeKill.id), x)).toEqual(['battle']);
  });
  it('ヴェノミック・ハザード：捨てた数だけ相手が自分で選んで破壊', () => {
    const s = newGame();
    s.activePlayer = 1;
    const f = put(s, 0, T.venom.id, 'battle');
    const hs = bodies(s, 0, 'hand', 2);
    bodies(s, 1, 'battle', 3);
    const r = endTurn(s, (p) => (p.kind === 'selectCards' && p.candidates?.includes(hs[0]) ? hs : undefined));
    expect([zone(r, ...hs), n(r, 1, 'battle'), zone(r, f)]).toEqual([['graveyard', 'graveyard'], 1, ['battle']]);
  });
  it('蒼龍の大地：火・自然なら出したクリーチャーとバトルさせる', () => {
    const s = setup();
    const x = put(s, 0, T.nature.id, 'mana');
    const v = put(s, 1, T.big.id, 'battle');
    expect(zone(cast(s, T.daichi.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(x) ? [x] : undefined)), x, v)).toEqual(['battle', 'graveyard']);
  });
  it('デッドリー・ハイウェイ：相手がコストを払わずに出したターンの終わりに出せる', () => {
    for (const free of [true, false]) {
      const s = setup();
      const f = put(s, 1, T.zero.id, 'hand');
      const x = put(s, 0, T.body.id, 'hand');
      const r = endTurn(free ? cast(s, T.freebie.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(x) ? [x] : undefined)) : s);
      expect(zone(r, f)).toEqual([free ? 'battle' : 'hand']);
    }
  });
  it('ポレポレ：マナを2枚タップして起きる', () => {
    const s = newGame();
    s.activePlayer = 1;
    const x = put(s, 0, T.polepole.id, 'battle');
    s.cards[x].tapped = true;
    mana(s, 3);
    const r = endTurn(structuredClone(s));
    expect([r.cards[x].tapped, r.players[0].zones.mana.filter((m) => r.cards[m].tapped).length]).toEqual([false, 2]);
    expect(endTurn(s, (p) => (p.kind === 'confirm' ? false : undefined)).cards[x].tapped).toBe(true);
  });
  it('神聖で新生な霊樹：表向きのシールド。パペット・ナイト：1体ずつバトル', () => {
    const r = cast(setup(), T.tree.id);
    expect(r.cards[r.players[0].zones.shield[0]].faceUp).toBe(true);
    const s = setup();
    const a = put(s, 0, T.big.id, 'battle');
    const v = put(s, 1, T.body.id, 'battle');
    expect(zone(cast(s, T.puppet.id), a, v)).toEqual(['battle', 'graveyard']);
  });
  it('エビカツ：多色のクリーチャーだけが攻撃できる', () => {
    const s = newGame();
    const x = put(s, 1, T.ebi.id, 'battle');
    s.cards[x].tapped = true;
    expect([T.body.id, T.multi.id].map((id) => targets(s, put(s, 0, id, 'battle')).includes(x))).toEqual([false, true]);
  });
  it('別の文明のクリーチャーがいる時の能力と種族', () => {
    const go = (id: string, civ?: string) => {
      const s = newGame();
      const x = put(s, 0, id, 'battle');
      if (civ) put(s, 0, civ, 'battle');
      return { s, x, races: def(s, reg, x).races, kw: keywords(s, reg, x) };
    };
    expect([go(T.doracon.id, T.waterC.id).kw.unblockable, go(T.doracon.id).kw.unblockable]).toEqual([true, undefined]);
    expect(go(T.doracon.id, T.waterC.id).races).toContain('エンジェル・ドラゴン');
    expect(go(T.doracon.id).races).not.toContain('エンジェル・ドラゴン');
    const t = go(T.take.id, T.nature.id);
    expect([power(t.s, reg, t.x), breakerCount(t.s, reg, t.x)]).toEqual([6000, 2]);
    const { s, x } = go(T.dragoon.id, T.multi.id);
    const v = put(s, 1, T.big.id, 'battle');
    s.cards[v].tapped = true;
    expect(zone(attack(s, x, v), x)).toEqual(['battle']);
    const d = go(T.dolgar.id, T.lightC.id);
    d.s.cards[d.x].tapped = true;
    expect(endTurn(d.s).cards[d.x].tapped).toBe(false);
    expect(go(T.doranbu.id, T.body.id).kw.slayer).toBe(true);
  });
  it('スパナード：コマンドかD2フィールドを手札に', () => {
    const s = newGame();
    const f = put(s, 0, T.field.id, 'deck');
    expect(zone(enter(s, 0, T.spanner.id), f)).toEqual(['hand']);
  });
});

describe('DMX-23', () => {
  it('ダイリュウガン：火・自然のドラゴンを捨てて起きる', () => {
    const s = newGame();
    const x = put(s, 0, T.dairyu.id, 'battle');
    const d = put(s, 0, T.fnDragon.id, 'hand');
    bodies(s, 1, 'shield', 2);
    const r = attack(s, x);
    expect([zone(r, d)[0], r.cards[x].tapped]).toEqual(['graveyard', false]);
    expect(attack(r, x).cards[x].tapped).toBe(true);
  });
  it('ドラゲナイ：コスト8以下のカードを墓地へ（フィールドも選べる）', () => {
    const s = newGame();
    const x = put(s, 0, T.dorage.id, 'battle');
    const f = put(s, 1, T.field.id, 'battle');
    const g = put(s, 1, T.body.id, 'graveyard');
    bodies(s, 1, 'shield', 2);
    const r = attack(s, x, undefined, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(r.players[1].zones.battle).toHaveLength(0);
    expect(zone(r, f, g)).toEqual(['deck', 'deck']);
  });
  it('マホズン：攻撃して1枚引き、呪文をただで唱える', () => {
    const s = newGame();
    const x = put(s, 0, T.maho.id, 'battle');
    const k = put(s, 0, T.foeKill.id, 'hand');
    const v = put(s, 1, T.body.id, 'battle');
    bodies(s, 1, 'shield', 2);
    const r = attack(s, x);
    expect([...zone(r, k, v), n(r, 0, 'hand')]).toEqual(['graveyard', 'graveyard', 1]);
  });
  it('ヘンザ：シールド2つを手札に戻して守る（1つしかなければ守れない）', () => {
    for (const k of [2, 1]) {
      const s = setup();
      put(s, 0, T.henza.id, 'battle');
      const x = put(s, 0, T.body.id, 'battle');
      bodies(s, 0, 'shield', k);
      const r = cast(s, T.ownKill.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(x) ? [x] : undefined));
      expect([zone(r, x)[0], n(r, 0, 'shield')]).toEqual(k === 2 ? ['battle', 0] : ['graveyard', 1]);
    }
  });
  it('ヴァインズ：D2フィールドがあれば2体', () => {
    for (const has of [true, false]) {
      const s = newGame();
      const x = put(s, 0, T.vines.id, 'battle');
      if (has) put(s, 0, T.field.id, 'battle');
      bodies(s, 1, 'battle', 3);
      expect(n(attack(s, x), 1, 'battle')).toBe(has ? 1 : 2);
    }
  });
  it('ードキンダム：1体に封印を2つ', () => {
    const s = newGame();
    const x = put(s, 0, T.shadow.id, 'battle');
    const v = put(s, 1, T.body.id, 'battle');
    bodies(s, 1, 'shield', 2);
    expect(attack(s, x).cards[v].seals).toHaveLength(2);
  });
  it('ワンダーワープ：墓地のクリーチャーを戻した枚数だけ引く', () => {
    const s = newGame();
    put(s, 0, T.field.id, 'battle');
    bodies(s, 0, 'graveyard', 3);
    const k = put(s, 0, T.sp.id, 'graveyard');
    const r = enter(s, 0, T.warp.id);
    expect([n(r, 0, 'hand'), zone(r, k)[0], n(r, 0, 'graveyard')]).toEqual([3, 'graveyard', 1]);
  });
  it('スカイソード・ミアンババ・エンジェルフェザー', () => {
    const r = enter(newGame(), 0, T.sky.id);
    expect([n(r, 0, 'mana'), n(r, 0, 'shield')]).toEqual([1, 1]);
    const q = enter(newGame(), 0, T.miya.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect([n(q, 0, 'mana'), n(q, 0, 'shield')]).toEqual([0, 1]);
    const s = setup();
    const a = put(s, 0, T.lightCom.id, 'deck');
    const b = put(s, 0, T.lightSp.id, 'deck');
    const d = put(s, 0, T.body.id, 'deck');
    expect(zone(cast(s, T.feather.id), a, b, d)).toEqual(['hand', 'hand', 'deck']);
  });
  it('デカルパ：封印を墓地に置いた時に引く', () => {
    const s = newGame();
    const x = put(s, 0, T.decalpa.id, 'battle');
    const v = put(s, 0, T.body.id, 'battle');
    const seal = put(s, 0, T.body.id, 'deck');
    new Ctx(s, reg).moveCard(seal, 'seal');
    s.cards[v].seals = [seal];
    bodies(s, 1, 'shield', 2);
    const r = attack(s, x);
    expect([zone(r, seal)[0], n(r, 0, 'hand')]).toEqual(['graveyard', 1]);
  });
  it('ワンダーチューン：クリーチャーを捨てたらバトルの間だけ+5000', () => {
    const s = newGame();
    put(s, 0, T.motors.id, 'battle');
    const x = put(s, 0, T.body.id, 'battle');
    const v = put(s, 1, T.fireDr.id, 'battle');
    s.cards[v].tapped = true;
    const h = put(s, 0, T.body.id, 'hand');
    const r = attack(s, x, v, (p) => (p.kind === 'selectCards' && p.candidates?.includes(h) ? [h] : undefined));
    expect([...zone(r, x, v), n(r, 0, 'hand'), power(r, reg, x)]).toEqual(['battle', 'graveyard', 2, 3000]);
  });
});

describe('種族として読み違えていた条件', () => {
  const pick = (id: string, zone: 'deck' | 'mana' | 'hyperspatial', ids: string[]) => {
    const s = setup();
    const xs = ids.map((x) => put(s, 0, x, zone));
    const r = T[id as 'gatePsy'].type === 'spell' ? cast(s, T[id as 'gatePsy'].id) : enter(s, 0, T[id as 'gatePsy'].id);
    return H.zone(r, ...xs);
  };
  it('コマンド・サイキック、多色ドラゴン、D2フィールド', () => {
    expect(pick('gatePsy', 'hyperspatial', [T.psyOther.id, T.psyCom.id])).toEqual(['hyperspatial', 'battle']);
    expect(pick('multiDr', 'deck', [T.fireDr.id, T.multi.id, T.fnDragon.id])).toEqual(['deck', 'deck', 'hand']);
    expect(pick('dField', 'mana', [T.body.id, T.field.id])).toEqual(['mana', 'hand']);
  });
  it('封印をひとつ墓地に置く', () => {
    const s = setup();
    const v = put(s, 0, T.body.id, 'battle');
    const seals = bodies(s, 0, 'deck', 2);
    for (const x of seals) new Ctx(s, reg).moveCard(x, 'seal');
    s.cards[v].seals = [...seals];
    expect(cast(s, T.seal1.id).cards[v].seals).toHaveLength(1);
  });
  it('火のクリーチャーとバトル中、ドラゴン以外、シールドカード、ヒューマノイドかドラゴン', () => {
    const s = newGame();
    const x = put(s, 0, T.taji.id, 'battle');
    const v = put(s, 1, T.fireDr.id, 'battle');
    s.cards[v].tapped = true;
    expect(zone(attack(s, x, v), x, v)).toEqual(['battle', 'graveyard']);
    const g = newGame();
    const xs = [T.body.id, T.fireDr.id].map((id) => put(g, 1, id, 'battle'));
    expect(zone(enter(g, 0, T.mozart.id), ...xs)).toEqual(['graveyard', 'battle']);
    const d = newGame();
    const a = put(d, 0, T.dieHard.id, 'battle');
    bodies(d, 1, 'shield', 3);
    expect(n(attack(d, a), 1, 'shield')).toBe(1);
    for (const [id, ok] of [[T.fireDr.id, true], [T.body.id, false]] as const) {
      const k = newGame();
      put(k, 0, id, 'deck');
      const r = enter(k, 0, T.kill9.id);
      expect(canAttackWith(r, reg, 0, r.players[0].zones.battle[0])).toBe(ok);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { applyAction } from '../engine/engine';
import { def, keywords, power } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMX-20・DMR-17・DMX-19 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);
const EVO = { type: '進化クリーチャー', power: '6000', cost: '1' };

const { T, reg, put, act, settle, newGame, cast, attack, setup, some, zone, endTurn, bodies } = harness({
  evo: c('しんか', '進化―自分のクリーチャー１体の上に置く。', EVO),
  fire: c('ひ', [], { civ: '火', power: '4000' }),
  light: c('ひかり', [], { civ: '光' }),
  bird: c('とり', [], { race: 'ファイアー・バード' }),
  dragon: c('りゅう', [], { race: 'ドラゴン' }),
  blocker: c('ブロッカー', 'ブロッカー'),
  budo: spell('ぶじん', [L('その中から火のクリーチャーを１体、相手に見せ'), L('その見せたカードを自分の手札に加える')], { civ: '火' }),
  onikiri: c('鬼切丸', L('すべて火または無色であれば')),
  star: c('スタルリード', L('相手は自身のクリーチャーを１体しかアンタップできない')),
  fox: c('フォックス', ['進化―自分のクリーチャー１体の上に置く。', L('一番上のカードをバトルゾーンから自分の手札に戻して')], EVO),
  giran: c('ギラン', L('このクリーチャーを墓地からバトルゾーンにタップして出す')),
  bakua: c('バクア', L('１枚目を見せる。そのカードがドラゴンであれば')),
  fock: c('フォック', L('自分のクリーチャーすべての種族にゲリラ・コマンド')),
  vegas: c('ベガス', L('コストが５以上なら、カードを３枚引く')),
  dollar: c('ダラー', L('それ以外なら、カードを２枚引く')),
  lock: c('マナロック', L('相手のマナゾーンから光、水、闇、火、自然')),
  mono: c('みずマナ', [], { civ: '水' }),
  buddy: c('ブッディ', L('手札にあるクリーチャーを１体、このクリーチャーの下に')),
  poker: c('ポーカード', L('このクリーチャーを攻撃の後アンタップする')),
  nex: c('ネックス', L('それがファイアー・バードであれば')),
  shield: spell('ぼうへき', L('山札の一番下に置く。それが光のクリーチャーなら')),
  zaz: c('ザゼンダ', L('種族にエンジェル・コマンドを追加する'), { civ: '光', power: '3000' }),
  dealer: c('ディーラー', L('ターン最初のドロー以外で')),
  jag: c('ジャッグラ', L('そのクリーチャーを墓地に置くかわりに手札に戻す')),
  onba: c('オンバ', L('自分の他の、自然のパワー6000以上')),
  greenBig: c('みどり', [], { civ: '自然', power: '6000' }),
  taiman: spell('タイマン', L('次の自分のターンのはじめまで、そのクリーチャーのパワーを+4000')),
  mission: c('ミッション', ['シールド・セイバー（自分のシールドがブレイクされる時、かわりにこれを破壊してもよい）', L('これがバトルゾーンを離れた時')]),
  aldra: c('アルドラ', L('ブロッカー」を持つクリーチャーをバトルゾーンに出した後でしか')),
  jeanne: c('ジャンヌ', L('火の呪文または火のクリーチャーの能力')),
  fireKill: spell('ひのはかい', '相手のクリーチャーを１体選び、破壊する。', { civ: '火' }),
  fatal: c('ファタル', ['超無限進化-自分のオリジンまたはドラゴンを１体以上重ねた上に置く。', L('下に重ねたカード１枚につき、バトルゾーンにある')], { ...EVO, cost: '1' }),
  charge: c('ダイシャリン', L('自分が唱える呪文は「チャージャー」')),
  nworld: c('エヌワールド', L('各プレイヤーは自身の手札と墓地のカードをすべて')),
  hydro: spell('ハイドロ', L('バトルゾーンにある相手のカードをすべて')),
  saturday: spell('サタデー', L('ナイトメア、デスパペット')),
  puppet: c('パペット', [], { race: 'デスパペット' }),
  seven: c('セブン', L('火のカードが７枚以上あれば、このクリーチャー')),
  oni7: c('おに', [L('コスト７以上のクリーチャーであるシールドカード'), L('攻撃する時、自分のシールドをひとつ相手に選ばせてもよい')]),
  pangea: c('パンゲア', L('そのクリーチャーと同じ名前のカードを好きな枚数')),
  caesar: c('シーザー', L('コストの合計が７以下になるように好きな枚数')),
  sp4: spell('よん', 'カードを１枚引く。', { cost: '4' }),
  ludwig: c('ルードヴィヒ', L('そのマナの数字を１のかわりに２に'), { cost: '6' }),
  soul: c('ソウル', '【H・ソウル】【E・ソウル】'),
});

const deckTop = (s: ReturnType<typeof newGame>, p: 0 | 1, id: string) => {
  const x = put(s, p, id, 'hand');
  s.players[p].zones.hand.pop();
  s.cards[x].zone = 'deck';
  s.players[p].zones.deck.push(x);
  return x;
};

describe('DMX-20・DMR-17・DMX-19', () => {
  it('見せた火のクリーチャー以下のパワーを破壊し、マナ武装なら手札へ', () => {
    for (const armed of [true, false]) {
      const s = newGame();
      some(s, 0, armed ? T.mana.id : T.mono.id, 'mana', 5);
      const m = put(s, 0, T.mana.id, 'mana');
      s.players[0].zones.mana.forEach((i) => (s.cards[i].tapped = false));
      if (!armed) s.cards[m].tapped = false;
      const f = deckTop(s, 0, T.fire.id);
      const [a] = bodies(s, 1, 'battle', 1);
      const r = cast(s, T.budo.id);
      expect(zone(r, a, f)).toEqual(['graveyard', armed ? 'hand' : 'deck']);
    }
  });

  it('マナが火と無色だけなら強くなる', () => {
    const s = newGame();
    const x = put(s, 0, T.onikiri.id, 'battle');
    put(s, 0, T.fire.id, 'mana');
    expect([power(s, reg, x), !!keywords(s, reg, x).speedAttacker]).toEqual([4000, true]);
    put(s, 0, T.light.id, 'mana');
    expect(power(s, reg, x)).toBe(1000);
  });

  it('相手は1体しかアンタップできない（シールド2つ以下の間）', () => {
    for (const [n, left] of [[2, 1], [3, 0]] as const) {
      const s = newGame();
      put(s, 0, T.star.id, 'battle');
      bodies(s, 0, 'shield', n);
      const xs = bodies(s, 1, 'battle', 2);
      xs.forEach((x) => (s.cards[x].tapped = true));
      const r = endTurn(s);
      expect(xs.filter((x) => r.cards[x].tapped)).toHaveLength(left);
    }
  });

  it('攻撃の後、一番上だけ手札に戻る', () => {
    const s = setup();
    const b = put(s, 0, T.body.id, 'battle');
    bodies(s, 1, 'shield', 2);
    const f = put(s, 0, T.fox.id, 'hand');
    expect(zone(attack(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: f, evolveOn: b })), f), f, b)).toEqual(['hand', 'battle']);
  });

  it('バトルに負けるとタップして戻る', () => {
    const s = newGame();
    const x = put(s, 0, T.giran.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    s.cards[b].tapped = true;
    const r = attack(s, x, b);
    expect([r.cards[x].zone, r.cards[x].tapped]).toEqual(['battle', true]);
  });

  it('山札の上がドラゴンなら手札、違えば一番下', () => {
    for (const [id, z] of [[T.dragon.id, 'hand'], [T.body.id, 'deck']] as const) {
      const s = newGame();
      const x = put(s, 0, T.bakua.id, 'battle');
      bodies(s, 1, 'shield', 1);
      const t = deckTop(s, 0, id);
      const r = attack(s, x);
      expect(zone(r, t)).toEqual([z]);
      if (z === 'deck') expect(r.players[0].zones.deck[0]).toBe(t);
    }
  });

  it('このターンだけ種族を追加する', () => {
    const s = setup();
    const [a] = bodies(s, 0, 'battle', 1);
    const r = cast(s, T.fock.id);
    expect(def(r, reg, a).races).toContain('ゲリラ・コマンド');
    expect(def(endTurn(r), reg, a).races).not.toContain('ゲリラ・コマンド');
  });

  it('相手の山札の上のコストで分かれる', () => {
    for (const [id, big] of [[T.big.id, true], [T.body.id, false]] as const) {
      const s = setup();
      bodies(s, 1, 'battle', 2);
      const t = deckTop(s, 1, id);
      const r = cast(s, T.dollar.id);
      expect([r.players[1].zones.battle.length, r.players[0].zones.hand.length]).toEqual(big ? [0, 0] : [2, 2]);
      expect(r.players[1].zones.deck[0]).toBe(t);
      const s2 = setup();
      deckTop(s2, 1, id);
      expect(cast(s2, T.vegas.id).players[0].zones.hand).toHaveLength(big ? 3 : 0);
    }
  });

  it('文明ごとに1枚ずつタップし、次にアンタップしない', () => {
    const s = setup();
    const ms = [...some(s, 1, T.light.id, 'mana', 1), ...some(s, 1, T.mono.id, 'mana', 2), ...some(s, 1, T.fire.id, 'mana', 1)];
    const r = cast(s, T.lock.id);
    expect(ms.filter((x) => r.cards[x].tapped)).toHaveLength(3);
    const t = endTurn(r);
    expect(ms.filter((x) => t.cards[x].tapped)).toHaveLength(3);
  });

  it('破壊のかわりに、手札のクリーチャーを下に置く', () => {
    const s = setup();
    const x = put(s, 0, T.buddy.id, 'battle');
    const [h] = bodies(s, 0, 'hand', 1);
    const r = cast(s, T.ownKill.id);
    expect(r.cards[x].zone).toBe('battle');
    expect(r.cards[x].under).toContain(h);
  });

  it('コスト5以上が見えたら攻撃の後アンタップ', () => {
    for (const [id, tapped] of [[T.big.id, false], [T.body.id, true]] as const) {
      const s = newGame();
      const x = put(s, 0, T.poker.id, 'battle');
      bodies(s, 1, 'shield', 1);
      deckTop(s, 1, id);
      expect(attack(s, x).cards[x].tapped).toBe(tapped);
    }
  });

  it('ファイアー・バードなら出し、違えば山札の下', () => {
    const s = setup();
    const t = deckTop(s, 0, T.bird.id);
    expect(zone(cast(s, T.nex.id), t)).toEqual(['battle']);
  });

  it('見せたカードが光のクリーチャーならシールド追加', () => {
    for (const [id, n] of [[T.light.id, 1], [T.body.id, 0]] as const) {
      const s = setup();
      const t = deckTop(s, 0, id);
      const r = cast(s, T.shield.id);
      expect(r.players[0].zones.shield).toHaveLength(n);
      expect(r.players[0].zones.deck[0]).toBe(t);
    }
  });

  it('数をみたすと種族が増える', () => {
    const s = newGame();
    const x = put(s, 0, T.zaz.id, 'battle');
    const o = put(s, 0, T.onba.id, 'battle');
    expect(def(s, reg, x).races).not.toContain('エンジェル・コマンド');
    some(s, 0, T.light.id, 'battle', 2);
    put(s, 0, T.greenBig.id, 'battle');
    expect([def(s, reg, x).races.includes('エンジェル・コマンド'), power(s, reg, x)]).toEqual([true, 5000]);
    expect([def(s, reg, o).races.includes('ゲリラ・コマンド'), keywords(s, reg, o).breaker]).toEqual([true, 2]);
  });

  it('ターン最初のドロー以外で強くなる', () => {
    const s = setup();
    const x = put(s, 0, T.dealer.id, 'battle');
    s.players[0].drawnThisTurn = 1;
    expect(power(cast(s, T.sp.id), reg, x)).toBe(3000);
    const t = endTurn(endTurn(newGameWith(T.dealer.id)));
    expect(power(t, reg, t.players[0].zones.battle[0])).toBe(1000);
  });

  it('相手のシールドが2つ以下なら破壊のかわりに手札へ', () => {
    for (const [n, z] of [[2, 'hand'], [3, 'graveyard']] as const) {
      const s = setup();
      const x = put(s, 0, T.jag.id, 'battle');
      bodies(s, 1, 'shield', n);
      expect(zone(cast(s, T.ownKill.id), x)).toEqual([z]);
    }
  });

  it('次の自分のターンのはじめまで +4000、プレイヤーを攻撃できない', () => {
    const s = setup();
    const [a] = bodies(s, 1, 'battle', 1);
    const r = endTurn(cast(s, T.taiman.id));
    expect([power(r, reg, a), !!keywords(r, reg, a).cannotAttackPlayers]).toEqual([7000, true]);
  });

  it('シールド・セイバーと、離れた時の破壊', () => {
    const s = newGame();
    const x = put(s, 1, T.mission.id, 'battle');
    const [sh] = bodies(s, 1, 'shield', 1);
    const [a, b] = bodies(s, 0, 'battle', 2);
    expect(zone(attack(s, a), x, sh, a, b)).toEqual(['graveyard', 'shield', 'battle', 'graveyard']);
  });

  it('ブロッカーを出した後だけプレイヤーを攻撃できる', () => {
    const s = setup();
    const x = put(s, 0, T.aldra.id, 'battle');
    expect(!!keywords(s, reg, x).cannotAttackPlayers).toBe(true);
    expect(!!keywords(cast(s, T.body.id), reg, x).cannotAttackPlayers).toBe(true);
    expect(!!keywords(cast(s, T.blocker.id), reg, x).cannotAttackPlayers).toBe(false);
  });

  it('火の呪文では選べない', () => {
    const s = setup();
    const x = put(s, 1, T.jeanne.id, 'battle');
    expect(zone(cast(s, T.fireKill.id), x)).toEqual(['battle']);
    expect(zone(cast(s, T.foeKill.id), x)).toEqual(['graveyard']);
  });

  it('超無限進化：重ねた数だけ手札に戻す', () => {
    const s = setup();
    const ds = some(s, 0, T.dragon.id, 'battle', 2);
    bodies(s, 1, 'battle', 3);
    const x = put(s, 0, T.fatal.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, evolveFrom: ds } as never), (p) => p.candidates?.filter((i) => s.cards[i].owner === 1).slice(0, 2));
    expect(r.cards[x].under).toHaveLength(2);
    expect(r.players[1].zones.battle).toHaveLength(1);
  });

  it('呪文がチャージャーを得る', () => {
    const s = setup();
    put(s, 0, T.charge.id, 'battle');
    expect(cast(s, T.sp.id).players[0].zones.mana).toHaveLength(6);
    expect(cast(setup(), T.sp.id).players[0].zones.mana).toHaveLength(5);
  });

  it('手札と墓地を戻して5枚ずつ引く', () => {
    const s = setup();
    bodies(s, 0, 'hand', 2);
    bodies(s, 1, 'graveyard', 3);
    const r = cast(s, T.nworld.id);
    expect(r.players.map((p) => [p.zones.hand.length, p.zones.graveyard.length])).toEqual([[5, 0], [5, 0]]);
  });

  it('相手のカードをすべて戻した数だけ引く', () => {
    const s = setup();
    bodies(s, 1, 'battle', 3);
    const r = cast(s, T.hydro.id);
    expect([r.players[1].zones.hand.length, r.players[0].zones.hand.length]).toEqual([3, 3]);
  });

  it('全破壊の後、指定の種族だけ両者の墓地から出る', () => {
    const s = setup();
    const a = put(s, 0, T.puppet.id, 'graveyard');
    const b = put(s, 1, T.puppet.id, 'graveyard');
    const [d] = bodies(s, 1, 'battle', 1);
    const r = cast(s, T.saturday.id);
    expect(zone(r, a, b, d)).toEqual(['battle', 'battle', 'graveyard']);
    expect([r.players[0].zones.battle.includes(a), r.players[1].zones.battle.includes(b)]).toEqual([true, true]);
  });

  it('マナ武装7', () => {
    const s = newGame();
    const x = put(s, 0, T.seven.id, 'battle');
    some(s, 0, T.fire.id, 'mana', 6);
    expect(keywords(s, reg, x).speedAttacker).toBeFalsy();
    put(s, 0, T.fire.id, 'mana');
    expect([keywords(s, reg, x).speedAttacker, keywords(s, reg, x).breaker]).toEqual([true, 3]);
  });

  it('同じ名前のクリーチャーを山札から好きな数出す', () => {
    const s = setup();
    put(s, 0, T.pangea.id, 'battle');
    some(s, 0, T.light.id, 'deck', 2);
    expect(cast(s, T.light.id).players[0].zones.battle).toHaveLength(4);
  });

  it('墓地の呪文をコスト合計7まで唱えて山札の下へ', () => {
    const s = newGame();
    const x = put(s, 0, T.caesar.id, 'battle');
    bodies(s, 1, 'shield', 1);
    const sp = [put(s, 0, T.sp4.id, 'graveyard'), put(s, 0, T.sp4.id, 'graveyard'), put(s, 0, T.sp.id, 'graveyard')];
    const r = attack(s, x, undefined, (p) => (p.candidates?.includes(sp[0]) && (p.max ?? 0) > 1 ? [sp[0], sp[2]] : undefined));
    expect(zone(r, ...sp)).toEqual(['deck', 'graveyard', 'deck']);
    expect(r.players[0].zones.hand).toHaveLength(2);
  });

  it('ドラゴンのマナを2として払える', () => {
    const s = newGame();
    some(s, 0, T.dragon.id, 'mana', 3).forEach((i) => (s.cards[i].tapped = false));
    const x = put(s, 0, T.ludwig.id, 'hand');
    expect(applyAction(s, { type: 'PLAY_CARD', player: 0, iid: x }, reg).error).toBeFalsy();
    const y = newGame();
    bodies(y, 0, 'mana', 3).forEach((i) => (y.cards[i].tapped = false));
    expect(applyAction(y, { type: 'PLAY_CARD', player: 0, iid: put(y, 0, T.ludwig.id, 'hand') }, reg).error).toBeTruthy();
  });

  it('コスト7以上のクリーチャーのシールドだけ S・トリガー', () => {
    for (const [id, z] of [[T.big.id, 'battle'], [T.body.id, 'hand']] as const) {
      const s = newGame();
      put(s, 0, T.oni7.id, 'battle');
      const sh = put(s, 0, id, 'shield');
      const [a] = bodies(s, 1, 'battle', 1);
      expect(zone(attack(endTurn(s), a, undefined, undefined, 1), sh)).toEqual([z]);
    }
  });

  it('目印だけの行は全自動', () => expect(T.soul.support).toBe('full'));
});

function newGameWith(id: string) {
  const s = newGame();
  put(s, 0, id, 'battle');
  return s;
}

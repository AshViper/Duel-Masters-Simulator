import { describe, expect, it } from 'vitest';
import { Ctx } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { breakerCount, canAttackWith, def, keywords, power } from '../engine/queries';
import type { GameState, PlayerId } from '../engine/types';
import { anyCopiesAllowed } from '../deck/rules';
import { c, harness, lineFinder, spell, type Pick } from '../testing/cardHarness';
import { REST_X } from './officialRestX';

// DMR-20・DMR-21 の、手動が残っていた文
const L = lineFinder(REST_X);
const D2 = { type: 'D2フィールド', power: '' };
const DR = { race: 'コマンド・ドラゴン' };
const GI = { race: 'ジャイアント', civ: '自然' };
const first = 'それがそのターンはじめての攻撃であれば、';
const H = harness({
  field: c('ただのフィールド', [], D2),
  heavy: c('ヘビーポップ', L('同じ名前のクリーチャーが４体以上')),
  warusura: c('ワルスラS', L('自分のD２フィールドがバトルゾーンにあれば、自分のクリーチャーは選べない')),
  abare: c('アバレ', L('多色ではないカードが出るまで')),
  multi: c('たしょく', [], { civ: '火/自然' }),
  star: c('ミラクルスター', ['W・ブレイカー', L('その中にある呪文を１枚')], { power: '10500' }),
  question: c('クエスチョン', L('相手が破壊しなかったら')),
  giga: c('ギガトロン', L('それがD２フィールド、イニシャルズ')),
  initial: c('いにしゃる', [], { race: 'イニシャルズ' }),
  maria: c('マリア', L('アンタップしていたら、離れるかわりに')),
  prince: c('プリンス', L('破壊したクリーチャーと同じ文明'), { cost: '6' }),
  sisk: c('暗黒鎧 ダースシスK', [L('召喚コストを支払う時、かわりに'), L('このクリーチャーと同じ名前の')], { cost: '9' }),
  mega: c('メガデス', L('それよりパワーの小さい相手のクリーチャーを１体、破壊する。'), { power: '8000' }),
  yo: c('ヨーサーク', [L('マナゾーンにあるコスト１の'), L('他の自然のクリーチャー１体につき、')], { civ: '自然' }),
  one: c('いち', [], { civ: '自然' }),
  mauri: c('マウリエル', L('シールドをひとつ少なく')),
  amyu: c('アミュ', L('多色カードをマナゾーンに置いた時、そのカードをアンタップ')),
  emerald: c('エメラルド', L('このクリーチャーを手札から捨てる時、墓地に置くかわりに')),
  handes: spell('ハンデス', '相手の手札を１枚見ないで選び、捨てさせる。'),
  miranda: c('ミランダ', L('自分の多色クリーチャーは選べない')),
  garden: c('ガーデン', [L('すべてに「エスケープ」'), L('手札を２枚まで裏向きのまま')], D2),
  knight: c('ナイト', L('３体以上あれば、このクリーチャーはブロックされず')),
  lab: c('研究所', [L('自分のクリーチャーがバトルゾーンに出た時、カードを１枚引いてもよい'), L('同じコストのクリーチャーを１体')], D2),
  hari: c('ハリデル', L('そのターン中に破壊された自分の'), D2),
  arena: c('アリーナ', [L('そのクリーチャーは相手のシールドをひとつブレイクしてもよい'), L('アンタップしていても攻撃される')], D2),
  sweet: c('甘味', [L('ドリームメイトとジャイアント'), L('コスト７以上のジャイアントはすべて')], GI),
  giant: c('おおきい', [], { ...GI, cost: '7', power: '7000' }),
  palace: c('ベルファーレ', L('そのターンの残りをとばす')),
  lion: spell('獅子王', L('そのクリーチャーをマナゾーンに置く。この呪文'), { cost: '1' }),
  jean: c('ジーン', L('相手は、自分の墓地からクリーチャーを２体')),
  ryutei: spell('龍帝', [L('火のクリーチャー１体よりパワーの小さい'), 'この呪文を唱えた後、自分の墓地に置くかわりに山札に加えてシャッフルする。']),
  fire5: c('ひご', [], { civ: '火', power: '5000' }),
  pomo: c('ポモミ', 'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。'),
  savage: c('サベージ', L('D２フィールド１枚またはクリーチャーを１体、自分の墓地')),
  sicilia: c('シチリア', 'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーと相手のクリーチャーを１体ずつ選んでもよい。その選んだクリーチャー２体をバトルさせる。'),
  antoi: c('アントワネット', L('召喚コストは最大３')),
  buster: spell('バスター', L('自分のクリーチャー１体はパワーを+5000')),
  ohanap: c('オハナ', 'このカードは、４枚以上デッキに入れることができる。'),
  nagi: c('ナーギ', 'このクリーチャーがバトルゾーンに出た時、自分の手札を２枚まで相手に見せてもよい。それらのカードの文明に水と闇があれば、クリーチャーを１体選び、持ち主の手札に戻す。'),
  water: c('みず', [], { civ: '水', cost: '4' }),
  turbo: c('ツインターボ', L('ブロッカー」を持つクリーチャーをもう１体')),
  blk: c('かべ', 'ブロッカー'),
  tri: c('トライオン', L('光と自然を文明に持つ')),
  lightNature: c('ひかりしぜん', [], { civ: '光/自然' }),
  pucho: c('プチョヘンザ', L('よりコストが小さい相手のクリーチャーは')),
  freebie: spell('ただだし', 'クリーチャーを１体、自分の手札からバトルゾーンに出す。'),
  // DMR-20
  dueze: c('デュエゼウス', ['このクリーチャーがバトルゾーンに出た時または攻撃する時、自分のクリーチャーの数が自分のシールドの数以上なら、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置いてもよい。', L('コスト９のシールドカード')]),
  light9: c('ひかりきゅう', [], { civ: '光', cost: '9' }),
  gachi: c('ガチ', ['進化―自分の水のクリーチャー１体の上に置く。', L('１体のかわりに３体まで')], { type: '進化クリーチャー', civ: '水', cost: '1' }),
  duela: c('デュエランド', L('こうして７枚すべてを使った')),
  waterSp: spell('みずじゅもん', 'カードを１枚引く。', { civ: '水' }),
  desuma: c('デスマトメル', L('その下に重ねたカードを３枚')),
  gate: c('デスゲイト', L('破壊したクリーチャーよりコストが小さい')),
  dark: c('やみ', [], { cost: '3' }),
  dora: c('ドラッケン', L('他の火のクリーチャーのパワーは+6000')),
  para: c('パラスキング', [L('すべての文明のカードとして扱う'), L('召喚コストを５少なく')]),
  daddy: c('ダディ', L('山札の上から５枚まで')),
  tako: c('タコンチュ', [L('種族にマジック・コマンドを追加する'), L('かわりに相手はカードを５枚引き')], { civ: '水' }),
  jura: c('ジュランデス', [L('13枚より少なければ'), L('墓地にあるカードをすべて山札に加えて')]),
  amecchi: c('アメッチ', 'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。それが火のドラゴンなら自分の手札に加え、それ以外なら山札の一番下に置く。'),
  fireDr: c('ひりゅう', [], { ...DR, civ: '火' }),
  rapt: c('パラスラプト', L('いずれかのプレイヤーのシールドが２つ以下')),
  berna: c('ベルナーレ', L('それらのクリーチャーは攻撃もブロックもできない。'), { civ: '水' }),
  show: spell('ショータイム', L('その中でコストが一番大きいクリーチャー以上')),
  dark5: c('ご', [], { cost: '5' }),
  answer: spell('ビッグアンサー', L('自分の???か')),
  theAns: c('こたえ', [], { race: 'ジ・アンサー' }),
  proto: c('プロテジェレ', ['進化―自分の光のクリーチャー１体の上に置く。', L('手札にあるこのクリーチャーをそのクリーチャーの上')], { type: '進化クリーチャー', civ: '光', cost: '4', power: '6000' }),
  lightC: c('ひかり', [], { civ: '光', power: '2000' }),
  lightBlk: c('ひかりかべ', 'ブロッカー', { civ: '光', power: '2000' }),
  mini: c('ブラックミニ', L('水のカードが３枚以上あれば、カードを１枚引いて')),
  raidon: c('ライドン', ['スピードアタッカー', L('このクリーチャーの下に重ねてもよい。そうしたら')], { power: '7000' }),
  complete: c('完全防御', L('クリーチャーによる攻撃以外の方法')),
  mari: c('マリニャン', `自分のクリーチャーが攻撃する時、${first}自分の山札の上から１枚目を表向きにしてもよい。それがクリーチャーなら自分の手札に加え、それ以外ならマナゾーンに置く。`),
  nipu: c('ニプラス', `自分のクリーチャーが攻撃する時、${first}そのターン、そのクリーチャーのパワーを+2000する。`),
  feni: c('フェニクル', L('かわりにこのクリーチャーを裏向きにし')),
  jai: c('ジェイリー', L('「シールド・セイバー」を与える')),
  danda: c('ダンダーツ', L('いずれかのシールドゾーンからシールドをひとつ選んで見る')),
  topasu: c('宇宙 トーパス', L('《宇宙 トーパス》を１体')),
  batora: c('バトラッチ', 'このクリーチャーがバトルゾーンに出た時、自分のファイアー・バードまたはドラゴンを１体と、相手のクリーチャーを１体選んでもよい。選んだクリーチャー２体をバトルさせる。'),
  yado: c('ヤドック', L('枚数より大きいコストを持つ')),
  gyu: c('ギュウジン丸', L('６体以上山札に加えた')),
  cond: c('ナレ太', '自分のクリーチャーの数が自分のシールドの数以上なら、このクリーチャーに「スピードアタッカー」を与える。'),
  grave: c('ヴォチ', '自分のクリーチャーの数が自分のシールドの数以上なら、このクリーチャーを墓地から召喚してもよい。'),
});
const { T, reg, put, act, settle, newGame, mana, cast, attack, setup, zone, endTurn, bodies, some, top } = H;
type Z = 'hand' | 'battle' | 'shield' | 'mana' | 'graveyard' | 'deck';
const n = (s: GameState, p: PlayerId, z: Z) => s.players[p].zones[z].length;
/** 効果で出す（出た時の能力も解決）。under：下に重ねる枚数 */
const enter = (s: GameState, player: PlayerId, id: string, pick?: Pick, summoned = false, under = 0) => {
  const iid = put(s, player, id, 'hand');
  s.queue.push({ kind: 'enterBattle', player, iid, summoned });
  if (under) s.cards[iid].under = bodies(s, player, 'deck', under).map((x) => (s.players[player].zones.deck.splice(s.players[player].zones.deck.indexOf(x), 1), x));
  const ctx = new Ctx(s, reg);
  ctx.run();
  return settle(ctx.s, pick);
};
/** iid を選べる時はそれを選ぶ */
const prefer = (...want: string[]): Pick => (p) => { const hit = want.filter((x) => p.candidates?.includes(x)); return p.kind === 'selectCards' && hit.length ? hit : undefined; };
const playable = (s: GameState, x: string, p: PlayerId = 0) => getLegalActions(s, reg, p).some((a) => a.type === 'PLAY_CARD' && a.iid === x);

describe('DMR-21', () => {
  it('どのカードも手動の処理が残らない', () => {
    for (const card of Object.values(T)) expect(card.support, card.name).toBe('full');
  });
  it('ヘビーポップ：D2フィールドと同名4体で勝つ', () => {
    for (const k of [4, 3]) {
      const s = newGame();
      s.activePlayer = 1;
      put(s, 0, T.heavy.id, 'battle');
      put(s, 0, T.field.id, 'battle');
      bodies(s, 0, 'battle', k);
      expect(endTurn(s).winner).toBe(k === 4 ? 0 : null);
    }
  });
  it('ワルスラS・ミランダカー：選ばれない', () => {
    for (const has of [true, false]) {
      const s = setup();
      const w = put(s, 1, T.warusura.id, 'battle');
      if (has) put(s, 1, T.field.id, 'battle');
      expect(zone(cast(s, T.foeKill.id), w)).toEqual([has ? 'battle' : 'graveyard']);
    }
    const s = setup();
    const a = put(s, 1, T.multi.id, 'battle');
    const b = put(s, 1, T.miranda.id, 'battle');
    expect(zone(cast(s, T.foeKill.id), a, b)).toEqual(['battle', 'graveyard']);
  });
  it('アバレマックス：多色ではないカードまでマナへ', () => {
    const s = newGame();
    const xs = [T.body.id, T.body.id, T.multi.id, T.multi.id].map((id) => put(s, 0, id, 'hand'));
    for (const x of xs) new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
    expect(zone(enter(s, 0, T.abare.id), ...xs)).toEqual(['deck', 'mana', 'mana', 'mana']);
  });
  it('ミラクルスター：表向きにしたシールドの呪文を唱え、残りは手札へ', () => {
    const go = (use: boolean) => {
      const s = newGame();
      const a = put(s, 0, T.star.id, 'battle');
      const k = put(s, 1, T.foeKill.id, 'shield');
      const x = put(s, 1, T.body.id, 'shield');
      const v = put(s, 1, T.body.id, 'battle');
      const r = attack(s, a, undefined, (p) => (p.candidates?.includes(k) && !p.candidates.includes(x) ? (use ? [k] : []) : undefined));
      return zone(r, k, x, v);
    };
    expect(go(true)).toEqual(['graveyard', 'hand', 'graveyard']);
    expect(go(false)).toEqual(['hand', 'hand', 'battle']);
  });
  it('クエスチョン：相手が破壊するか、全部戻るか', () => {
    for (const mode of ['0', '1']) {
      const s = newGame();
      bodies(s, 1, 'battle', 3);
      const r = enter(s, 0, T.question.id, (p) => (p.kind === 'chooseMode' ? (expect(p.player).toBe(1), [mode]) : undefined));
      expect([n(r, 1, 'battle'), n(r, 1, 'hand')]).toEqual(mode === '0' ? [2, 0] : [0, 3]);
    }
  });
  it('ギガトロン：イニシャルズなら手札、D2フィールドがあれば出せる', () => {
    const go = (id: string, has: boolean) => {
      const s = newGame();
      const a = put(s, 0, T.giga.id, 'battle');
      if (has) put(s, 0, T.field.id, 'battle');
      const x = put(s, 0, id, 'hand');
      new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
      bodies(s, 1, 'shield', 2);
      return zone(attack(s, a), x)[0];
    };
    expect([go(T.initial.id, false), go(T.initial.id, true), go(T.body.id, true)]).toEqual(['hand', 'battle', 'deck']);
  });
  it('パーフェクト・マリア：アンタップしていれば離れない', () => {
    for (const tapped of [true, false]) {
      const s = setup();
      const x = put(s, 1, T.maria.id, 'battle');
      s.cards[x].tapped = tapped;
      expect(zone(cast(s, T.foeKill.id), x)).toEqual([tapped ? 'graveyard' : 'battle']);
    }
  });
  it('プリンスS：召喚したクリーチャーを破壊し、同じ文明なら出す', () => {
    for (const [id, to] of [[T.dark.id, 'battle'], [T.water.id, 'hand']] as const) {
      const s = setup();
      put(s, 0, T.prince.id, 'battle');
      const x = put(s, 0, id, 'hand');
      new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
      const v = put(s, 0, T.body.id, 'hand');
      expect(zone(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: v })), v, x)).toEqual(['graveyard', to]);
    }
  });
  it('ダースシスK：マナのかわりに支払い、墓地の同名も出る', () => {
    const s = newGame();
    const v = put(s, 0, T.body.id, 'battle');
    const g = put(s, 0, T.sisk.id, 'graveyard');
    const h = put(s, 0, T.body.id, 'hand');
    const x = put(s, 0, T.sisk.id, 'hand');
    const a = getLegalActions(s, reg, 0).find((q) => q.type === 'PLAY_CARD' && q.iid === x)!;
    expect(zone(settle(act(s, a)), v, g, h, x)).toEqual(['graveyard', 'battle', 'graveyard', 'battle']);
  });
  it('メガ・デストロイ：手札に加えたクリーチャーより小さい相手だけ破壊', () => {
    const s = newGame();
    const x = put(s, 0, T.fire5.id, 'hand');
    new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
    const [a, b] = [put(s, 1, T.big.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    expect(zone(enter(s, 0, T.mega.id), x, a, b)).toEqual(['hand', 'battle', 'graveyard']);
  });
  it('ヨー・サーク：マナからコスト1を召喚、自然の数だけ強化', () => {
    const s = setup();
    const y = put(s, 0, T.yo.id, 'battle');
    some(s, 0, T.one.id, 'battle', 2);
    const m = put(s, 0, T.one.id, 'mana');
    const k = put(s, 0, T.water.id, 'mana');
    expect([playable(s, m), playable(s, k), power(s, reg, y)]).toEqual([true, false, 1000]);
    put(s, 0, T.field.id, 'battle');
    expect([power({ ...s }, reg, y), breakerCount({ ...s }, reg, y)]).toEqual([13000, 3]);
  });
  it('マウリエル・アミュレックス・エメラルド', () => {
    const s = newGame();
    put(s, 1, T.mauri.id, 'battle');
    expect(breakerCount(s, reg, put(s, 0, T.star.id, 'battle'))).toBe(1);
    const g = newGame();
    put(g, 0, T.amyu.id, 'battle');
    const x = put(g, 0, T.multi.id, 'hand');
    g.phase = 'charge';
    expect(settle(act(g, { type: 'CHARGE_MANA', player: 0, iid: x })).cards[x].tapped).toBe(false);
    const e = setup();
    const y = put(e, 1, T.emerald.id, 'hand');
    expect(zone(cast(e, T.handes.id), y)).toEqual(['battle']);
  });
  it('サイケデリック・ガーデン：エスケープとDスイッチ', () => {
    const s = setup();
    put(s, 0, T.garden.id, 'battle');
    const x = put(s, 0, T.body.id, 'battle');
    bodies(s, 0, 'shield', 1);
    const r = cast(s, T.ownKill.id);
    expect([zone(r, x)[0], n(r, 0, 'shield'), n(r, 0, 'hand')]).toEqual(['battle', 0, 1]);
    expect(n(endTurn(r), 0, 'shield')).toBe(1);
  });
  it('ワルスラナイトS：3体以上で能力を得る', () => {
    const s = newGame();
    const x = put(s, 0, T.knight.id, 'battle');
    bodies(s, 0, 'battle', 1);
    expect(keywords(s, reg, x).unblockable).toBeFalsy();
    bodies(s, 0, 'battle', 1);
    expect(keywords({ ...s }, reg, x)).toMatchObject({ unblockable: true, untargetable: true });
    bodies(s, 1, 'shield', 2);
    expect(n(attack({ ...s }, x), 0, 'hand')).toBe(2);
  });
  it('ワルスラー研究所：同じコストのクリーチャーを1体ずつ', () => {
    const s = newGame();
    s.activePlayer = 1;
    put(s, 0, T.lab.id, 'battle');
    bodies(s, 0, 'battle', 1);
    put(s, 0, T.dark.id, 'battle');
    const hs = [T.body.id, T.body.id, T.dark.id, T.water.id].map((id) => put(s, 0, id, 'hand'));
    const r = endTurn(s);
    expect(zone(r, ...hs).filter((z) => z === 'battle')).toHaveLength(2);
    expect(zone(r, hs[2], hs[3])).toEqual(['battle', 'hand']);
  });
  it('ハリデルベルグ：このターン破壊された自分のクリーチャーが戻る', () => {
    const s = setup();
    put(s, 0, T.hari.id, 'battle');
    const old = put(s, 0, T.body.id, 'graveyard');
    const x = put(s, 0, T.body.id, 'battle');
    expect(zone(endTurn(cast(s, T.ownKill.id)), x, old)).toEqual(['battle', 'graveyard']);
  });
  it('アリーナ・カモーネ：バトルに勝つとブレイク、Dスイッチでアンタップも攻撃できる', () => {
    const s = newGame();
    s.activePlayer = 1;
    put(s, 0, T.arena.id, 'battle');
    const a = put(s, 0, T.big.id, 'battle');
    const v = put(s, 1, T.body.id, 'battle');
    bodies(s, 1, 'shield', 2);
    const r = endTurn(s);
    r.phase = 'attack';
    const q = attack(r, a, v);
    expect([zone(q, v)[0], n(q, 1, 'shield')]).toEqual(['graveyard', 1]);
  });
  it('甘味の超人：大型ジャイアントを強化し、マナを起こす', () => {
    const s = newGame();
    const g = put(s, 0, T.giant.id, 'battle');
    const m = put(s, 0, T.giant.id, 'mana');
    s.cards[m].tapped = true;
    const r = enter(s, 0, T.sweet.id);
    expect([r.cards[m].tapped, power(r, reg, g), breakerCount(r, reg, g)]).toEqual([false, 12000, 2]);
  });
  it('ベルファーレ：破壊されたらターンの残りをとばす', () => {
    const s = setup();
    put(s, 1, T.palace.id, 'battle');
    expect(cast(s, T.foeKill.id).activePlayer).toBe(1);
    const g = newGame();
    s.activePlayer = 0;
    const p = put(g, 1, T.palace.id, 'battle');
    g.cards[p].tapped = true;
    bodies(g, 1, 'shield', 2);
    expect(attack(g, put(g, 0, T.body.id, 'battle')).activePlayer).toBe(1);
  });
  it('獅子王の紋章：出してブロッカー、次の自分のターンのはじめにマナへ', () => {
    const s = setup();
    const x = put(s, 0, T.one.id, 'hand');
    new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
    const r = cast(s, T.lion.id);
    expect([zone(r, x)[0], keywords(r, reg, x).blocker, r.players[0].zones.graveyard.length]).toEqual(['battle', true, 0]);
    const q = endTurn(endTurn(r));
    expect(zone(q, x)).toEqual(['mana']);
  });
  it('ジーン：相手が選ぶ。2体いなければ2枚引く', () => {
    const go = (k: number, mode: string) => {
      const s = newGame();
      bodies(s, 0, 'graveyard', k);
      const r = enter(s, 0, T.jean.id, (p) => (p.kind === 'chooseMode' ? [mode] : undefined));
      return [n(r, 0, 'hand'), n(r, 0, 'graveyard')];
    };
    expect([go(3, '0'), go(3, '1'), go(1, '0')]).toEqual([[2, 1], [2, 3], [2, 1]]);
  });
  it('龍帝の紋章：火のクリーチャーより小さい相手を破壊し、自然をマナへ', () => {
    const s = setup();
    const xs = [T.one.id, T.fire5.id].map((id) => put(s, 0, id, 'hand'));
    for (const x of xs) new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
    const [a, b] = [put(s, 1, T.big.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    const r = cast(s, T.ryutei.id);
    expect([...zone(r, xs[0], xs[1], a, b), n(r, 0, 'graveyard')]).toEqual(['mana', 'deck', 'battle', 'graveyard', 0]);
  });
  it('P・M・O・M・Y、サベージ、シチリア、バスター・チャージャー', () => {
    expect(n(enter(newGame(), 0, T.pomo.id), 0, 'shield')).toBe(1);
    const s = newGame();
    const f = put(s, 0, T.field.id, 'graveyard');
    expect(zone(enter(s, 0, T.savage.id, prefer(f)), f)).toEqual(['hand']);
    const g = newGame();
    const [a, v] = [put(g, 0, T.big.id, 'battle'), put(g, 1, T.body.id, 'battle')];
    expect(zone(enter(g, 0, T.sicilia.id, prefer(a, v)), a, v)).toEqual(['battle', 'graveyard']);
    const b = setup();
    const x = put(b, 0, T.body.id, 'battle');
    const r = cast(b, T.buster.id);
    expect([power(r, reg, x), breakerCount(r, reg, x)]).toEqual([8000, 2]);
  });
  it('アントワネット：ジャイアントが3軽くなる。オハナップは何枚でも入る', () => {
    const s = setup(4);
    const x = put(s, 0, T.giant.id, 'hand');
    expect(playable(s, x)).toBe(false);
    put(s, 0, T.antoi.id, 'battle');
    expect(playable({ ...s }, x)).toBe(true);
    expect([anyCopiesAllowed(T.ohanap), anyCopiesAllowed(T.body)]).toEqual([true, false]);
  });
  it('ナーギ：水と闇を見せた時だけ戻す', () => {
    for (const ids of [[T.water.id, T.dark.id], [T.water.id, T.water.id]]) {
      const s = newGame();
      const v = put(s, 1, T.body.id, 'battle');
      for (const id of ids) put(s, 0, id, 'hand');
      const r = enter(s, 0, T.nagi.id, prefer(v));
      expect([zone(r, v)[0], n(r, 0, 'hand')]).toEqual([ids[0] === ids[1] ? 'battle' : 'hand', 2]);
    }
  });
  it('ツインターボ・トライオン・プチョヘンザ', () => {
    for (const has of [true, false]) {
      const s = newGame();
      some(s, 1, T.blk.id, 'battle', 3);
      if (has) put(s, 0, T.one.id, 'battle');
      expect(n(enter(s, 0, T.turbo.id), 1, 'battle')).toBe(has ? 1 : 2);
    }
    const s = newGame();
    const xs = [T.one.id, T.lightNature.id].map((id) => put(s, 0, id, 'hand'));
    for (const x of xs) new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
    expect(zone(enter(s, 0, T.tri.id), ...xs)).toEqual(['deck', 'hand']);
    for (const [id, tapped] of [[T.dark.id, true], [T.water.id, false]] as const) {
      const g = newGame();
      put(g, 1, T.pucho.id, 'battle');
      bodies(g, 1, 'mana', 4);
      const r = enter(g, 0, id);
      expect(r.cards[r.players[0].zones.battle[0]].tapped).toBe(tapped);
    }
  });
});

describe('DMR-20', () => {
  it('デュエゼウス：クリーチャーがシールド以上なら追加、シールド2つ以下で光のコスト9にS・トリガー', () => {
    expect(n(enter(newGame(), 0, T.dueze.id), 0, 'shield')).toBe(1);
    const s = newGame();
    bodies(s, 0, 'shield', 2);
    expect(n(enter(s, 0, T.dueze.id), 0, 'shield')).toBe(2);
    const g = newGame();
    put(g, 1, T.dueze.id, 'battle');
    const x = put(g, 1, T.light9.id, 'shield');
    expect(zone(attack(g, put(g, 0, T.body.id, 'battle')), x)).toEqual(['battle']);
  });
  it('下に3枚以上あれば強くなる（ガチダイオー・ダディパイン）', () => {
    for (const k of [0, 3]) {
      const s = newGame();
      bodies(s, 1, 'battle', 4);
      expect(n(enter(s, 0, T.daddy.id, undefined, false, k), 0, 'mana')).toBe(k ? 5 : 1);
      const g = setup();
      bodies(g, 1, 'battle', 4);
      const b = put(g, 0, T.water.id, 'battle');
      if (k) g.cards[b].under = bodies(g, 0, 'deck', 2).map((x) => (g.players[0].zones.deck.splice(g.players[0].zones.deck.indexOf(x), 1), x));
      expect(n(cast(g, T.gachi.id), 1, 'battle')).toBe(k ? 1 : 3);
    }
  });
  it('デュエランド：7枚全部使えば勝つ', () => {
    for (const k of [7, 6]) {
      const s = newGame();
      for (const id of [...Array(7 - k).fill(T.dark.id), ...Array(k - 3).fill(T.water.id), ...Array(3).fill(T.waterSp.id)]) new Ctx(s, reg).moveCard(put(s, 0, id, 'hand'), 'deck', { toTop: true });
      const r = enter(s, 0, T.duela.id, undefined, true);
      expect([r.winner, n(r, 0, 'hand'), n(r, 0, 'battle')]).toEqual([k === 7 ? 0 : null, 3, 1 + k - 3]);
    }
  });
  it('デスマトメル：下の3枚で生き残る', () => {
    for (const k of [3, 2]) {
      const s = setup();
      const x = put(s, 0, T.desuma.id, 'battle');
      s.cards[x].under = bodies(s, 0, 'deck', k).map((y) => (s.players[0].zones.deck.splice(s.players[0].zones.deck.indexOf(y), 1), y));
      const r = cast(s, T.ownKill.id);
      expect([zone(r, x)[0], r.cards[x].under.length]).toEqual([k === 3 ? 'battle' : 'graveyard', 0]);
    }
  });
  it('デスゲイト：闇なら破壊し、それより軽いクリーチャーを出す', () => {
    const s = newGame();
    new Ctx(s, reg).moveCard(put(s, 0, T.dark.id, 'hand'), 'deck', { toTop: true });
    const v = put(s, 1, T.dark5.id, 'battle');
    const h = put(s, 0, T.dark5.id, 'graveyard');
    const r = enter(s, 0, T.gate.id);
    expect([...zone(r, v, h), n(r, 0, 'battle')]).toEqual(['graveyard', 'graveyard', 2]);
  });
  it('ドラッケン・パラスキング：革命2', () => {
    const s = newGame();
    const f = put(s, 0, T.fire5.id, 'battle');
    put(s, 0, T.dora.id, 'battle');
    expect([power(s, reg, f), breakerCount(s, reg, f)]).toEqual([11000, 2]);
    bodies(s, 0, 'shield', 3);
    expect(power({ ...s }, reg, f)).toBe(5000);
    const g = setup(2);
    const p = put(g, 0, T.para.id, 'battle');
    const x = put(g, 0, T.giant.id, 'hand');
    expect([def(g, reg, p).civilizations.length, playable(g, x)]).toEqual([5, true]);
    bodies(g, 0, 'shield', 3);
    expect(playable({ ...g }, x)).toBe(false);
  });
  it('タコンチュ：相手のターンだけ、破壊のかわりに5枚引かせる', () => {
    for (const foe of [true, false]) {
      const s = setup();
      const x = put(s, foe ? 1 : 0, T.tako.id, 'battle');
      const r = cast(s, foe ? T.foeKill.id : T.ownKill.id);
      expect([zone(r, x)[0], n(r, 0, 'hand')]).toEqual(foe ? ['battle', 5] : ['graveyard', 0]);
      if (foe) expect([power(r, reg, x), def(r, reg, x).races.includes('マジック・コマンド')]).toEqual([6000, true]);
    }
  });
  it('ジュランデス：墓地13枚で起き、墓地が山札に戻る', () => {
    for (const k of [13, 12]) {
      const s = newGame();
      s.activePlayer = 1;
      const x = put(s, 0, T.jura.id, 'battle');
      s.cards[x].tapped = true;
      bodies(s, 0, 'graveyard', k);
      const r = endTurn(s);
      expect([r.cards[x].tapped, n(r, 0, 'graveyard')]).toEqual(k === 13 ? [false, 0] : [true, 12]);
    }
  });
  it('アメッチ・マリニャン・ニプラス：山札の上、はじめての攻撃だけ', () => {
    for (const [id, to] of [[T.fireDr.id, 'hand'], [T.body.id, 'deck']] as const) {
      const s = newGame();
      const a = put(s, 0, T.amecchi.id, 'battle');
      const x = put(s, 0, id, 'hand');
      new Ctx(s, reg).moveCard(x, 'deck', { toTop: true });
      bodies(s, 1, 'shield', 2);
      const r = attack(s, a);
      expect([zone(r, x)[0], top(r) === x]).toEqual([to, false]);
    }
    const s = newGame();
    put(s, 0, T.mari.id, 'battle');
    put(s, 0, T.nipu.id, 'battle');
    const [a, b] = bodies(s, 0, 'battle', 2);
    for (const id of [T.body.id, T.sp.id]) new Ctx(s, reg).moveCard(put(s, 0, id, 'hand'), 'deck', { toTop: true });
    bodies(s, 1, 'shield', 3);
    const r = attack(s, a);
    expect([n(r, 0, 'mana'), power(r, reg, a)]).toEqual([1, 5000]);
    const q = attack(r, b);
    expect([n(q, 0, 'hand'), power(q, reg, b)]).toEqual([0, 3000]);
  });
  it('パラスラプト：シールド2つ以下のプレイヤーがいればマナから1体召喚', () => {
    const s = setup();
    put(s, 0, T.rapt.id, 'battle');
    const [x, y] = bodies(s, 0, 'mana', 2);
    s.cards[x].tapped = s.cards[y].tapped = false;
    bodies(s, 0, 'shield', 3);
    bodies(s, 1, 'shield', 3);
    expect(playable(s, x)).toBe(false);
    const g = structuredClone(s);
    new Ctx(g, reg).moveCard(g.players[1].zones.shield[0], 'graveyard');
    expect(playable(g, x)).toBe(true);
    expect(playable(settle(act(g, { type: 'PLAY_CARD', player: 0, iid: x })), y)).toBe(false);
  });
  it('ベルナーレ：次の自分のターンのはじめまで攻撃できない', () => {
    const s = setup();
    const v = put(s, 1, T.body.id, 'battle');
    const r = endTurn(enter(s, 0, T.berna.id));
    expect(canAttackWith(r, reg, 1, v)).toBe(false);
  });
  it('ショータイム：相手が出したコスト以上を出せる', () => {
    const go = (id?: string) => {
      const s = setup();
      if (id) put(s, 1, id, 'hand');
      const x = put(s, 0, T.water.id, 'hand');
      return zone(cast(s, T.show.id, (p) => (p.candidates?.includes(x) ? [x] : undefined)), x)[0];
    };
    expect([go(), go(T.dark.id), go(T.dark5.id)]).toEqual(['battle', 'battle', 'hand']);
  });
  it('天才のビッグアンサー：ジ・アンサーが2体で全部戻す', () => {
    for (const k of [2, 1]) {
      const s = setup();
      some(s, 0, T.theAns.id, 'battle', k);
      bodies(s, 1, 'battle', 3);
      expect(n(cast(s, T.answer.id), 1, 'battle')).toBe(k === 2 ? 0 : 2);
    }
  });
  it('プロテジェレ：攻撃された・ブロックした光のクリーチャーの上に進化して戦う', () => {
    const s = newGame();
    const x = put(s, 1, T.lightC.id, 'battle');
    s.cards[x].tapped = true;
    const p = put(s, 1, T.proto.id, 'hand');
    const a = put(s, 0, T.body.id, 'battle');
    expect(zone(attack(s, a, x), p, a)).toEqual(['battle', 'graveyard']);
    const g = newGame();
    const b = put(g, 1, T.lightBlk.id, 'battle');
    const q = put(g, 1, T.proto.id, 'hand');
    const at = put(g, 0, T.body.id, 'battle');
    expect(zone(attack(g, at, undefined, (w) => (w.kind === 'block' ? [b] : undefined)), q, at)).toEqual(['battle', 'graveyard']);
  });
  it('ブラックミニ・フェニクル・トーパス：破壊される時', () => {
    const s = setup();
    put(s, 0, T.mini.id, 'battle');
    expect(n(cast(s, T.ownKill.id), 0, 'hand')).toBe(1);
    const g = setup();
    const f = put(g, 0, T.feni.id, 'battle');
    expect(zone(cast(g, T.ownKill.id), f)).toEqual(['shield']);
    const t = setup();
    const x = put(t, 0, T.topasu.id, 'battle');
    const y = put(t, 0, T.topasu.id, 'hand');
    expect(zone(cast(t, T.ownKill.id), x, y)).toEqual(['battle', 'battle']);
  });
  it('ライドン：下に重ねたら最初の攻撃の後に起きる', () => {
    for (const has of [true, false]) {
      const s = newGame();
      if (has) bodies(s, 0, 'battle', 1);
      bodies(s, 1, 'shield', 3);
      const r = enter(s, 0, T.raidon.id);
      const x = r.players[0].zones.battle[0];
      expect([n(r, 0, 'battle'), attack(r, x).cards[x].tapped]).toEqual([1, !has]);
    }
  });
  it('完全防御革命：攻撃以外の負けを手札から防ぐ', () => {
    for (const byAttack of [true, false]) {
      const s = newGame();
      const x = put(s, 1, T.complete.id, 'hand');
      const ctx = new Ctx(s, reg);
      ctx.gameOver(0, byAttack ? 'ダイレクトアタック' : '山札切れ');
      expect([ctx.s.winner, zone(ctx.s, x)[0]]).toEqual(byAttack ? [0, 'hand'] : [null, 'graveyard']);
    }
  });
  it('ジェイリー：シールド・セイバー', () => {
    for (const k of [1, 2]) {
      const s = newGame();
      const x = put(s, 1, T.jai.id, 'battle');
      bodies(s, 1, 'shield', k);
      expect(zone(attack(s, put(s, 0, T.body.id, 'battle')), x)).toEqual([k === 1 ? 'graveyard' : 'battle']);
    }
  });
  it('ダンダーツ：シールドは減らない', () => {
    const s = newGame();
    const a = put(s, 0, T.danda.id, 'battle');
    bodies(s, 1, 'shield', 2);
    let asked = 0;
    const r = attack(s, a, undefined, (p) => (/見|選/.test(p.prompt ?? '') && p.player === 0 ? (asked++, undefined) : undefined));
    expect([asked > 0, n(r, 1, 'shield')]).toEqual([true, 1]);
  });
  it('バトラッチ：自分のドラゴンと相手をバトルさせる', () => {
    const s = newGame();
    const d = put(s, 0, T.fireDr.id, 'battle');
    const o = put(s, 0, T.big.id, 'battle');
    const v = put(s, 1, T.body.id, 'battle');
    expect(zone(enter(s, 0, T.batora.id), d, o, v)).toEqual(['graveyard', 'battle', 'battle']);
  });
  it('ヤドック：マナより重いクリーチャーはマナへ', () => {
    for (const k of [4, 3]) {
      const s = newGame();
      put(s, 1, T.yado.id, 'battle');
      mana(s, k);
      expect(n(enter(s, 0, T.water.id), 0, 'battle')).toBe(k === 4 ? 1 : 0);
    }
  });
  it('ギュウジン丸：6体以上戻したら勝つ', () => {
    for (const k of [6, 5]) {
      const s = newGame();
      bodies(s, 1, 'battle', k);
      const r = enter(s, 0, T.gyu.id, undefined, true);
      expect([r.winner, n(r, 1, 'battle')]).toEqual([k === 6 ? 0 : null, 0]);
    }
  });
  it('クリーチャーがシールド以上の時だけの能力', () => {
    for (const k of [1, 2]) {
      const s = setup();
      const x = put(s, 0, T.cond.id, 'battle');
      const g = put(s, 0, T.grave.id, 'graveyard');
      bodies(s, 0, 'shield', k);
      expect([!!keywords(s, reg, x).speedAttacker, playable(s, g)]).toEqual([k === 1, k === 1]);
    }
  });
});

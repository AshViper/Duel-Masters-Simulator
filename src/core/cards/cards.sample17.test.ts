import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文17（GR関連）：墓地のオーラをこのクリーチャーに付ける（リンネ）・相手のクリーチャーを超次元ゾーンに置く（NIGHTMAREの逆転撃）・
// ターンのはじめにマナを支払って手札から捨てて使う（幽忍 ハンゾウ）・付いているオーラ1つにつき相手がエレメントか手札を墓地に置く（ド・ラグオンザーク）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const mk = (id: string, name: string, abilities: string[], o: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities }] } as never);

const C = {
  linne: mk('s17-1', 'リンネ 丙-三式', ['マナドライブ３（闇）：このクリーチャーが出た時、自分のマナゾーンのカードが３枚以上で闇文明があれば、コスト４以下のオーラを１つ、自分の墓地からこのクリーチャーに付ける。\n\n（ゲーム開始時、GRクリーチャーは山札には含めず、自分の超GRに置き、バトルゾーン以外のゾーンに行った場合、超GRの下に戻す）'], { type: 'GRクリーチャー', power: '3000', cost: '3' }),
  nightmare: mk('s17-2', 'NIGHTMAREの逆転撃', [
    '逆転撃 {wdfn04}：クリーチャーが自分を攻撃する時、その攻撃中に「逆転撃」を使っていなければ、この呪文を自分の手札からコストを支払わずに唱えてもよい。そうしたら、次の自分のターンのはじめに{wdfn04}を支払う。支払えなければ、自分はゲームに負ける。',
    '相手のクリーチャーを１体選び、持ち主の超次元ゾーンに置く。',
    'GR召喚を３回する。このターン、それらのGRクリーチャーに「スピードアタッカー」と「スレイヤー」と「ブロッカー」を与える。',
  ], { type: '呪文', power: '', race: '', civ: '水/闇/火/自然', cost: '6' }),
  zark: mk('s17-3', '大偽我罪 ド・ラグオンザーク', [
    '無月の大罪４（このオーラの実行コストを４少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを１体破壊する）',
    'これを付けたクリーチャーに「パワード・ブレイカー」を与える。',
    'これを付けたクリーチャーの攻撃の終わりに、そのクリーチャーに付いているオーラ１つにつき、相手は、自身のエレメント１つか自身の手札を１枚選び、墓地に置く。',
  ], { type: 'ギガ・オレガ・オーラ', power: '6000', cost: '8' }),
  hanzo: mk('s17-4', '幽忍 ハンゾウ', [
    '自分のターンのはじめに、[dd02]支払って、手札にあるこのカードを捨ててもよい。そうしたら、相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－4000する。（パワー０以下のクリーチャーは破壊される）',
    'これをクリーチャーに付けた時、自分の山札の上から３枚を墓地に置いてもよい。',
  ], { type: 'オレガ・オーラ', power: '0', cost: '3' }),
  grSpell: mk('s17-5', 'じーあーる', ['GR召喚する。'], { type: '呪文', power: '', race: '' }),
  gr: mk('s17-6', 'GRくん', [], { type: 'GRクリーチャー', power: '2000', cost: '2' }),
  aura: mk('s17-7', 'おーら', ['これを付けたクリーチャーのパワーを+2000する。'], { type: 'オレガ・オーラ', power: '', cost: '4' }),
  dark: mk('s17-8', 'やみ', []),
  water: mk('s17-9', 'みず', [], { civ: '水' }),
  fire: mk('s17-10', 'ひ', [], { civ: '火' }),
  nature: mk('s17-11', 'しぜん', [], { civ: '自然' }),
  small: mk('s17-12', 'ちいさい', [], { power: '3000' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
function settle(s: GameState, accept = true): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};

describe('例文17', () => {
  it('逆転撃：角かっこ表記 [dd03] でも読める', () => {
    const c = mk('s17-x', '深淵の逆転撃', ['逆転撃 [dd03]：クリーチャーが自分を攻撃する時、その攻撃中に「逆転撃」を使っていなければ、この呪文を自分の手札からコストを支払わずに唱えてもよい。そうしたら、次の自分のターンのはじめに[dd03]を支払う。支払えなければ、自分はゲームに負ける。'], { type: '呪文', power: '', cost: '3' });
    expect(c.handTriggers?.[0]).toMatchObject({ when: 'attackedPlayer', onceKey: '逆転撃', debt: 3 });
  });
  it('すべて全自動で読める', () => {
    for (const c of [C.linne, C.nightmare, C.zark, C.hanzo]) expect(c.support, c.name).toBe('full');
  });

  it('リンネ：マナドライブを満たせば、墓地のコスト4以下のオーラをこのクリーチャーに付ける', () => {
    let s = newGame();
    put(s, 0, C.linne.id, 'grZone');
    const a = put(s, 0, C.aura.id, 'graveyard');
    for (let i = 0; i < 3; i++) put(s, 0, C.dark.id, 'mana');
    const sp = put(s, 0, C.grSpell.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    const linne = s.players[0].zones.battle.find((x) => s.cards[x].cardId === C.linne.id)!;
    expect(s.cards[a].zone).toBe('battle');
    expect(s.cards[a].equippedTo).toBe(linne);
    expect(power(s, reg, linne)).toBe(5000);
  });

  it('リンネ：マナが3枚未満なら付けない', () => {
    let s = newGame();
    put(s, 0, C.linne.id, 'grZone');
    const a = put(s, 0, C.aura.id, 'graveyard');
    put(s, 0, C.dark.id, 'mana');
    const sp = put(s, 0, C.grSpell.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect(s.cards[a].zone).toBe('graveyard');
  });

  it('NIGHTMAREの逆転撃：相手のクリーチャーを超次元ゾーンに置き、GR召喚3回、それらに能力を与える', () => {
    let s = newGame();
    for (const c of [C.water.id, C.dark.id, C.fire.id, C.nature.id, C.dark.id, C.dark.id]) put(s, 0, c, 'mana');
    const grs = [0, 1, 2].map(() => put(s, 0, C.gr.id, 'grZone'));
    const foe = put(s, 1, C.small.id, 'battle');
    const sp = put(s, 0, C.nightmare.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect(s.cards[foe].zone).toBe('hyperspatial');
    for (const g of grs) {
      expect(s.cards[g].zone).toBe('battle');
      const kw = keywords(s, reg, g);
      expect([kw.speedAttacker, kw.slayer, kw.blocker]).toEqual([true, true, true]);
    }
  });

  it('幽忍 ハンゾウ：自分のターンのはじめに2マナ支払って捨てると、相手のクリーチャーのパワーを-4000', () => {
    let s = newGame();
    const h = put(s, 1, C.hanzo.id, 'hand');
    for (let i = 0; i < 2; i++) s.cards[put(s, 1, C.dark.id, 'mana')].tapped = true;
    const foe = put(s, 0, C.small.id, 'battle');
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.activePlayer).toBe(1);
    expect(s.cards[h].zone).toBe('graveyard');
    expect(s.cards[foe].zone).toBe('graveyard');
    expect(s.players[1].zones.mana.every((m) => s.cards[m].tapped)).toBe(true);
  });

  it('幽忍 ハンゾウ：マナが足りなければ使えない', () => {
    let s = newGame();
    const h = put(s, 1, C.hanzo.id, 'hand');
    put(s, 1, C.dark.id, 'mana');
    put(s, 0, C.small.id, 'battle');
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[h].zone).toBe('hand');
  });

  it('ド・ラグオンザーク：攻撃の終わりに、付いているオーラ1つにつき相手がエレメントか手札を1つ墓地に置く', () => {
    let s = newGame();
    const host = put(s, 0, C.small.id, 'battle');
    for (const id of [C.zark.id, C.hanzo.id]) s.cards[put(s, 0, id, 'battle')].equippedTo = host;
    expect(keywords(s, reg, host).poweredBreaker).toBeTruthy();
    put(s, 1, C.small.id, 'hand');
    put(s, 1, C.small.id, 'hand');
    const grave = s.players[1].zones.graveyard.length;
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: host, target: { kind: 'player' } }));
    expect(s.players[1].zones.graveyard.length).toBe(grave + 2);
  });
});

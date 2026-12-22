import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { buildRegistry } from './registry';
import { ABILITY_EXAMPLES, buildCustomCard, customManualLines, type CustomDraft } from './customCard';

const draft: CustomDraft = { name: 'テスト', cost: 3, civilizations: ['fire'], type: 'creature', races: 'A／B', power: 3000, text: '' };

describe('オリジナルカード', () => {
  it('例の能力はすべて自動処理になる', () => {
    for (const [type, lines] of Object.entries(ABILITY_EXAMPLES)) {
      for (const text of lines) {
        const card = buildCustomCard({ ...draft, type: type as CustomDraft['type'], text }, 'custom:x');
        expect(customManualLines(card), `${type}: ${text}`).toEqual([]);
        expect(card.support, `${type}: ${text}`).toBe('full');
      }
    }
  });

  it('アビスラッシュは説明文つき（かっこ書き）でも自動処理になる', () => {
    const text = 'アビスラッシュ（このクリーチャーを自分の墓地から召喚してもよい。そうしたら、このターン、このクリーチャーはプレイヤーを攻撃でき、ターンの終わりに山札の下に置かれる）';
    const card = buildCustomCard({ ...draft, text }, 'custom:x');
    expect(customManualLines(card)).toEqual([]);
    expect(card.altPlays?.map((a) => a.name)).toEqual(['アビスラッシュ']);
  });

  it('入力をカード定義にする（文明なしは無色、呪文はパワーなし）', () => {
    expect(buildCustomCard(draft, 'custom:x').races).toEqual(['A', 'B']);
    const spell = buildCustomCard({ ...draft, civilizations: [], type: 'spell' }, 'custom:y');
    expect(spell.civilizations).toEqual(['zero']);
    expect(spell.power).toBeUndefined();
  });

  it('ツインパクトは呪文の面も読む（名前がカード名と同じでも面が消えない）', () => {
    const card = buildCustomCard({ ...draft, twin: { name: 'テスト', cost: 2, civilizations: ['water'], text: 'カードを2枚引く。' } }, 'custom:x');
    expect(card.twin?.name).toBe('テスト\u200b');
    expect(card.twin?.abilities).toHaveLength(1);
    expect(card.support).toBe('full');
  });

  it('読めない文は手動処理の行になる', () => {
    const card = buildCustomCard({ ...draft, text: '相手と指相撲をする。' }, 'custom:x');
    expect(customManualLines(card)).toHaveLength(1);
    expect(card.support).not.toBe('full');
  });
});

describe('呪文と呪文のツインパクト', () => {
  const card = buildCustomCard({ ...draft, type: 'spell', text: 'カードを1枚引く。', twin: { name: '下の呪文', cost: 2, civilizations: ['fire'], text: 'カードを2枚引く。' } }, 'custom:ss');
  const reg = buildRegistry([...SAMPLE_CARDS, card]);
  const start = () => {
    const deck = Array.from({ length: 40 }, () => 'S01-043');
    const s = createGame({ players: [{ name: 'a', deck }, { name: 'b', deck }], seed: 1, firstPlayer: 0 }, reg);
    const iid = `t${s.nextIid++}`;
    s.cards[iid] = { iid, cardId: card.id, owner: 0, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[0].zones.deck.unshift(iid);
    new Ctx(s, reg).moveCard(iid, 'hand');
    return { s, iid };
  };

  it('効果で唱える時は面を選び、選んだ面が唱えられる', () => {
    for (const [pick, drawn] of [[0, 1], [1, 2]]) {
      const { s, iid } = start();
      s.queue.push({ kind: 'effect', controller: 0, source: iid, effect: { type: 'playRevealed', iid, as: 'spell', confirmed: true } });
      const before = s.players[0].zones.deck.length;
      (new Ctx(s, reg) as unknown as { run(): void }).run();
      expect(s.pending?.kind).toBe('chooseMode');
      const r = applyAction(s, { type: 'RESPOND', player: 0, selected: [String(pick)] }, reg);
      expect(r.error).toBeUndefined();
      expect(before - r.state.players[0].zones.deck.length).toBe(drawn);
    }
  });
});

it('ツインパクトは呪文の面の絵も持てる', () => {
  const card = buildCustomCard({ name: 'a', cost: 3, civilizations: [], type: 'creature', races: '', power: 1000, text: '', twin: { name: 'b', cost: 2, civilizations: [], text: '', imageUrl: 'data:x' } }, 'custom-twin-art');
  expect(card.twin?.imageUrl).toBe('data:x');
});

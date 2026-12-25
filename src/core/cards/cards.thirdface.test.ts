import { describe, expect, it } from 'vitest';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import { def, facesOf } from '../engine/queries';
import { createGame } from '../engine/setup';
import { parseAbilityText } from './textParser';

const face = (name: string, type: string, abilities: string[], power = '') => ({ name, type, civilization: '自然', cost: '4', power, race: '', abilities, packName: '', imageUrl: '', rarity: '', mana: '', illustrator: '', flavor: '' });

describe('3面のドラグハート', () => {
  it('2面目・3面目の定義を順に使う', () => {
    const card = convertOfficialCard({
      id: 't-3',
      detailUrl: '',
      faces: [face('うえぽん', 'ドラグハート・ウエポン', []), face('ふぉーと', 'ドラグハート・フォートレス', []), face('くりーちゃ', 'ドラグハート・クリーチャー', ['T・ブレイカー'], '15000')],
    } as never);
    const reg = buildRegistry([card]);
    const s = createGame({ players: [{ name: 'A', deck: [card.id] }, { name: 'B', deck: [card.id] }], seed: 1, firstPlayer: 0 }, reg);
    const inst = Object.values(s.cards)[0];
    inst.zone = 'battle';
    expect(def(s, reg, inst.iid).name).toBe('うえぽん');
    inst.flipped = true;
    expect(def(s, reg, inst.iid).name).toBe('ふぉーと');
    inst.third = true;
    expect([def(s, reg, inst.iid).name, def(s, reg, inst.iid).power, def(s, reg, inst.iid).type]).toEqual(['くりーちゃ', 15000, 'creature']);
    expect(facesOf(card).map((f) => f.name)).toEqual(['うえぽん', 'ふぉーと', 'くりーちゃ']);
    expect(def(s, reg, inst.iid).imageRef?.endsWith(':c') ?? !card.imageRef).toBe(true);
  });
  it('2・3面目の龍解などの文が手動にならない', () => {
    for (const line of [
      '龍解：自分のターンのはじめに、自分のクリーチャーのコストの合計が30以上なら、このドラグハートをクリーチャー側に裏返してもよい。',
      '龍解：自分のターン中、ドラゴンをバトルゾーンに出した時、それがそのターンに出た最初のドラゴンでなければ、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。',
      'クリーチャーが自分の手札から召喚によって出た時、またはこのクリーチャーが攻撃する時、自然のクリーチャーを１体、自分のマナゾーンから出してもよい。',
      '自分の光のクリーチャーがバトルゾーンを離れる時、かわりに自分のシールドを１つ、手札に加えてもよい。ただし、その「S・トリガー」は使えない。',
    ]) expect(parseAbilityText(line, 'creature').manualLines).toEqual([]);
  });
});

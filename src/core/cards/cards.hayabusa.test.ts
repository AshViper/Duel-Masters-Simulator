import { describe, expect, it } from 'vitest';
import { convertOfficialCard } from './officialConvert';

const face = (type: string, cost: string, civilization: string, abilities: string[]) => ({ name: 'ハヤブサノ裁徒Z /ヒーリン・マスカラス', type, cost, civilization, abilities, power: '', race: '', packName: '', imageUrl: '', rarity: '', mana: '', illustrator: '', flavor: '' });

describe('呪文面が公式データに無いツインパクト', () => {
  it('ヒーリン・マスカラスの文を補う', () => {
    const card = convertOfficialCard({ id: 't-hayabusa', detailUrl: '', faces: [face('クリーチャー', '3', '光', ['ブロッカー']), face('呪文', '', '', [])] } as never);
    expect([card.support, card.twin?.cost, card.twin?.missing]).toEqual(['full', 5, undefined]);
  });
});

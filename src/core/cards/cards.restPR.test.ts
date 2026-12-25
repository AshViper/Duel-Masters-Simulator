import { describe, expect, it } from 'vitest';
import { REST_PR } from './officialRestPR';
import { parseAbilityText } from './textParser';

const manual = (text: string) =>
  (['creature', 'spell'] as const).every((kind) => {
    const p = parseAbilityText(text, kind);
    return p.manualLines.length > 0 || JSON.stringify(p).includes('"type":"manual"');
  });

describe('プロモの手動だった文', () => {
  it('定義した文は手動にならない', () => {
    const bad = Object.keys(REST_PR).filter((k) => !k.startsWith('{TH}') && manual(k.replace(/▶/g, '\n▶')));
    expect(bad).toEqual([]);
  });

  it('アイコンの付いた能力が同じ行に続く時は、分けてそれぞれに条件を付ける', () => {
    const p = parseAbilityText('ウェーブストライカー（バトルゾーンに「ウェーブストライカー」を持つクリーチャーが他に２体以上あれば、このクリーチャーは次のw 能力を得る） w このクリーチャーをバトルゾーンに出した時、相手は自分自身のクリーチャーを１体破壊する。 w このクリーチャーはブロックされず、「W・ブレイカー」を得る。', 'creature');
    expect(p.manualLines).toEqual([]);
    expect(p.abilities[0].condition?.type).toBe('compare');
    expect(p.statics[0].condition?.type).toBe('compare');
  });

  it('シールド・フォースの「i」の誤記は「l」の能力として読む', () => {
    const p = parseAbilityText('シールド・フォース（このクリーチャーをバトルゾーンに出す時、自分のシールドを１枚選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次の i 能力を得る）  l このクリーチャーは「ブロッカー」を得る。  l このクリーチャーがバトルゾーンを離れる時、バトルゾーンから離れるかわりにとどまる。', 'creature');
    expect(p.manualLines).toEqual([]);
    expect(JSON.stringify(p)).toContain('shieldForce');
  });
});

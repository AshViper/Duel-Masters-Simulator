// ドギラゴン・ガチャ（DMD-34）／ドキンダム・ガチャ（DMD-35）の6つの目。出る確率は均等とする（中身は dmwiki で確認）
import type { CardFilter, EffectDef, TargetSpec } from '../cards/types';

const creature: CardFilter = { cardType: 'creature' };
const evoless: CardFilter = { cardType: 'creature', nonEvolution: true };
const own = (zone: TargetSpec['zone'], filter?: CardFilter): TargetSpec => ({ owner: 'self', zone, count: 1, ...(filter ? { filter } : {}) });
const foe = (filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: 1, filter });
const draw: [string, EffectDef[]] = ['補充', [{ type: 'draw', count: 1 }]];

export const GACHA: Record<'dogiragon' | 'dokindam', [string, EffectDef[]][]> = {
  dogiragon: [
    ['加速', [{ type: 'deckTopTo', count: 1, to: 'mana' }]],
    draw,
    ['打撃', [{ type: 'choose', target: own('battle', creature) }, { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { extraBreak: 1 } }]],
    ['破壊', [{ type: 'destroy', target: foe({ cardType: 'creature', maxCost: 7 }) }]],
    ['格闘', [{ type: 'choose', target: own('battle', creature) }, { type: 'fight', fighter: 'chosen', target: foe() }]],
    ['出撃', [{ type: 'move', target: own('mana', evoless), to: 'battle' }]],
  ],
  dokindam: [
    ['墓地', [{ type: 'deckTopTo', count: 3, to: 'graveyard' }]],
    draw,
    ['回収', [{ type: 'move', target: own('graveyard', creature), to: 'hand' }]],
    ['忘却', [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }]],
    ['衰弱', [{ type: 'powerMod', target: foe(), amount: -9000 }]],
    ['復活', [{ type: 'move', target: own('graveyard', evoless), to: 'battle' }]],
  ],
};

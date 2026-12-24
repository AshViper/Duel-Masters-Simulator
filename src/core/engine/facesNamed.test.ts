import { expect, it } from 'vitest';
import type { CardDefinition } from '../cards/types';
import { facesNamed } from './queries';

const psychic = (id: string) =>
  ({ id, name: '表', type: 'creature', imageRef: `img:${id}`, psychic: { back: { name: '裏', power: 1000 } } }) as unknown as CardDefinition;

it('両面カードは、表も裏も全部の版の絵が見つかる', () => {
  const cards = [psychic('a'), psychic('b')];
  expect(facesNamed('表', cards).map((c) => c.imageRef)).toEqual(['img:a', 'img:b']);
  expect(facesNamed('裏', cards).map((c) => c.imageRef)).toEqual(['img:a:b', 'img:b:b']);
});

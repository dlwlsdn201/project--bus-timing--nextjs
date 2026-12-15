import { expect, it } from 'vitest';
import { decideBoarding } from './decision';

it.each([
  [360, 6, 3, '여유'],
  [180, 6, 3, '임박'],
  [179, 6, 3, '어려움'],
  [360, 6, 6, '여유'],
  [null, 6, 3, '판단 불가'],
  [300, 3, 6, '판단 불가'],
  [300, 6, 0, '판단 불가'],
] as const)('arrival %s, walk %s, fast %s', (seconds, walk, fast, expected) => {
  expect(decideBoarding(seconds, walk, fast)).toBe(expected);
});

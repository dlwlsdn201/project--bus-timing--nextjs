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

it.each([
  [420, '여유'], [419, '임박'], [240, '임박'], [239, '어려움'],
] as const)('applies one minute of buffer to both thresholds at %s seconds', (seconds, expected) => {
  expect(decideBoarding(seconds, 6, 3, 1)).toBe(expected);
});

it('rejects an invalid buffer and preserves unknown arrival times', () => {
  expect(decideBoarding(360, 6, 3, -1)).toBe('판단 불가');
  expect(decideBoarding(null, 6, 3, 1)).toBe('판단 불가');
});

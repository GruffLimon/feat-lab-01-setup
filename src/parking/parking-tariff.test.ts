import { describe, expect, it } from 'vitest';
import { calculateParkingFee } from './parking-tariff.js';

describe('calculateParkingFee (TDD)', () => {
  it.each([0, -15, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid duration %s with RangeError',
    (minutes) => {
      expect(() => calculateParkingFee(minutes)).toThrow(RangeError);
    },
  );

  it.each([
    [1, 0],
    [15, 0],
  ])('grants grace period for %i minutes -> %i UAH', (minutes, expected) => {
    expect(calculateParkingFee(minutes)).toBe(expected);
  });
});
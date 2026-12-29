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

  it.each([
    [16, 30],
    [60, 30],
    [61, 60],
    [120, 60],
    [121, 110],
    [180, 110],
  ])('calculates tiered hourly fee for %i minutes -> %i UAH', (minutes, expected) => {
    expect(calculateParkingFee(minutes)).toBe(expected);
  });

  it('caps daily fee at 350 UAH', () => {
    expect(calculateParkingFee(1440)).toBe(350);
  });
});

import { describe, expect, it } from 'vitest';
import { calcDiscountRate, type CustomerTier } from './discount.js';

describe('calcDiscountRate (oracle & boundary matrix)', () => {
  it.each<[CustomerTier, number, number, number]>([
    ['basic', 1999, 0, 0],
    ['basic', 2000, 0, 0.05],
    ['basic', 2001, 0, 0.05],
    ['silver', 1000, 0, 0.05],
    ['gold', 1000, 0, 0.1],
    ['basic', 1000, 0.1, 0.1],
    ['gold', 1999, 0.14, 0.24],
    ['gold', 2000, 0.1, 0.25],
    ['gold', 2500, 0.3, 0.25],
  ])('tier=%s, subtotal=%s, promo=%s -> %s', (tier, subtotal, promo, expected) => {
    expect(calcDiscountRate(tier, subtotal, promo)).toBeCloseTo(expected, 5);
  });

  it('rejects negative promo with INVALID_PROMO', () => {
    expect(() => calcDiscountRate('basic', 1000, -0.05)).toThrow('INVALID_PROMO');
    expect(() => calcDiscountRate('basic', 1000, Number.NaN)).toThrow('INVALID_PROMO');
  });

  it('rejects negative or non-finite subtotal with INVALID_SUBTOTAL', () => {
    expect(() => calcDiscountRate('basic', -1, 0)).toThrow('INVALID_SUBTOTAL');
    expect(() => calcDiscountRate('basic', Number.POSITIVE_INFINITY, 0)).toThrow(
      'INVALID_SUBTOTAL',
    );
  });
});

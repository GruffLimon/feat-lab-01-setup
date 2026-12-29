import { describe, expect, it } from 'vitest';
import { calculateDeliveryQuote } from './delivery-quote.js';

describe('calculateDeliveryQuote (TDD)', () => {
  it('charges base city fee for standard order', () => {
    expect(calculateDeliveryQuote({ subtotal: 500, weightKg: 2, zone: 'city' })).toBe(60);
  });

  it('waives base fee in city when subtotal reaches threshold', () => {
    expect(calculateDeliveryQuote({ subtotal: 1200, weightKg: 3, zone: 'city' })).toBe(0);
  });
});
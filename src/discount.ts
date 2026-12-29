export type CustomerTier = 'basic' | 'silver' | 'gold';

const TIER_BASE_DISCOUNT: Record<CustomerTier, number> = {
  basic: 0,
  silver: 0.05,
  gold: 0.1,
};

const BULK_SUBTOTAL_THRESHOLD = 2000;
const BULK_BONUS_DISCOUNT = 0.05;
const MAX_DISCOUNT_RATE = 0.25;

export function calcDiscountRate(tier: CustomerTier, subtotal: number, promo: number): number {
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new Error('INVALID_SUBTOTAL');
  }
  if (!Number.isFinite(promo) || promo < 0) {
    throw new Error('INVALID_PROMO');
  }

  let rate = TIER_BASE_DISCOUNT[tier];
  if (subtotal >= BULK_SUBTOTAL_THRESHOLD) {
    rate += BULK_BONUS_DISCOUNT;
  }

  return Math.min(MAX_DISCOUNT_RATE, Math.round((rate + promo) * 1000) / 1000);
}

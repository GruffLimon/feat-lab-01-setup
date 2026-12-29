export type DeliveryZone = 'city' | 'suburb' | 'region';

export interface DeliveryInput {
  readonly subtotal: number;
  readonly weightKg: number;
  readonly zone: DeliveryZone;
}

const ZONE_BASE_FEE: Record<DeliveryZone, number> = {
  city: 60,
  suburb: 110,
  region: 180,
};

const FREE_DELIVERY_THRESHOLD = 1200;
const FREE_WEIGHT_LIMIT_KG = 5;
const EXTRA_KG_FEE = 15;

function assertValidDeliveryInput(input: DeliveryInput): void {
  if (!Number.isFinite(input.subtotal) || input.subtotal < 0) {
    throw new RangeError('Subtotal must be a non-negative finite number');
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    throw new RangeError('Weight must be a positive finite number');
  }
}

export function calculateDeliveryQuote(input: DeliveryInput): number {
  assertValidDeliveryInput(input);

  const baseFee = ZONE_BASE_FEE[input.zone];
  const qualifiesForFreeShipping =
    input.zone === 'city' && input.subtotal >= FREE_DELIVERY_THRESHOLD;

  const discountedBase = qualifiesForFreeShipping ? 0 : baseFee;
  const extraKg = Math.max(0, Math.ceil(input.weightKg - FREE_WEIGHT_LIMIT_KG));

  return discountedBase + extraKg * EXTRA_KG_FEE;
}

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

export function calculateDeliveryQuote(input: DeliveryInput): number {
  const baseFee = ZONE_BASE_FEE[input.zone];
  const qualifiesForFreeShipping =
    input.zone === 'city' && input.subtotal >= FREE_DELIVERY_THRESHOLD;

  return qualifiesForFreeShipping ? 0 : baseFee;
}

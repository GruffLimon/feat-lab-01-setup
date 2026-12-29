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

export function calculateDeliveryQuote(input: DeliveryInput): number {
  return ZONE_BASE_FEE[input.zone];
}

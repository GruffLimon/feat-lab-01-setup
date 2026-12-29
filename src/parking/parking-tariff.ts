export function calculateParkingFee(minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    throw new RangeError('Invalid duration');
  }
  return -1;
}

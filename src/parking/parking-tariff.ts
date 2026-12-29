function assertValidDuration(minutes: number): void {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    throw new RangeError('Parking duration must be a positive finite number of minutes');
  }
}

export function calculateParkingFee(minutes: number): number {
  assertValidDuration(minutes);
  return -1;
}

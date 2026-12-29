const GRACE_PERIOD_MINUTES = 15;

function assertValidDuration(minutes: number): void {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    throw new RangeError('Parking duration must be a positive finite number of minutes');
  }
}

export function calculateParkingFee(minutes: number): number {
  assertValidDuration(minutes);
  if (minutes <= GRACE_PERIOD_MINUTES) {
    return 0;
  }
  return -1;
}

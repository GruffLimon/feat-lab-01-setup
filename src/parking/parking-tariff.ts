const GRACE_PERIOD_MINUTES = 15;
const DAILY_CAP_UAH = 350;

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

  const baseMinutes = Math.min(minutes, 120);
  const baseHours = Math.ceil(baseMinutes / 60);
  let fee = baseHours * 30;

  if (minutes > 120) {
    const overtimeMinutes = minutes - 120;
    const overtimeHours = Math.ceil(overtimeMinutes / 60);
    fee += overtimeHours * 50;
  }

  return Math.min(fee, DAILY_CAP_UAH);
}

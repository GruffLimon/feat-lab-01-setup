export interface TariffPolicy {
  readonly graceMinutes: number;
  readonly baseWindowMinutes: number;
  readonly baseHourlyRate: number;
  readonly overtimeHourlyRate: number;
  readonly dailyCap: number;
}

export const DEFAULT_PARKING_POLICY: TariffPolicy = {
  graceMinutes: 15,
  baseWindowMinutes: 120,
  baseHourlyRate: 30,
  overtimeHourlyRate: 50,
  dailyCap: 350,
};

function assertValidDuration(minutes: number): void {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    throw new RangeError('Parking duration must be a positive finite number of minutes');
  }
}

function calculateUncappedFee(minutes: number, policy: TariffPolicy): number {
  if (minutes <= policy.graceMinutes) {
    return 0;
  }

  const baseMinutes = Math.min(minutes, policy.baseWindowMinutes);
  const baseHours = Math.ceil(baseMinutes / 60);
  let fee = baseHours * policy.baseHourlyRate;

  if (minutes > policy.baseWindowMinutes) {
    const overtimeMinutes = minutes - policy.baseWindowMinutes;
    const overtimeHours = Math.ceil(overtimeMinutes / 60);
    fee += overtimeHours * policy.overtimeHourlyRate;
  }

  return fee;
}

export function calculateParkingFee(
  minutes: number,
  policy: TariffPolicy = DEFAULT_PARKING_POLICY,
): number {
  assertValidDuration(minutes);
  return Math.min(calculateUncappedFee(minutes, policy), policy.dailyCap);
}

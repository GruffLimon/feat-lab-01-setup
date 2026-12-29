export interface RateProvider {
  getRate(base: string, quote: string): Promise<number>;
}

export class HttpRateProvider implements RateProvider {
  constructor(private readonly baseUrl: string) {}

  async getRate(base: string, quote: string): Promise<number> {
    const url = new URL(`${this.baseUrl}/rate`);
    url.searchParams.set('base', base);
    url.searchParams.set('quote', quote);

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`RATE_HTTP_ERROR_${response.status}`);
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof (payload as { rate?: unknown }).rate !== 'number' ||
      !Number.isFinite((payload as { rate: number }).rate)
    ) {
      throw new Error('INVALID_RATE_RESPONSE');
    }

    return (payload as { rate: number }).rate;
  }
}

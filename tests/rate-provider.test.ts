import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { HttpRateProvider } from '../src/rate-provider.js';
import { server, RATE_URL } from './msw/server.js';

describe('HttpRateProvider (MSW)', () => {
  const provider = new HttpRateProvider('https://api.example.com');

  it('повертає курс при успішній відповіді та передає query-параметри', async () => {
    let capturedBase: string | null = null;
    let capturedQuote: string | null = null;

    server.use(
      http.get(RATE_URL, ({ request }) => {
        const url = new URL(request.url);
        capturedBase = url.searchParams.get('base');
        capturedQuote = url.searchParams.get('quote');
        return HttpResponse.json({ rate: 41.25 });
      }),
    );

    const rate = await provider.getRate('USD', 'UAH');

    expect(rate).toBe(41.25);
    expect(capturedBase).toBe('USD');
    expect(capturedQuote).toBe('UAH');
  });

  it('викидає помилку при статусі 503', async () => {
    server.use(http.get(RATE_URL, () => new HttpResponse(null, { status: 503 })));

    await expect(provider.getRate('USD', 'UAH')).rejects.toThrow('RATE_HTTP_ERROR_503');
  });

  it('відхиляє некоректний формат відповіді (rate: "41.25")', async () => {
    server.use(http.get(RATE_URL, () => HttpResponse.json({ rate: '41.25' })));

    await expect(provider.getRate('USD', 'UAH')).rejects.toThrow('INVALID_RATE_RESPONSE');
  });

  it('обробляє мережеву помилку HttpResponse.error()', async () => {
    server.use(http.get(RATE_URL, () => HttpResponse.error()));

    await expect(provider.getRate('USD', 'UAH')).rejects.toThrow();
  });
});

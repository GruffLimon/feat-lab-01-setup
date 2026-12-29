import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { OrderService, type OrderNotifier } from '../src/order-service.js';
import type { RateProvider } from '../src/rate-provider.js';
import { withRetry } from '../src/retry.js';
import { InMemoryOrderRepository } from './fakes/in-memory-repository.js';

describe('OrderService', () => {
  let repo: InMemoryOrderRepository;
  let rateProvider: RateProvider;
  let notifier: OrderNotifier;
  let service: OrderService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-10T10:00:00.000Z'));

    repo = new InMemoryOrderRepository();
    rateProvider = { getRate: vi.fn().mockResolvedValue(41.25) };
    notifier = { send: vi.fn().mockResolvedValue(undefined) };
    service = new OrderService(rateProvider, repo, notifier);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('конвертує суму, зберігає стан у репозиторії з фіксованим часом і надсилає сповіщення', async () => {
    const order = await service.placeOrder({
      id: 'ORD-1',
      email: 'client@example.com',
      amountUsd: 100,
    });

    const persisted = await repo.findById('ORD-1');
    expect(order.amountUah).toBe(4125);
    expect(persisted).toEqual({
      id: 'ORD-1',
      email: 'client@example.com',
      amountUsd: 100,
      amountUah: 4125,
      status: 'confirmed',
      createdAt: '2026-04-10T10:00:00.000Z',
    });
    expect(notifier.send).toHaveBeenCalledTimes(1);
    expect(notifier.send).toHaveBeenCalledWith(
      'client@example.com',
      expect.stringContaining('4125'),
    );
  });

  it('відхиляє замовлення при amountUsd <= 0 без збереження та сповіщення', async () => {
    await expect(
      service.placeOrder({ id: 'ORD-2', email: 'client@example.com', amountUsd: 0 }),
    ).rejects.toThrow('INVALID_AMOUNT');

    expect(repo.count()).toBe(0);
    expect(notifier.send).not.toHaveBeenCalled();
  });

  it('викидає RATE_UNAVAILABLE при збої провайдера курсу без запису й листа', async () => {
    const failingProvider: RateProvider = {
      getRate: vi.fn().mockRejectedValue(new Error('Network down')),
    };
    const isolatedService = new OrderService(failingProvider, repo, notifier);

    await expect(
      isolatedService.placeOrder({ id: 'ORD-3', email: 'client@example.com', amountUsd: 50 }),
    ).rejects.toThrow('RATE_UNAVAILABLE');

    expect(repo.count()).toBe(0);
    expect(notifier.send).not.toHaveBeenCalled();
  });
});

describe('withRetry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('повторює спробу після затримки та повертає результат при успіху', async () => {
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('Temporary failure'))
      .mockResolvedValueOnce('ok');

    const promise = withRetry(operation, { retries: 2, delayMs: 200 });
    await vi.advanceTimersByTimeAsync(200);

    await expect(promise).resolves.toBe('ok');
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it('відхиляє проміс після вичерпання всіх повторних спроб', async () => {
    const operation = vi.fn<() => Promise<string>>().mockRejectedValue(new Error('Persistent'));

    const promise = withRetry(operation, { retries: 2, delayMs: 100 });
    const assertion = expect(promise).rejects.toThrow('Persistent');

    await vi.advanceTimersByTimeAsync(200);
    await assertion;
    expect(operation).toHaveBeenCalledTimes(3);
  });
});

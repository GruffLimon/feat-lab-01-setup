import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server, REFUND_URL } from './msw/server.js';
import { InMemoryOrderStore } from './fakes/in-memory-order-store.js';
import {
  HttpRefundGateway,
  OrderCancellationService,
  type RefundNotifier,
} from '../src/refund-service.js';

describe('OrderCancellationService & HttpRefundGateway', () => {
  let store: InMemoryOrderStore;
  let gateway: HttpRefundGateway;
  let notifier: RefundNotifier;
  let service: OrderCancellationService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-10T12:30:00.000Z'));

    store = new InMemoryOrderStore([
      { id: 'ORD-100', email: 'buyer@example.com', amountUah: 1450, status: 'paid' },
    ]);
    gateway = new HttpRefundGateway('https://payments.example.com');
    notifier = { send: vi.fn().mockResolvedValue(undefined) };
    service = new OrderCancellationService(store, gateway, notifier);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('скасовує замовлення, оновлює стан і надсилає лист (успіх MSW)', async () => {
    const result = await service.cancelOrder('ORD-100');
    const persisted = await store.findById('ORD-100');

    expect(result.status).toBe('cancelled');
    expect(persisted?.status).toBe('cancelled');
    expect(persisted?.refundedAt).toBe('2026-04-10T12:30:00.000Z');
    expect(notifier.send).toHaveBeenCalledTimes(1);
    expect(notifier.send).toHaveBeenCalledWith(
      'buyer@example.com',
      expect.stringContaining('1450'),
    );
  });

  it('повертає вже скасоване замовлення без повторного запиту до шлюзу', async () => {
    const cancelledStore = new InMemoryOrderStore([
      {
        id: 'ORD-101',
        email: 'buyer@example.com',
        amountUah: 900,
        status: 'cancelled',
        refundedAt: '2026-04-09T09:00:00.000Z',
      },
    ]);
    const spyGateway = { refund: vi.fn() };
    const isolatedService = new OrderCancellationService(cancelledStore, spyGateway, notifier);

    const result = await isolatedService.cancelOrder('ORD-101');

    expect(result.status).toBe('cancelled');
    expect(spyGateway.refund).not.toHaveBeenCalled();
    expect(notifier.send).not.toHaveBeenCalled();
  });

  it('не надсилає лист і фіксує refund_failed при статусі 502', async () => {
    server.use(http.post(REFUND_URL, () => new HttpResponse(null, { status: 502 })));

    await expect(service.cancelOrder('ORD-100')).rejects.toThrow('REFUND_GATEWAY_ERROR');

    const persisted = await store.findById('ORD-100');
    expect(persisted?.status).toBe('refund_failed');
    expect(notifier.send).not.toHaveBeenCalled();
  });

  it('відхиляє некоректний формат відповіді шлюзу платежів', async () => {
    server.use(http.post(REFUND_URL, () => HttpResponse.json({ ok: true })));

    await expect(service.cancelOrder('ORD-100')).rejects.toThrow('INVALID_REFUND_RESPONSE');
    expect(notifier.send).not.toHaveBeenCalled();
  });

  it('відхиляє скасування неіснуючого замовлення без звернення до шлюзу', async () => {
    const spyGateway = { refund: vi.fn() };
    const isolatedService = new OrderCancellationService(store, spyGateway, notifier);

    await expect(isolatedService.cancelOrder('UNKNOWN')).rejects.toThrow('ORDER_NOT_FOUND');
    expect(spyGateway.refund).not.toHaveBeenCalled();
    expect(notifier.send).not.toHaveBeenCalled();
  });
});

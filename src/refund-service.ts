export type OrderStatus = 'paid' | 'cancelled' | 'refund_failed';

export interface RefundOrderRecord {
  id: string;
  email: string;
  amountUah: number;
  status: OrderStatus;
  refundedAt?: string;
}

export interface OrderStore {
  findById(id: string): Promise<RefundOrderRecord | undefined>;
  save(record: RefundOrderRecord): Promise<void>;
}

export interface RefundGateway {
  refund(orderId: string, amountUah: number): Promise<{ refundId: string }>;
}

export interface RefundNotifier {
  send(email: string, text: string): Promise<void>;
}

export class HttpRefundGateway implements RefundGateway {
  constructor(private readonly baseUrl: string) {}

  async refund(orderId: string, amountUah: number): Promise<{ refundId: string }> {
    const response = await fetch(`${this.baseUrl}/refunds`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ orderId, amountUah }),
    });

    if (!response.ok) {
      throw new Error('REFUND_GATEWAY_ERROR');
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof (payload as { refundId?: unknown }).refundId !== 'string'
    ) {
      throw new Error('INVALID_REFUND_RESPONSE');
    }

    return { refundId: (payload as { refundId: string }).refundId };
  }
}

export class OrderCancellationService {
  constructor(
    private readonly store: OrderStore,
    private readonly gateway: RefundGateway,
    private readonly notifier: RefundNotifier,
  ) {}

  async cancelOrder(orderId: string): Promise<RefundOrderRecord> {
    const order = await this.store.findById(orderId);
    if (!order) {
      throw new Error('ORDER_NOT_FOUND');
    }

    if (order.status === 'cancelled') {
      return order;
    }

    try {
      await this.gateway.refund(order.id, order.amountUah);
    } catch (error) {
      const failed: RefundOrderRecord = { ...order, status: 'refund_failed' };
      await this.store.save(failed);
      throw error;
    }

    const cancelled: RefundOrderRecord = {
      ...order,
      status: 'cancelled',
      refundedAt: new Date().toISOString(),
    };
    await this.store.save(cancelled);
    await this.notifier.send(
      order.email,
      `Замовлення ${order.id} скасовано, кошти ${order.amountUah} грн повернуто`,
    );

    return cancelled;
  }
}

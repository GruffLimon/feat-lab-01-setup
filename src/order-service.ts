import type { RateProvider } from './rate-provider.js';

export interface OrderRecord {
  readonly id: string;
  readonly email: string;
  readonly amountUsd: number;
  readonly amountUah: number;
  readonly status: 'confirmed';
  readonly createdAt: string;
}

export interface OrderRepository {
  save(order: OrderRecord): Promise<void>;
  findById(id: string): Promise<OrderRecord | undefined>;
}

export interface OrderNotifier {
  send(email: string, message: string): Promise<void>;
}

export interface PlaceOrderInput {
  readonly id: string;
  readonly email: string;
  readonly amountUsd: number;
}

export class OrderService {
  constructor(
    private readonly rateProvider: RateProvider,
    private readonly repository: OrderRepository,
    private readonly notifier: OrderNotifier,
  ) {}

  async placeOrder(input: PlaceOrderInput): Promise<OrderRecord> {
    if (!Number.isFinite(input.amountUsd) || input.amountUsd <= 0) {
      throw new Error('INVALID_AMOUNT');
    }

    let rate: number;
    try {
      rate = await this.rateProvider.getRate('USD', 'UAH');
    } catch {
      throw new Error('RATE_UNAVAILABLE');
    }

    const amountUah = Math.round(input.amountUsd * rate * 100) / 100;
    const order: OrderRecord = {
      id: input.id,
      email: input.email,
      amountUsd: input.amountUsd,
      amountUah,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    await this.repository.save(order);
    await this.notifier.send(
      order.email,
      `Замовлення ${order.id} підтверджено на суму ${order.amountUah} грн`,
    );

    return order;
  }
}

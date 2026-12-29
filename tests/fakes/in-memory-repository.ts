import type { OrderRecord, OrderRepository } from '../../src/order-service.js';

export class InMemoryOrderRepository implements OrderRepository {
  private readonly records = new Map<string, OrderRecord>();

  async save(order: OrderRecord): Promise<void> {
    this.records.set(order.id, { ...order });
  }

  async findById(id: string): Promise<OrderRecord | undefined> {
    const record = this.records.get(id);
    return record ? { ...record } : undefined;
  }

  count(): number {
    return this.records.size;
  }
}

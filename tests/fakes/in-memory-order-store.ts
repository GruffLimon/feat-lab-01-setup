import type { OrderStore, RefundOrderRecord } from '../../src/refund-service.js';

export class InMemoryOrderStore implements OrderStore {
  private readonly records = new Map<string, RefundOrderRecord>();

  constructor(initial: RefundOrderRecord[] = []) {
    for (const item of initial) {
      this.records.set(item.id, { ...item });
    }
  }

  async findById(id: string): Promise<RefundOrderRecord | undefined> {
    const item = this.records.get(id);
    return item ? { ...item } : undefined;
  }

  async save(record: RefundOrderRecord): Promise<void> {
    this.records.set(record.id, { ...record });
  }
}

import type { Express } from 'express';
import request from 'supertest';
import type { OrderItem } from '../src/app.js';

export async function login(app: Express, email: string): Promise<string> {
  const res = await request(app).post('/auth/login').send({ email });
  if (res.status !== 200 || typeof res.body?.token !== 'string') {
    throw new Error(`Login failed for ${email}: status ${res.status}`);
  }
  return res.body.token;
}

export function makeOrderPayload(overrides?: { items?: OrderItem[] }): { items: OrderItem[] } {
  return {
    items: overrides?.items ?? [{ sku: 'SKU-001', price: 250, qty: 2 }],
  };
}

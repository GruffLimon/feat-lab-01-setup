import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { login, makeOrderPayload } from './helpers.js';
import { validateOrderResponse, validateErrorResponse } from './schemas.js';

describe('Orders REST API', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp();
  });

  describe('Автентифікація та авторизація', () => {
    it('відхиляє запит без токена зі статусом 401 і валідною схемою помилки', async () => {
      const res = await request(app).post('/orders').send(makeOrderPayload());

      expect(res.status).toBe(401);
      expect(validateErrorResponse(res.body)).toBe(true);
      expect(res.body.code).toBe('UNAUTHORIZED');
    });

    it('забороняє доступ до чужого замовлення (403 FORBIDDEN)', async () => {
      const bobToken = await login(app, 'bob@example.com');
      const aliceToken = await login(app, 'alice@example.com');

      const created = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${bobToken}`)
        .send(makeOrderPayload());

      const res = await request(app)
        .get(`/orders/${created.body.id}`)
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(res.status).toBe(403);
      expect(validateErrorResponse(res.body)).toBe(true);
      expect(res.body.code).toBe('FORBIDDEN');
    });
  });

  describe('POST /orders — контракт і бізнес-правила', () => {
    it('відповідь 201 відповідає JSON Schema, містить Location і не містить ownerId', async () => {
      const token = await login(app, 'bob@example.com');

      const res = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrderPayload());

      expect(res.status).toBe(201);
      expect(res.headers['location']).toBe(`/orders/${res.body.id}`);
      expect(validateOrderResponse(res.body)).toBe(true);
      expect(res.body.ownerId).toBeUndefined();
      expect(res.body.subtotal).toBe(500);
      expect(res.body.total).toBe(550);
    });

    it('застосовує знижку gold і безкоштовну доставку при сумі від 1000', async () => {
      const aliceToken = await login(app, 'alice@example.com');

      const res = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ items: [{ sku: 'SKU-GOLD', price: 1200, qty: 1 }] });

      expect(res.status).toBe(201);
      expect(validateOrderResponse(res.body)).toBe(true);
      expect(res.body.subtotal).toBe(1200);
      expect(res.body.total).toBe(1080);
    });

    it('помилка 400 відповідає errorResponseSchema', async () => {
      const token = await login(app, 'bob@example.com');

      const res = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({ items: [] });

      expect(res.status).toBe(400);
      expect(validateErrorResponse(res.body)).toBe(true);
      expect(res.body.code).toBe('INVALID_ITEMS');
    });
  });

  describe('GET та DELETE /orders/:id — побічні ефекти й ідемпотентність', () => {
    it('повертає створене замовлення за id, а після ідемпотентного DELETE повертає 404', async () => {
      const token = await login(app, 'bob@example.com');

      const created = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(makeOrderPayload());
      const orderId: string = created.body.id;

      const fetched = await request(app)
        .get(`/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(fetched.status).toBe(200);
      expect(validateOrderResponse(fetched.body)).toBe(true);
      expect(fetched.body.id).toBe(orderId);

      const firstDelete = await request(app)
        .delete(`/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(firstDelete.status).toBe(204);

      const secondDelete = await request(app)
        .delete(`/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(secondDelete.status).toBe(204);

      const afterDelete = await request(app)
        .get(`/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(afterDelete.status).toBe(404);
      expect(validateErrorResponse(afterDelete.body)).toBe(true);
    });
  });
});

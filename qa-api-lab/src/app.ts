import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { randomUUID } from 'node:crypto';

export type UserTier = 'basic' | 'silver' | 'gold';

export interface OrderItem {
  sku: string;
  price: number;
  qty: number;
}

interface UserRecord {
  id: string;
  email: string;
  tier: UserTier;
}

interface InternalOrder {
  id: string;
  ownerId: string;
  tier: UserTier;
  items: OrderItem[];
  subtotal: number;
  total: number;
  createdAt: string;
}

export interface PublicOrder {
  id: string;
  tier: UserTier;
  items: OrderItem[];
  subtotal: number;
  total: number;
  createdAt: string;
}

interface AuthenticatedRequest extends Request {
  user?: UserRecord;
}

const TIER_DISCOUNT: Record<UserTier, number> = {
  basic: 0,
  silver: 0.05,
  gold: 0.1,
};

const FREE_DELIVERY_THRESHOLD = 1000;
const DELIVERY_FEE = 50;

function toPublic(order: InternalOrder): PublicOrder {
  return {
    id: order.id,
    tier: order.tier,
    items: order.items.map((item) => ({ ...item })),
    subtotal: order.subtotal,
    total: order.total,
    createdAt: order.createdAt,
  };
}

function isValidItem(value: unknown): value is OrderItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.sku === 'string' &&
    item.sku.trim().length > 0 &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.qty === 'number' &&
    Number.isInteger(item.qty) &&
    item.qty >= 1
  );
}

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  const users = new Map<string, UserRecord>([
    ['bob@example.com', { id: 'user-bob', email: 'bob@example.com', tier: 'basic' }],
    ['carol@example.com', { id: 'user-carol', email: 'carol@example.com', tier: 'silver' }],
    ['alice@example.com', { id: 'user-alice', email: 'alice@example.com', tier: 'gold' }],
  ]);

  const tokens = new Map<string, UserRecord>();
  const orders = new Map<string, InternalOrder>();

  const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const header = req.header('authorization');
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ code: 'UNAUTHORIZED' });
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    const user = tokens.get(token);
    if (!user) {
      res.status(401).json({ code: 'UNAUTHORIZED' });
      return;
    }

    req.user = user;
    next();
  };

  app.post('/auth/login', (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const user = users.get(email);
    if (!user) {
      res.status(401).json({ code: 'INVALID_CREDENTIALS' });
      return;
    }

    const token = randomUUID();
    tokens.set(token, user);
    res.status(200).json({ token });
  });

  app.post('/orders', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    const rawItems: unknown = req.body?.items;

    if (!Array.isArray(rawItems) || rawItems.length === 0 || !rawItems.every(isValidItem)) {
      res.status(400).json({ code: 'INVALID_ITEMS' });
      return;
    }

    const subtotal = Math.round(rawItems.reduce((sum, i) => sum + i.price * i.qty, 0) * 100) / 100;
    const discounted = subtotal * (1 - TIER_DISCOUNT[user.tier]);
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const total = Math.round((discounted + deliveryFee) * 100) / 100;

    const order: InternalOrder = {
      id: randomUUID(),
      ownerId: user.id,
      tier: user.tier,
      items: rawItems.map((item) => ({ sku: item.sku, price: item.price, qty: item.qty })),
      subtotal,
      total,
      createdAt: new Date().toISOString(),
    };

    orders.set(order.id, order);
    res.status(201).setHeader('Location', `/orders/${order.id}`).json(toPublic(order));
  });

  app.get('/orders/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    const order = orders.get(String(req.params.id));
    if (!order) {
      res.status(404).json({ code: 'ORDER_NOT_FOUND' });
      return;
    }
    if (order.ownerId !== user.id) {
      res.status(403).json({ code: 'FORBIDDEN' });
      return;
    }

    res.status(200).json(toPublic(order));
  });

  app.delete('/orders/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    const orderId = String(req.params.id);
    const order = orders.get(orderId);

    if (order && order.ownerId !== user.id) {
      res.status(403).json({ code: 'FORBIDDEN' });
      return;
    }

    orders.delete(orderId);
    res.status(204).send();
  });

  return app;
}

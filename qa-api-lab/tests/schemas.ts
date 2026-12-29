import { Ajv } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true });
addFormats.default(ajv);

export const orderResponseSchema = {
  type: 'object',
  required: ['id', 'tier', 'items', 'subtotal', 'total', 'createdAt'],
  additionalProperties: false,
  properties: {
    id: { type: 'string', format: 'uuid' },
    tier: { type: 'string', enum: ['basic', 'silver', 'gold'] },
    items: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['sku', 'price', 'qty'],
        additionalProperties: false,
        properties: {
          sku: { type: 'string', minLength: 1 },
          price: { type: 'number', minimum: 0 },
          qty: { type: 'integer', minimum: 1 },
        },
      },
    },
    subtotal: { type: 'number', minimum: 0 },
    total: { type: 'number', minimum: 0 },
    createdAt: { type: 'string', format: 'date-time' },
  },
} as const;

export const errorResponseSchema = {
  type: 'object',
  required: ['code'],
  additionalProperties: false,
  properties: {
    code: { type: 'string', minLength: 1 },
  },
} as const;

export const validateOrderResponse = ajv.compile(orderResponseSchema);
export const validateErrorResponse = ajv.compile(errorResponseSchema);

import { describe, expect, it } from 'vitest';
import { add, divide } from './math.js';

describe('math module', () => {
  it('adds two numbers accurately', () => {
    expect(add(2, 3)).toBe(5);
    expect(add(-4, 10)).toBe(6);
  });

  it('divides two numbers and rejects division by zero', () => {
    expect(divide(10, 2)).toBe(5);
    expect(() => divide(10, 0)).toThrow(RangeError);
  });

  it.each([
    [0, 0, 0],
    [-5, -10, -15],
    [0.1, 0.2, 0.30000000000000004],
    [Number.MAX_SAFE_INTEGER, 0, Number.MAX_SAFE_INTEGER],
  ])('add(%s, %s) -> %s', (a, b, expected) => {
    expect(add(a, b)).toBe(expected);
  });

  it.each([
    [10, 4, 2.5],
    [-9, 3, -3],
    [0, 5, 0],
  ])('divide(%s, %s) -> %s', (dividend, divisor, expected) => {
    expect(divide(dividend, divisor)).toBe(expected);
  });

  it.each([0, -0])('throws RangeError when dividing by %s', (zero) => {
    expect(() => divide(10, zero)).toThrowError(/Division by zero/);
  });

  it('returns NaN when an operand is NaN', () => {
    expect(add(Number.NaN, 5)).toBeNaN();
    expect(divide(Number.NaN, 2)).toBeNaN();
  });
});

import type { LineItem } from '../types';

export function calcLineItemTotal(qty: number, price: number): number {
  return Number((qty * price).toFixed(2));
}

export function calcSubtotal(items: LineItem[]): number {
  return Number(items.reduce((sum, item) => sum + item.total, 0).toFixed(2));
}

export function calcDiscount(
  subtotal: number,
  rate: number,
  type: 'percentage' | 'fixed'
): number {
  if (type === 'percentage') {
    return Number(((subtotal * rate) / 100).toFixed(2));
  }
  return Number(Math.min(rate, subtotal).toFixed(2));
}

export function calcTax(base: number, rate: number): number {
  return Number(((base * rate) / 100).toFixed(2));
}

export function calcTotal(subtotal: number, discount: number, tax: number): number {
  return Number(Math.max(0, subtotal - discount + tax).toFixed(2));
}

export function recalculate(
  lineItems: LineItem[],
  taxRate: number,
  discountRate: number,
  discountType: 'percentage' | 'fixed'
) {
  const subtotal = calcSubtotal(lineItems);
  const discountAmount = calcDiscount(subtotal, discountRate, discountType);
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = calcTax(taxableAmount, taxRate);
  const total = calcTotal(subtotal, discountAmount, taxAmount);
  return { subtotal, discountAmount, taxAmount, total };
}

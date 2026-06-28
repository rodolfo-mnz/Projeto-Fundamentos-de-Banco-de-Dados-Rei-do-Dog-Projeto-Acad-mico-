import { useMemo } from 'react';
import type { CartItem, PaymentMethod } from '../types/sale';

export function useSaleCalculator(items: CartItem[], amountPaid: number, paymentMethod: PaymentMethod) {
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items],
  );

  const total = subtotal;
  const change = paymentMethod === 'cash' ? Math.max(amountPaid - total, 0) : 0;
  const isCashPaymentValid = paymentMethod !== 'cash' || amountPaid >= total;

  return {
    subtotal,
    total,
    change,
    isCashPaymentValid,
  };
}

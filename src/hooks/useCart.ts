import { useMemo, useState } from 'react';
import type { CartItem } from '../types/sale';
import type { Product } from '../types/product';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  function addProduct(product: Product) {
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, { product, quantity: 1 }];
    });
  }

  function increment(productId: string) {
    setItems((current) =>
      current.map((item) =>
        item.product.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  }

  function decrement(productId: string) {
    setItems((current) =>
      current
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function remove(productId: string) {
    setItems((current) => current.filter((item) => item.product.id !== productId));
  }

  function clear() {
    setItems([]);
  }

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return {
    items,
    totalItems,
    addProduct,
    increment,
    decrement,
    remove,
    clear,
  };
}

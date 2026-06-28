import type { Product } from './product';

export type PaymentMethod = 'cash' | 'card' | 'pix';

export type CartItem = {
  product: Product;
  quantity: number;
};

export type SaleItemPayload = {
  product_id: string;
  quantity: number;
};

export type CreateSalePayload = {
  user_id?: string | null;
  payment_method: PaymentMethod;
  amount_paid: number;
  items: SaleItemPayload[];
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductFormInput = {
  name: string;
  description: string;
  category: string;
  price: number;
  is_active: boolean;
};

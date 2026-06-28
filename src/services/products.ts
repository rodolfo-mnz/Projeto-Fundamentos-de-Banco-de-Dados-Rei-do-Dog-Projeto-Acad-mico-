import { apiRequest } from '../lib/api';
import type { Product, ProductFormInput } from '../types/product';

export async function listProducts() {
  return apiRequest<Product[]>('/api/products');
}

export async function listActiveProducts() {
  return apiRequest<Product[]>('/api/products?active=true');
}

export async function createProduct(input: ProductFormInput) {
  return apiRequest<Product>('/api/products', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateProduct(productId: string, input: ProductFormInput) {
  return apiRequest<Product>(`/api/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function toggleProductStatus(productId: string, isActive: boolean) {
  return apiRequest<Product>(`/api/products/${productId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active: isActive }),
  });
}

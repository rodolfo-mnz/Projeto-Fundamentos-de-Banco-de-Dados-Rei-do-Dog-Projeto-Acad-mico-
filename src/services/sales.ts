import { apiRequest } from '../lib/api';
import type { CreateSalePayload } from '../types/sale';

export async function createSale(payload: CreateSalePayload) {
  return apiRequest<{ id: string }>('/api/sales', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

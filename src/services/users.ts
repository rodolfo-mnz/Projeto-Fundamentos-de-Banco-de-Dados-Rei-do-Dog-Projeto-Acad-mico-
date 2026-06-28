import { apiRequest } from '../lib/api';
import type { User } from '../types/user';

export async function listUsers() {
  return apiRequest<User[]>('/api/users');
}

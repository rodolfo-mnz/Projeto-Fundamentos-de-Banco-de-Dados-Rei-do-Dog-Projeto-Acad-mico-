import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome do lanche.'),
  description: z.string().trim().max(300, 'A descrição deve ter no máximo 300 caracteres.'),
  category: z.string().trim().max(80, 'A categoria deve ter no máximo 80 caracteres.'),
  price: z.number().min(0.01, 'O preço deve ser maior que zero.'),
  is_active: z.boolean(),
});

export type ProductSchema = z.infer<typeof productSchema>;

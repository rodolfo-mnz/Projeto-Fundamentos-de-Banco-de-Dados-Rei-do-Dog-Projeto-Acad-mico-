import express, { type NextFunction, type Request, type Response } from 'express';
import { z, ZodError } from 'zod';
import { pool, type DatabaseConnection, type QueryResultHeader } from './db';

type PaymentMethod = 'cash' | 'card' | 'pix';

type ProductRow = {
  id: number;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  preco: number;
  ativo: number | boolean;
  created_at: string;
  updated_at: string;
};

type UserRow = {
  id: number;
  nome: string;
  telefone: string | null;
  created_at: string;
};

type CategoryRow = {
  id: number;
};

type SaleProductRow = {
  id: number;
  nome: string;
  preco: number;
};

type SaleItem = {
  productId: number;
  quantity: number;
  productName: string;
  unitPrice: number;
  lineTotal: number;
};

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const productInputSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome do lanche.'),
  description: z.string().trim().max(300, 'A descrição deve ter no máximo 300 caracteres.'),
  category: z.string().trim().max(80, 'A categoria deve ter no máximo 80 caracteres.'),
  price: z.number().finite().min(0.01, 'O preço deve ser maior que zero.'),
  is_active: z.boolean(),
});

const saleInputSchema = z.object({
  user_id: z.union([z.string(), z.number()]).nullable().optional(),
  payment_method: z.enum(['cash', 'card', 'pix']),
  amount_paid: z.number().finite().min(0, 'O valor recebido não pode ser negativo.'),
  items: z
    .array(
      z.object({
        product_id: z.union([z.string(), z.number()]),
        quantity: z.number().int().positive('A quantidade deve ser maior que zero.'),
      }),
    )
    .min(1, 'A venda precisa ter ao menos um item.'),
});

const paymentToDatabase: Record<PaymentMethod, 'dinheiro' | 'cartao' | 'pix'> = {
  cash: 'dinheiro',
  card: 'cartao',
  pix: 'pix',
};

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res).catch(next);
  };
}

function parsePositiveInt(value: unknown, fieldName: string) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, `${fieldName} inválido.`);
  }

  return parsed;
}

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function mapProduct(row: ProductRow) {
  return {
    id: String(row.id),
    name: row.nome,
    description: row.descricao,
    category: row.categoria,
    price: Number(row.preco),
    is_active: Boolean(row.ativo),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapUser(row: UserRow) {
  return {
    id: String(row.id),
    name: row.nome,
    phone: row.telefone,
    created_at: row.created_at,
  };
}

async function getProductById(connection: DatabaseConnection, productId: number) {
  const [rows] = await connection.execute<ProductRow[]>(
    `select
       p.id,
       p.nome,
       p.descricao,
       c.nome as categoria,
       p.preco,
       p.ativo,
       p.created_at,
       p.updated_at
     from produto p
     left join categoria c on c.id = p.categoria_id
     where p.id = ?`,
    [productId],
  );

  if (!rows[0]) {
    throw new HttpError(404, 'Produto não encontrado.');
  }

  return mapProduct(rows[0]);
}

async function getOrCreateCategoryId(connection: DatabaseConnection, category: string) {
  const name = category.trim();

  if (!name) {
    return null;
  }

  const [existingRows] = await connection.execute<CategoryRow[]>('select id from categoria where nome = ?', [name]);

  if (existingRows[0]) {
    return existingRows[0].id;
  }

  const [result] = await connection.execute<QueryResultHeader>('insert into categoria (nome) values (?)', [name]);
  return result.insertId;
}

async function validateUser(connection: DatabaseConnection, userId: number | null) {
  if (userId === null) {
    return;
  }

  const [rows] = await connection.execute<Array<{ id: number }>>('select id from cliente where id = ?', [userId]);

  if (!rows[0]) {
    throw new HttpError(404, 'Cliente não encontrado.');
  }
}

async function buildSaleItems(connection: DatabaseConnection, items: Array<{ product_id: string | number; quantity: number }>) {
  const saleItems: SaleItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    const productId = parsePositiveInt(item.product_id, 'Produto');
    const [rows] = await connection.execute<SaleProductRow[]>(
      'select id, nome, preco from produto where id = ? and ativo = true for update',
      [productId],
    );
    const product = rows[0];

    if (!product) {
      throw new HttpError(404, 'Produto não encontrado ou inativo.');
    }

    const lineTotal = roundCurrency(Number(product.preco) * item.quantity);
    subtotal = roundCurrency(subtotal + lineTotal);
    saleItems.push({
      productId: product.id,
      quantity: item.quantity,
      productName: product.nome,
      unitPrice: Number(product.preco),
      lineTotal,
    });
  }

  return { saleItems, subtotal };
}

const app = express();

app.use((_req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN ?? '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.options('/{*path}', (_req, res) => {
  res.sendStatus(204);
});

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get(
  '/api/products',
  asyncRoute(async (req, res) => {
    const activeOnly = req.query.active === 'true';
    const whereClause = activeOnly ? 'where p.ativo = true' : '';
    const [rows] = await pool.execute<ProductRow[]>(
      `select
         p.id,
         p.nome,
         p.descricao,
         c.nome as categoria,
         p.preco,
         p.ativo,
         p.created_at,
         p.updated_at
       from produto p
       left join categoria c on c.id = p.categoria_id
       ${whereClause}
       order by p.nome`,
    );

    res.json(rows.map(mapProduct));
  }),
);

app.post(
  '/api/products',
  asyncRoute(async (req, res) => {
    const input = productInputSchema.parse(req.body);
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const categoryId = await getOrCreateCategoryId(connection, input.category);
      const [result] = await connection.execute<QueryResultHeader>(
        `insert into produto (nome, preco, descricao, ativo, categoria_id)
         values (?, ?, ?, ?, ?)`,
        [
          input.name.trim(),
          input.price,
          input.description.trim() || null,
          input.is_active,
          categoryId,
        ],
      );
      const product = await getProductById(connection, result.insertId);
      await connection.commit();
      res.status(201).json(product);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

app.put(
  '/api/products/:id',
  asyncRoute(async (req, res) => {
    const productId = parsePositiveInt(req.params.id, 'Produto');
    const input = productInputSchema.parse(req.body);
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const categoryId = await getOrCreateCategoryId(connection, input.category);
      const [result] = await connection.execute<QueryResultHeader>(
        `update produto
         set nome = ?, preco = ?, descricao = ?, ativo = ?, categoria_id = ?, updated_at = current_timestamp
         where id = ?`,
        [
          input.name.trim(),
          input.price,
          input.description.trim() || null,
          input.is_active,
          categoryId,
          productId,
        ],
      );

      if (result.affectedRows === 0) {
        throw new HttpError(404, 'Produto não encontrado.');
      }

      const product = await getProductById(connection, productId);
      await connection.commit();
      res.json(product);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

app.patch(
  '/api/products/:id/status',
  asyncRoute(async (req, res) => {
    const productId = parsePositiveInt(req.params.id, 'Produto');
    const input = z.object({ is_active: z.boolean() }).parse(req.body);
    const [result] = await pool.execute<QueryResultHeader>(
      'update produto set ativo = ?, updated_at = current_timestamp where id = ?',
      [input.is_active, productId],
    );

    if (result.affectedRows === 0) {
      throw new HttpError(404, 'Produto não encontrado.');
    }

    const connection = await pool.getConnection();

    try {
      const product = await getProductById(connection, productId);
      res.json(product);
    } finally {
      connection.release();
    }
  }),
);

app.get(
  '/api/users',
  asyncRoute(async (_req, res) => {
    const [rows] = await pool.execute<UserRow[]>('select id, nome, telefone, created_at from cliente order by nome');
    res.json(rows.map(mapUser));
  }),
);

app.post(
  '/api/sales',
  asyncRoute(async (req, res) => {
    const input = saleInputSchema.parse(req.body);
    const userId = input.user_id ? parsePositiveInt(input.user_id, 'Cliente') : null;
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      await validateUser(connection, userId);

      const { saleItems, subtotal } = await buildSaleItems(connection, input.items);
      const total = subtotal;
      let amountPaid = roundCurrency(input.amount_paid);
      let changeAmount = 0;

      if (input.payment_method === 'cash') {
        if (amountPaid < total) {
          throw new HttpError(400, 'O valor recebido é menor que o total da venda.');
        }

        changeAmount = roundCurrency(amountPaid - total);
      } else {
        amountPaid = total;
      }

      const [saleResult] = await connection.execute<QueryResultHeader>(
        `insert into venda (cliente_id, forma_pagamento, subtotal, total, valor_recebido, troco)
         values (?, ?, ?, ?, ?, ?)`,
        [userId, paymentToDatabase[input.payment_method], subtotal, total, amountPaid, changeAmount],
      );

      for (const item of saleItems) {
        await connection.execute(
          `insert into item_venda (
             venda_id,
             produto_id,
             produto_nome_snapshot,
             quantidade,
             preco_unitario,
             subtotal
           ) values (?, ?, ?, ?, ?, ?)`,
          [saleResult.insertId, item.productId, item.productName, item.quantity, item.unitPrice, item.lineTotal],
        );
      }

      await connection.commit();
      res.status(201).json({ id: String(saleResult.insertId) });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: error.issues[0]?.message ?? 'Dados inválidos.',
      errors: error.issues.map((issue) => issue.message),
    });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error.code === 'ER_DUP_ENTRY' || String(error.code).includes('SQLITE_CONSTRAINT'))
  ) {
    res.status(409).json({ message: 'Já existe um registro com esses dados.' });
    return;
  }

  if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
    res.status(409).json({ message: 'Já existe um registro com esses dados.' });
    return;
  }

  console.error(error);
  res.status(500).json({ message: 'Erro interno ao acessar o banco local.' });
});

const apiPort = Number(process.env.API_PORT ?? '3001');

app.listen(Number.isFinite(apiPort) ? apiPort : 3001, () => {
  console.log(`API local rodando em http://localhost:${Number.isFinite(apiPort) ? apiPort : 3001}`);
});

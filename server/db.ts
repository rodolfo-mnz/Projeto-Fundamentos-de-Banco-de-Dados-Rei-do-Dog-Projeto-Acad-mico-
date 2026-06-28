import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import mysql from 'mysql2/promise';

type DbClient = 'mysql' | 'sqlite';
type QueryParam = string | number | boolean | null;

export type QueryResultHeader = {
  insertId: number;
  affectedRows: number;
};

export type DatabaseConnection = {
  execute<T>(sql: string, params?: QueryParam[]): Promise<[T]>;
  beginTransaction(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  release(): void;
};

export type DatabasePool = {
  client: DbClient;
  sqlitePath?: string;
  execute<T>(sql: string, params?: QueryParam[]): Promise<[T]>;
  getConnection(): Promise<DatabaseConnection>;
};

const dbClient = (process.env.DB_CLIENT ?? 'sqlite').toLowerCase() as DbClient;

function normalizeParams(params: QueryParam[] = []) {
  return params.map((param) => {
    if (typeof param === 'boolean') {
      return param ? 1 : 0;
    }

    return param;
  });
}

function createMysqlPool(): DatabasePool {
  const port = Number(process.env.MYSQL_PORT ?? '3306');
  const mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: Number.isFinite(port) ? port : 3306,
    user: process.env.MYSQL_USER ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    database: process.env.MYSQL_DATABASE ?? 'rei_do_dog',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true,
    dateStrings: true,
  });

  return {
    client: 'mysql',
    async execute<T>(sql: string, params: QueryParam[] = []) {
      const [rows] = await mysqlPool.execute(sql, normalizeParams(params));
      return [rows as T];
    },
    async getConnection() {
      const connection = await mysqlPool.getConnection();

      return {
        async execute<T>(sql: string, params: QueryParam[] = []) {
          const [rows] = await connection.execute(sql, normalizeParams(params));
          return [rows as T];
        },
        async beginTransaction() {
          await connection.beginTransaction();
        },
        async commit() {
          await connection.commit();
        },
        async rollback() {
          await connection.rollback();
        },
        release() {
          connection.release();
        },
      };
    },
  };
}

function translateSqlForSqlite(sql: string) {
  return sql.replace(/\s+for\s+update\b/gi, '');
}

function isReadQuery(sql: string) {
  return sql.trimStart().toLowerCase().startsWith('select');
}

function initializeSqlite(database: DatabaseSync) {
  database.exec(`
    pragma foreign_keys = on;

    create table if not exists cliente (
      id integer primary key autoincrement,
      nome text not null,
      telefone text unique,
      created_at text not null default current_timestamp
    );

    create table if not exists categoria (
      id integer primary key autoincrement,
      nome text not null unique,
      descricao text,
      created_at text not null default current_timestamp
    );

    create table if not exists produto (
      id integer primary key autoincrement,
      nome text not null unique,
      preco real not null check (preco >= 0),
      descricao text,
      ativo integer not null default 1 check (ativo in (0, 1)),
      categoria_id integer null,
      created_at text not null default current_timestamp,
      updated_at text not null default current_timestamp,
      constraint fk_produto_categoria
        foreign key (categoria_id) references categoria(id)
        on delete set null
    );

    create table if not exists venda (
      id integer primary key autoincrement,
      cliente_id integer null,
      forma_pagamento text not null check (forma_pagamento in ('dinheiro', 'cartao', 'pix')),
      subtotal real not null check (subtotal >= 0),
      total real not null check (total >= 0),
      valor_recebido real not null default 0 check (valor_recebido >= 0),
      troco real not null default 0 check (troco >= 0),
      data_venda text not null default current_timestamp,
      constraint fk_venda_cliente
        foreign key (cliente_id) references cliente(id)
        on delete set null
    );

    create table if not exists item_venda (
      id integer primary key autoincrement,
      venda_id integer not null,
      produto_id integer null,
      produto_nome_snapshot text not null,
      quantidade integer not null check (quantidade > 0),
      preco_unitario real not null check (preco_unitario >= 0),
      subtotal real not null check (subtotal >= 0),
      created_at text not null default current_timestamp,
      constraint fk_item_venda_venda
        foreign key (venda_id) references venda(id)
        on delete cascade,
      constraint fk_item_venda_produto
        foreign key (produto_id) references produto(id)
        on delete set null
    );

    insert into categoria (nome, descricao) values
      ('Tradicional', 'Lanches classicos da casa'),
      ('Especial', 'Lanches especiais com ingredientes extras'),
      ('Premium', 'Lanches maiores e com ingredientes selecionados'),
      ('Complemento', 'Adicionais para montar o pedido'),
      ('Vegano', 'Lanches sem ingredientes de origem animal')
    on conflict(nome) do update set
      descricao = excluded.descricao;

    insert into produto (nome, preco, descricao, ativo, categoria_id) values
      ('Beagle', 18.90, 'Pao macio, salsicha, molho da casa e batata palha.', 1, (select id from categoria where nome = 'Tradicional')),
      ('Husky', 22.50, 'Hot dog com bacon crocante, cheddar e cebola crispy.', 1, (select id from categoria where nome = 'Especial')),
      ('Dachshund', 20.00, 'Versao alongada com vinagrete fresco e maionese verde.', 1, (select id from categoria where nome = 'Especial')),
      ('Pug', 16.90, 'Lanche compacto com milho, ervilha e pure.', 1, (select id from categoria where nome = 'Tradicional')),
      ('Labrador', 24.90, 'Dupla salsicha, queijo e molho especial da casa.', 1, (select id from categoria where nome = 'Premium')),
      ('Shih Tzu', 19.50, 'Molho suave, queijo ralado e finalizacao cremosa.', 1, (select id from categoria where nome = 'Tradicional')),
      ('Batata Palha Extra', 1.80, 'Porcao extra de batata palha.', 1, (select id from categoria where nome = 'Complemento')),
      ('Poodle', 19.00, 'Pao, salsicha vegetal e molho vegano.', 1, (select id from categoria where nome = 'Vegano')),
      ('Bulldog', 25.00, 'Pao, salsicha, cheddar, bacon e ovo.', 1, (select id from categoria where nome = 'Especial'))
    on conflict(nome) do update set
      preco = excluded.preco,
      descricao = excluded.descricao,
      ativo = excluded.ativo,
      categoria_id = excluded.categoria_id,
      updated_at = current_timestamp;

    insert into cliente (nome, telefone) values
      ('Cliente Balcao', '0000-0000'),
      ('Maria Souza', '48 99999-1111'),
      ('Joao Pereira', '48 98888-2222'),
      ('Carlos Lima', '48 97777-3333')
    on conflict(telefone) do update set
      nome = excluded.nome;
  `);
}

function createSqlitePool(): DatabasePool {
  const sqlitePath = path.resolve(process.env.SQLITE_DATABASE_PATH ?? path.join('data', 'rei-do-dog.sqlite'));
  fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });

  const database = new DatabaseSync(sqlitePath);
  initializeSqlite(database);

  const execute = async <T>(sql: string, params: QueryParam[] = []): Promise<[T]> => {
    const sqliteSql = translateSqlForSqlite(sql);
    const statement = database.prepare(sqliteSql);
    const normalizedParams = normalizeParams(params);

    if (isReadQuery(sqliteSql)) {
      return [statement.all(...normalizedParams) as T];
    }

    const result = statement.run(...normalizedParams);
    return [
      {
        insertId: Number(result.lastInsertRowid),
        affectedRows: Number(result.changes),
      } as T,
    ];
  };

  return {
    client: 'sqlite',
    sqlitePath,
    execute,
    async getConnection() {
      return {
        execute,
        async beginTransaction() {
          database.exec('begin immediate transaction');
        },
        async commit() {
          database.exec('commit');
        },
        async rollback() {
          database.exec('rollback');
        },
        release() {
          return;
        },
      };
    },
  };
}

if (dbClient !== 'mysql' && dbClient !== 'sqlite') {
  throw new Error('DB_CLIENT deve ser "mysql" ou "sqlite".');
}

export const pool = dbClient === 'sqlite' ? createSqlitePool() : createMysqlPool();

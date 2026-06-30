-- Rei do Dog - banco de dados do PDV de lanches
-- Trabalho de Banco de Dados (G2) - PostgreSQL
-- Equipe: Rodolfo, Arthur Saccomori, Vinicius Campos, Pedro Mendonca
--
-- Como rodar:
--   createdb rei_do_dog
--   psql -d rei_do_dog -f rei-do-dog.sql


-- 1) CRIACAO DAS TABELAS
-- ----------------------------------------------------------

-- apaga antes pra poder rodar o script de novo do zero
DROP TABLE IF EXISTS item_venda;
DROP TABLE IF EXISTS venda;
DROP TABLE IF EXISTS produto;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS cliente;

-- quem compra no balcao
CREATE TABLE cliente (
    id       SERIAL PRIMARY KEY,
    nome     VARCHAR(120) NOT NULL,
    telefone VARCHAR(20)
);

-- agrupa os lanches (Tradicional, Especial, Vegano...)
CREATE TABLE categoria (
    id        SERIAL PRIMARY KEY,
    nome      VARCHAR(60) NOT NULL,
    descricao VARCHAR(200)
);

-- os lanches do cardapio. ativo diz se aparece no PDV
CREATE TABLE produto (
    id           SERIAL PRIMARY KEY,
    nome         VARCHAR(120) NOT NULL,
    preco        NUMERIC(10,2) NOT NULL CHECK (preco >= 0),
    descricao    VARCHAR(255),
    ativo        BOOLEAN NOT NULL DEFAULT TRUE,
    categoria_id INTEGER NOT NULL REFERENCES categoria (id)
);

-- cabecalho da venda: pagamento, total e troco
CREATE TABLE venda (
    id              SERIAL PRIMARY KEY,
    cliente_id      INTEGER NOT NULL REFERENCES cliente (id),
    forma_pagamento VARCHAR(10) NOT NULL
                    CHECK (forma_pagamento IN ('dinheiro', 'cartao', 'pix')),
    total           NUMERIC(10,2) NOT NULL,
    valor_recebido  NUMERIC(10,2),       -- so usado quando paga em dinheiro
    troco           NUMERIC(10,2) NOT NULL DEFAULT 0,
    data_venda      DATE NOT NULL DEFAULT CURRENT_DATE
);

-- itens de cada venda. guarda o preco do momento da venda
CREATE TABLE item_venda (
    id             SERIAL PRIMARY KEY,
    venda_id       INTEGER NOT NULL REFERENCES venda (id) ON DELETE CASCADE,
    produto_id     INTEGER NOT NULL REFERENCES produto (id),
    quantidade     INTEGER NOT NULL CHECK (quantidade > 0),
    preco_unitario NUMERIC(10,2) NOT NULL,
    subtotal       NUMERIC(10,2) NOT NULL
);


-- 2) INSERCAO NAS TABELAS
-- ----------------------------------------------------------

-- categorias (id 1, 2, 3 na ordem de insercao)
INSERT INTO categoria (nome, descricao) VALUES
    ('Tradicional', 'Lanches classicos da casa'),
    ('Especial',    'Lanches especiais com ingredientes extras'),
    ('Vegano',      'Lanches sem ingredientes de origem animal');

-- produtos (categoria_id aponta pras categorias acima)
INSERT INTO produto (nome, preco, descricao, ativo, categoria_id) VALUES
    ('Beagle',    18.90, 'Pao, salsicha, molho da casa e batata palha',  TRUE,  1),
    ('Husky',     22.50, 'Pao, salsicha, cheddar, bacon e batata palha', TRUE,  2),
    ('Dachshund', 20.00, 'Pao, salsicha, vinagrete e milho',             TRUE,  2),
    ('Pug',       16.90, 'Pao, salsicha e molho da casa',                FALSE, 1),
    ('Poodle',    19.00, 'Pao, salsicha vegetal e molho vegano',         TRUE,  3),
    ('Bulldog',   25.00, 'Pao, salsicha, cheddar, bacon e ovo',          TRUE,  2);

-- clientes (Ana Teste vai ser apagada na secao 5)
INSERT INTO cliente (nome, telefone) VALUES
    ('Maria Souza',  '48 99999-1111'),
    ('Joao Pereira', '48 98888-2222'),
    ('Carlos Lima',  '48 97777-3333'),
    ('Ana Teste',    '48 96666-4444');

-- vendas (cabecalho)
INSERT INTO venda (cliente_id, forma_pagamento, total, valor_recebido, troco) VALUES
    (1, 'dinheiro', 60.30, 70.00, 9.70),   -- venda 1: Maria
    (2, 'pix',      20.00, NULL,  0),       -- venda 2: Joao
    (3, 'cartao',   69.00, NULL,  0);       -- venda 3: Carlos

-- itens das vendas (venda_id e produto_id apontam pros ids acima)
INSERT INTO item_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal) VALUES
    (1, 1, 2, 18.90, 37.80),   -- venda 1: 2x Beagle
    (1, 2, 1, 22.50, 22.50),   -- venda 1: 1x Husky
    (2, 3, 1, 20.00, 20.00),   -- venda 2: 1x Dachshund
    (3, 5, 1, 19.00, 19.00),   -- venda 3: 1x Poodle
    (3, 6, 2, 25.00, 50.00);   -- venda 3: 2x Bulldog


-- 3) CONSULTA NAS TABELAS
-- ----------------------------------------------------------

-- 3.1 cardapio que aparece no PDV (so produtos ativos), por categoria
SELECT cat.nome AS categoria, p.nome AS produto, p.preco
FROM   produto p
JOIN   categoria cat ON cat.id = p.categoria_id
WHERE  p.ativo = TRUE
ORDER BY cat.nome, p.nome;

-- 3.2 historico de compras de um cliente
SELECT v.id AS venda, v.data_venda, v.forma_pagamento,
       p.nome AS produto, iv.quantidade, iv.subtotal
FROM   cliente c
JOIN   venda v       ON v.cliente_id = c.id
JOIN   item_venda iv ON iv.venda_id  = v.id
JOIN   produto p     ON p.id         = iv.produto_id
WHERE  c.nome = 'Maria Souza'
ORDER BY v.id;

-- 3.3 detalhe de uma venda (cabecalho + itens)
SELECT v.id AS venda, c.nome AS cliente, v.forma_pagamento,
       p.nome AS produto, iv.quantidade, iv.subtotal, v.total, v.troco
FROM   venda v
JOIN   cliente c     ON c.id        = v.cliente_id
JOIN   item_venda iv ON iv.venda_id = v.id
JOIN   produto p     ON p.id        = iv.produto_id
WHERE  v.id = 1;

-- 3.4 ranking de produtos: quanto cada lanche vendeu
SELECT p.nome AS produto,
       SUM(iv.quantidade) AS unidades,
       SUM(iv.subtotal)   AS faturamento
FROM   item_venda iv
JOIN   produto p ON p.id = iv.produto_id
GROUP BY p.nome
ORDER BY faturamento DESC;

-- 3.5 faturamento e ticket medio por forma de pagamento
SELECT forma_pagamento,
       COUNT(*)   AS qtd_vendas,
       SUM(total) AS total_faturado,
       ROUND(AVG(total), 2) AS ticket_medio
FROM   venda
GROUP BY forma_pagamento
ORDER BY total_faturado DESC;

-- 3.6 quantas unidades de um produto um cliente comprou (consulta do DER)
SELECT c.nome AS cliente, p.nome AS produto,
       SUM(iv.quantidade) AS unidades_compradas
FROM   cliente c
JOIN   venda v       ON v.cliente_id = c.id
JOIN   item_venda iv ON iv.venda_id  = v.id
JOIN   produto p     ON p.id         = iv.produto_id
WHERE  c.nome = 'Maria Souza' AND p.nome = 'Beagle'
GROUP BY c.nome, p.nome;


-- 4) ALTERACAO NAS TABELAS
-- ----------------------------------------------------------

-- reajuste de preco de um lanche
UPDATE produto SET preco = 19.90 WHERE nome = 'Beagle';

-- tira um lanche do cardapio (some do PDV)
UPDATE produto SET ativo = FALSE WHERE nome = 'Dachshund';

-- atualiza o telefone de um cliente
UPDATE cliente SET telefone = '48 99999-0000' WHERE nome = 'Maria Souza';

-- atualiza a descricao de uma categoria
UPDATE categoria SET descricao = 'Lanches especiais com porcoes maiores'
WHERE nome = 'Especial';


-- 5) APAGAR DADOS NAS TABELAS
-- ----------------------------------------------------------

-- apaga um lanche que nao e mais servido (Pug ja estava inativo e nunca foi vendido)
DELETE FROM produto WHERE nome = 'Pug';

-- cancela uma venda inteira. o ON DELETE CASCADE apaga os itens dela junto
DELETE FROM venda WHERE id = 2;

-- cliente que pediu pra ser descadastrado (Ana Teste nao tem nenhuma venda)
DELETE FROM cliente WHERE nome = 'Ana Teste';

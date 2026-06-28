-- Exercicio SQL - Rei do Dog
-- Dialeto: MySQL
-- Tema: sistema de vendas de hot dogs/lanches

-- =========================================================
-- 1. CRIACAO DAS TABELAS
-- =========================================================

CREATE TABLE cliente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  telefone VARCHAR(20)
);

CREATE TABLE categoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL UNIQUE,
  descricao VARCHAR(200)
);

CREATE TABLE produto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  descricao VARCHAR(255),
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  categoria_id INT NOT NULL,
  FOREIGN KEY (categoria_id) REFERENCES categoria(id)
);

CREATE TABLE venda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  forma_pagamento VARCHAR(10) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  troco DECIMAL(10,2) NOT NULL DEFAULT 0,
  data_venda DATE NOT NULL DEFAULT (CURRENT_DATE),
  FOREIGN KEY (cliente_id) REFERENCES cliente(id),
  CHECK (forma_pagamento IN ('dinheiro', 'cartao', 'pix'))
);

CREATE TABLE item_venda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  venda_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade INT NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (venda_id) REFERENCES venda(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produto(id)
);

-- =========================================================
-- 2. INSERCOES RELACIONADAS AOS CADASTROS DA APLICACAO
-- =========================================================

-- Cadastro de categorias
INSERT INTO categoria (nome, descricao) VALUES
  ('Tradicional', 'Lanches classicos da casa'),
  ('Especial', 'Lanches especiais com ingredientes extras'),
  ('Premium', 'Lanches maiores e com ingredientes selecionados'),
  ('Complemento', 'Adicionais para montar o pedido'),
  ('Vegano', 'Lanches sem ingredientes de origem animal');

-- Cadastro de produtos/lanches e complementos
INSERT INTO produto (nome, preco, descricao, ativo, categoria_id) VALUES
  ('Beagle', 18.90, 'Pao, salsicha, molho da casa e batata palha', TRUE, (SELECT id FROM categoria WHERE nome = 'Tradicional')),
  ('Husky', 22.50, 'Pao, salsicha, cheddar, bacon e cebola crispy', TRUE, (SELECT id FROM categoria WHERE nome = 'Especial')),
  ('Dachshund', 20.00, 'Pao, salsicha, vinagrete e maionese verde', TRUE, (SELECT id FROM categoria WHERE nome = 'Especial')),
  ('Pug', 16.90, 'Pao, salsicha, milho, ervilha e pure', FALSE, (SELECT id FROM categoria WHERE nome = 'Tradicional')),
  ('Labrador', 24.90, 'Duas salsichas, queijo e molho especial da casa', TRUE, (SELECT id FROM categoria WHERE nome = 'Premium')),
  ('Batata Palha Extra', 1.80, 'Porcao extra de batata palha', TRUE, (SELECT id FROM categoria WHERE nome = 'Complemento')),
  ('Poodle', 19.00, 'Pao, salsicha vegetal e molho vegano', TRUE, (SELECT id FROM categoria WHERE nome = 'Vegano')),
  ('Bulldog', 25.00, 'Pao, salsicha, cheddar, bacon e ovo', TRUE, (SELECT id FROM categoria WHERE nome = 'Especial'));

-- Cadastro de clientes
INSERT INTO cliente (nome, telefone) VALUES
  ('Cliente Balcao', '0000-0000'),
  ('Maria Souza', '48 99999-1111'),
  ('Joao Pereira', '48 98888-2222'),
  ('Carlos Lima', '48 97777-3333'),
  ('Ana Teste', '48 96666-4444');

-- Cadastro de vendas/pedidos
INSERT INTO venda (cliente_id, forma_pagamento, total, troco) VALUES
  ((SELECT id FROM cliente WHERE nome = 'Maria Souza'), 'dinheiro', 60.30, 9.70),
  ((SELECT id FROM cliente WHERE nome = 'Joao Pereira'), 'pix', 20.00, 0.00),
  ((SELECT id FROM cliente WHERE nome = 'Carlos Lima'), 'cartao', 69.00, 0.00);

-- Cadastro dos itens vendidos em cada pedido
INSERT INTO item_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal) VALUES
  (
    (SELECT v.id FROM venda v JOIN cliente c ON c.id = v.cliente_id WHERE c.nome = 'Maria Souza' AND v.forma_pagamento = 'dinheiro' AND v.total = 60.30),
    (SELECT id FROM produto WHERE nome = 'Beagle'),
    2,
    18.90,
    37.80
  ),
  (
    (SELECT v.id FROM venda v JOIN cliente c ON c.id = v.cliente_id WHERE c.nome = 'Maria Souza' AND v.forma_pagamento = 'dinheiro' AND v.total = 60.30),
    (SELECT id FROM produto WHERE nome = 'Husky'),
    1,
    22.50,
    22.50
  ),
  (
    (SELECT v.id FROM venda v JOIN cliente c ON c.id = v.cliente_id WHERE c.nome = 'Joao Pereira' AND v.forma_pagamento = 'pix' AND v.total = 20.00),
    (SELECT id FROM produto WHERE nome = 'Dachshund'),
    1,
    20.00,
    20.00
  ),
  (
    (SELECT v.id FROM venda v JOIN cliente c ON c.id = v.cliente_id WHERE c.nome = 'Carlos Lima' AND v.forma_pagamento = 'cartao' AND v.total = 69.00),
    (SELECT id FROM produto WHERE nome = 'Poodle'),
    1,
    19.00,
    19.00
  ),
  (
    (SELECT v.id FROM venda v JOIN cliente c ON c.id = v.cliente_id WHERE c.nome = 'Carlos Lima' AND v.forma_pagamento = 'cartao' AND v.total = 69.00),
    (SELECT id FROM produto WHERE nome = 'Bulldog'),
    2,
    25.00,
    50.00
  );

-- =========================================================
-- 3. ALTERACOES NOS DADOS CADASTRADOS
-- =========================================================

-- Alteracao de preco de um lanche
UPDATE produto
SET preco = 19.90
WHERE nome = 'Beagle';

-- Produto que deixou de aparecer no PDV
UPDATE produto
SET ativo = FALSE
WHERE nome = 'Dachshund';

-- Alteracao de telefone de cliente
UPDATE cliente
SET telefone = '48 99999-0000'
WHERE nome = 'Maria Souza';

-- Alteracao da descricao de uma categoria
UPDATE categoria
SET descricao = 'Lanches especiais com porcoes maiores e ingredientes extras'
WHERE nome = 'Especial';

-- =========================================================
-- 4. DELECAO DE ALGUNS DADOS
-- =========================================================

-- Apagar produto que nao sera mais servido
DELETE FROM produto
WHERE nome = 'Pug';

-- Apagar uma venda cancelada
DELETE FROM venda
WHERE cliente_id = (SELECT id FROM cliente WHERE nome = 'Joao Pereira')
  AND forma_pagamento = 'pix'
  AND total = 20.00;

-- Apagar cliente de teste sem venda vinculada
DELETE FROM cliente
WHERE nome = 'Ana Teste';

-- =========================================================
-- 5. CONSULTAS NOS MOLDES PREVISTOS NA APLICACAO
-- =========================================================

-- Consulta de compras feitas por uma cliente
SELECT
  c.nome AS cliente,
  p.nome AS produto,
  iv.quantidade,
  iv.subtotal
FROM cliente c
JOIN venda v ON v.cliente_id = c.id
JOIN item_venda iv ON iv.venda_id = v.id
JOIN produto p ON p.id = iv.produto_id
WHERE c.nome = 'Maria Souza';

-- Consulta de quantidade vendida e faturamento por produto
SELECT
  p.nome AS produto,
  SUM(iv.quantidade) AS unidades,
  SUM(iv.subtotal) AS faturamento
FROM item_venda iv
JOIN produto p ON p.id = iv.produto_id
GROUP BY p.nome
ORDER BY faturamento DESC;

-- Consulta de um pedido especifico
SELECT
  c.nome AS cliente,
  p.nome AS produto,
  iv.quantidade,
  iv.preco_unitario,
  iv.subtotal,
  v.total,
  v.forma_pagamento
FROM venda v
JOIN cliente c ON c.id = v.cliente_id
JOIN item_venda iv ON iv.venda_id = v.id
JOIN produto p ON p.id = iv.produto_id
WHERE c.nome = 'Maria Souza'
  AND v.forma_pagamento = 'dinheiro'
  AND v.total = 60.30;

-- Consulta de produtos ativos por categoria
SELECT
  cat.nome AS categoria,
  p.nome AS produto,
  p.preco
FROM produto p
JOIN categoria cat ON cat.id = p.categoria_id
WHERE p.ativo = TRUE
ORDER BY cat.nome, p.nome;

-- Consulta de faturamento por forma de pagamento
SELECT
  forma_pagamento,
  COUNT(*) AS qtd_vendas,
  SUM(total) AS total_faturado
FROM venda
GROUP BY forma_pagamento;

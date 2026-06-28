-- Rei do Dog - schema local MySQL
-- Execute este arquivo em um servidor MySQL local antes de iniciar a aplicação.

CREATE DATABASE IF NOT EXISTS rei_do_dog
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE rei_do_dog;

CREATE TABLE IF NOT EXISTS cliente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  telefone VARCHAR(20) UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE,
  descricao VARCHAR(200),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS produto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL UNIQUE,
  preco DECIMAL(10,2) NOT NULL CHECK (preco >= 0),
  descricao VARCHAR(300),
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  categoria_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_produto_categoria
    FOREIGN KEY (categoria_id) REFERENCES categoria(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS venda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NULL,
  forma_pagamento ENUM('dinheiro', 'cartao', 'pix') NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0),
  total DECIMAL(10,2) NOT NULL CHECK (total >= 0),
  valor_recebido DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (valor_recebido >= 0),
  troco DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (troco >= 0),
  data_venda TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_venda_cliente
    FOREIGN KEY (cliente_id) REFERENCES cliente(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS item_venda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  venda_id INT NOT NULL,
  produto_id INT NULL,
  produto_nome_snapshot VARCHAR(120) NOT NULL,
  quantidade INT NOT NULL CHECK (quantidade > 0),
  preco_unitario DECIMAL(10,2) NOT NULL CHECK (preco_unitario >= 0),
  subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_item_venda_venda
    FOREIGN KEY (venda_id) REFERENCES venda(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_item_venda_produto
    FOREIGN KEY (produto_id) REFERENCES produto(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO categoria (nome, descricao) VALUES
  ('Tradicional', 'Lanches classicos da casa'),
  ('Especial', 'Lanches especiais com ingredientes extras'),
  ('Premium', 'Lanches maiores e com ingredientes selecionados'),
  ('Complemento', 'Adicionais para montar o pedido'),
  ('Vegano', 'Lanches sem ingredientes de origem animal')
ON DUPLICATE KEY UPDATE
  descricao = VALUES(descricao);

INSERT INTO produto (nome, preco, descricao, ativo, categoria_id) VALUES
  ('Beagle', 18.90, 'Pao macio, salsicha, molho da casa e batata palha.', TRUE, (SELECT id FROM categoria WHERE nome = 'Tradicional')),
  ('Husky', 22.50, 'Hot dog com bacon crocante, cheddar e cebola crispy.', TRUE, (SELECT id FROM categoria WHERE nome = 'Especial')),
  ('Dachshund', 20.00, 'Versao alongada com vinagrete fresco e maionese verde.', TRUE, (SELECT id FROM categoria WHERE nome = 'Especial')),
  ('Pug', 16.90, 'Lanche compacto com milho, ervilha e pure.', TRUE, (SELECT id FROM categoria WHERE nome = 'Tradicional')),
  ('Labrador', 24.90, 'Dupla salsicha, queijo e molho especial da casa.', TRUE, (SELECT id FROM categoria WHERE nome = 'Premium')),
  ('Shih Tzu', 19.50, 'Molho suave, queijo ralado e finalizacao cremosa.', TRUE, (SELECT id FROM categoria WHERE nome = 'Tradicional')),
  ('Batata Palha Extra', 1.80, 'Porcao extra de batata palha.', TRUE, (SELECT id FROM categoria WHERE nome = 'Complemento')),
  ('Poodle', 19.00, 'Pao, salsicha vegetal e molho vegano.', TRUE, (SELECT id FROM categoria WHERE nome = 'Vegano')),
  ('Bulldog', 25.00, 'Pao, salsicha, cheddar, bacon e ovo.', TRUE, (SELECT id FROM categoria WHERE nome = 'Especial'))
ON DUPLICATE KEY UPDATE
  preco = VALUES(preco),
  descricao = VALUES(descricao),
  ativo = VALUES(ativo),
  categoria_id = VALUES(categoria_id);

INSERT INTO cliente (nome, telefone) VALUES
  ('Cliente Balcao', '0000-0000'),
  ('Maria Souza', '48 99999-1111'),
  ('Joao Pereira', '48 98888-2222'),
  ('Carlos Lima', '48 97777-3333')
ON DUPLICATE KEY UPDATE
  nome = VALUES(nome);

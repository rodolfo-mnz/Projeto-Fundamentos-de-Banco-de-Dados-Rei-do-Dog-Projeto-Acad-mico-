# Rei do Dog

Aplicação acadêmica de PDV para uma lanchonete fictícia. O sistema permite cadastrar lanches, controlar quais produtos aparecem no PDV, montar vendas com carrinho, calcular total e troco e registrar as vendas em um banco relacional local.

## Tecnologias

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Express
- SQLite para demo local sem servidor
- MySQL como alternativa relacional compatível com o schema original
- React Hook Form
- Zod

## Funcionalidades

- Cadastro de produtos com nome, categoria, descrição, preço e status ativo/inativo.
- Edição de produtos cadastrados.
- Busca e filtro por status na tela de cadastro.
- PDV com listagem apenas dos produtos ativos.
- Carrinho com quantidade, remoção de itens e subtotal por produto.
- Seleção de cliente.
- Pagamentos fictícios por dinheiro, cartão ou PIX.
- Validação de pagamento em dinheiro com cálculo de troco.
- Persistência de vendas e itens de venda em SQLite ou MySQL.

## Estrutura principal

- `src/pages/PosPage.tsx`: tela principal do PDV.
- `src/pages/ProductRegistrationPage.tsx`: tela de cadastro e gestão de produtos.
- `src/components/pos/`: componentes do carrinho, produtos, pagamento e totais.
- `src/components/products/`: formulário e listagem de produtos.
- `src/services/`: clientes HTTP usados pelo frontend.
- `server/`: API local em Express.
- `sql/schema-mysql.sql`: schema MySQL e dados iniciais.
- `DER-ReiDoDog.drawio`: diagrama entidade-relacionamento.
- `pdf/Rei-do-Dog-resumo.pdf`: material de apoio gerado para apresentação.
- `docs/`: roteiro de apresentação e checklist de entrega.

## Configuração

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env` usando os mesmos campos de `.env.example`:

```env
DB_CLIENT=sqlite
SQLITE_DATABASE_PATH=data/rei-do-dog.sqlite
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=rei_do_dog
API_PORT=3001
VITE_API_BASE_URL=
```

Para apresentação rápida, use `DB_CLIENT=sqlite`. A API cria automaticamente o arquivo `data/rei-do-dog.sqlite`, as tabelas e os dados iniciais na primeira execução.

Para usar MySQL, altere `DB_CLIENT=mysql` e crie o banco e as tabelas:

```bash
mysql -u root -p < sql/schema-mysql.sql
```

Se o usuário do MySQL não for `root`, ajuste `MYSQL_USER` e `MYSQL_PASSWORD` no `.env`.

## Rodando o projeto

Suba API e frontend juntos:

```bash
npm run dev
```

Endereços padrão:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`
- Health check: `http://localhost:3001/api/health`

Também é possível rodar separadamente:

```bash
npm run dev:api
npm run dev:web
```

## Scripts

- `npm run dev`: inicia API e frontend em modo desenvolvimento.
- `npm run dev:api`: inicia apenas a API local.
- `npm run dev:web`: inicia apenas o Vite.
- `npm run build`: roda a checagem TypeScript e gera o build de produção.
- `npm run preview`: serve o build gerado.
- `npm run generate:pdf`: gera `pdf/Rei-do-Dog-resumo.pdf`.

## API local

Rotas principais:

- `GET /api/health`: verifica se a API está online.
- `GET /api/products`: lista todos os produtos.
- `GET /api/products?active=true`: lista apenas produtos ativos.
- `POST /api/products`: cadastra produto.
- `PUT /api/products/:id`: atualiza produto.
- `PATCH /api/products/:id/status`: ativa ou desativa produto.
- `GET /api/users`: lista clientes.
- `POST /api/sales`: registra venda.

## Banco de dados

Com SQLite, o schema é criado automaticamente pela API. Com MySQL, use `sql/schema-mysql.sql`. Em ambos os casos, o modelo usa as tabelas:

- `cliente`
- `categoria`
- `produto`
- `venda`
- `item_venda`

As vendas são registradas com cabeçalho em `venda` e itens em `item_venda`. O campo `produto_nome_snapshot` preserva o nome do produto no momento da venda, mesmo que o cadastro seja alterado depois.

## Roteiro rápido de demonstração

1. Abrir o PDV em `http://localhost:5173`.
2. Mostrar que apenas produtos ativos aparecem.
3. Adicionar dois produtos ao carrinho.
4. Selecionar um cliente.
5. Escolher dinheiro, informar valor recebido e mostrar o troco.
6. Finalizar a venda.
7. Abrir `Cadastro de lanches`.
8. Cadastrar ou editar um lanche.
9. Desativar um produto e voltar ao PDV para mostrar que ele saiu da lista.
10. Mostrar rapidamente o DER ou as tabelas no SQLite/MySQL.

## Material de apresentação

- Slides em texto: `docs/apresentacao.md`.
- Checklist e roteiro de teste: `docs/checklist-entrega.md`.
- PDF de apoio: `pdf/Rei-do-Dog-resumo.pdf`.
- DER: `DER-ReiDoDog.drawio`.

Antes de apresentar, rode:

```bash
npm run build
```

Depois faça o smoke test descrito em `docs/checklist-entrega.md`.

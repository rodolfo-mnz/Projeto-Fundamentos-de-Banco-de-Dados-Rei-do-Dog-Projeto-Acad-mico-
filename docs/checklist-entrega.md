# Checklist de entrega - Rei do Dog

Use este checklist no computador que será usado na apresentação.

## 1. Preparar ambiente

- Confirmar que Node.js e npm estão instalados.
- Rodar `npm install` se as dependências ainda não estiverem instaladas.
- Criar `.env` com `DB_CLIENT=sqlite`.
- Usar `SQLITE_DATABASE_PATH=data/rei-do-dog.sqlite`.
- Rodar `npm run dev`; a API cria o banco SQLite automaticamente com tabelas e dados iniciais.

Para apresentar com MySQL em vez de SQLite:

- alterar `DB_CLIENT=mysql`;
- confirmar que o MySQL está instalado e rodando;
- preencher `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD` e `MYSQL_DATABASE`;
- executar o schema:

```bash
mysql -u root -p < sql/schema-mysql.sql
```

## 2. Validar build

Rodar:

```bash
npm run build
```

Critério de aceite:

- o TypeScript deve passar;
- o Vite deve gerar arquivos em `dist/`;
- não deve aparecer erro de compilação.

## 3. Subir aplicação

Rodar:

```bash
npm run dev
```

Abrir:

- `http://localhost:5173`
- `http://localhost:3001/api/health`

Critério de aceite:

- o frontend deve abrir;
- o health check deve responder `{"status":"ok"}`;
- o PDV deve carregar produtos.

## 4. Smoke test do cadastro

Na tela `Cadastro de lanches`:

- cadastrar um produto novo;
- confirmar que ele aparece na lista;
- editar nome, preço ou descrição;
- salvar alteração;
- buscar o produto pelo campo de busca;
- desativar o produto;
- filtrar por inativos;
- reativar o produto.

Critério de aceite:

- feedback de sucesso deve aparecer;
- o produto editado deve manter os dados atualizados;
- produto inativo não deve aparecer no PDV.

## 5. Smoke test do PDV

Na tela `PDV`:

- adicionar dois produtos ao carrinho;
- aumentar e reduzir quantidade;
- remover um item;
- selecionar cliente;
- escolher dinheiro;
- informar valor recebido maior que o total;
- conferir o troco;
- finalizar a venda.

Critério de aceite:

- total deve bater com os itens do carrinho;
- troco deve ser calculado corretamente;
- venda deve finalizar com mensagem de sucesso;
- carrinho deve limpar depois da venda.

## 6. Testar validações

Validações importantes:

- tentar finalizar venda sem itens;
- escolher dinheiro com valor recebido menor que o total;
- tentar cadastrar produto sem nome;
- tentar cadastrar produto com preço zero.

Critério de aceite:

- o sistema deve bloquear a ação;
- a mensagem deve orientar o usuário.

## 7. Conferir banco depois da venda

Com SQLite, o arquivo fica em `data/rei-do-dog.sqlite`. Uma forma simples de validar pela API é recarregar a tela depois da venda e conferir que não houve erro. Se tiver um cliente SQLite instalado, use consultas como:

```sql
select * from produto order by id desc;

select * from venda order by id desc limit 5;

select *
from item_venda
order by id desc
limit 10;
```

Com MySQL, use:

```sql
use rei_do_dog;

select * from produto order by id desc;

select * from venda order by id desc limit 5;

select *
from item_venda
order by id desc
limit 10;
```

Critério de aceite:

- a última venda deve aparecer em `venda`;
- os itens da última venda devem aparecer em `item_venda`;
- o total da venda deve corresponder aos subtotais dos itens.

## 8. Roteiro final da apresentação

Sequência recomendada:

1. Apresentar tema e objetivo.
2. Mostrar rapidamente o DER.
3. Explicar as tabelas principais.
4. Abrir o sistema no PDV.
5. Fazer uma venda completa.
6. Mostrar o cadastro de produtos.
7. Desativar produto e voltar ao PDV.
8. Mostrar registro no banco.
9. Fechar com melhorias futuras.

## 9. Plano de contingência

Se o MySQL falhar na hora:

- usar `DB_CLIENT=sqlite` no `.env`;
- reiniciar `npm run dev`;
- apresentar com o arquivo `data/rei-do-dog.sqlite`;
- mostrar `sql/schema-mysql.sql`;
- mostrar o DER;
- abrir o PDF em `pdf/Rei-do-Dog-resumo.pdf`;
- mostrar o build em `dist/`;
- explicar o fluxo da API a partir de `server/index.ts`.

Se a internet falhar:

- o projeto continua funcionando localmente;
- dependências já instaladas em `node_modules` permitem rodar sem baixar pacotes.

Se o frontend não carregar dados:

- verificar se `npm run dev` subiu API e WEB;
- abrir `http://localhost:3001/api/health`;
- conferir `.env`;
- conferir se `DB_CLIENT=sqlite` está configurado ou se o banco MySQL `rei_do_dog` foi criado.

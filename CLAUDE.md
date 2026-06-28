# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão geral

"Rei do Dog" é um PDV acadêmico (lanchonete fictícia) com frontend React + Vite e uma API Express local. O foco é demonstrar um CRUD relacional: cadastro de lanches, montagem de carrinho, cálculo de total/troco e registro de vendas. Toda a documentação de produto e os textos de UI estão em português.

## Comandos

```bash
npm install            # instala dependências
npm run dev            # sobe API (3001) + Vite (5173) juntos via concurrently
npm run dev:api        # apenas a API (tsx watch server/index.ts)
npm run dev:web        # apenas o Vite
npm run build          # tsc -b (checagem de tipos) + vite build
npm run preview        # serve o build de produção
npm run generate:pdf   # gera pdf/Rei-do-Dog-resumo.pdf
```

Endereços: frontend `http://localhost:5173`, API `http://localhost:3001`, health `http://localhost:3001/api/health`.

Não há framework de testes configurado (não existe script `test`). Antes de finalizar uma mudança, rode `npm run build` e faça smoke test manual dos fluxos de PDV e cadastro (ver `docs/checklist-entrega.md`).

## Arquitetura

O sistema tem três camadas que conversam por HTTP. A API é a fonte da verdade; o frontend nunca fala com o banco diretamente.

**Camada de dados (`server/db.ts`) — abstração dois-em-um.** Um único `pool` exportado funciona tanto com SQLite quanto com MySQL, escolhido por `DB_CLIENT` no `.env`. Pontos críticos ao mexer aqui ou em queries:
- SQLite é o default. Na primeira execução a API **cria e popula automaticamente** todas as tabelas e seeds (`initializeSqlite`). MySQL **não** é auto-inicializado — é preciso rodar `sql/schema-mysql.sql` manualmente.
- As queries em `server/index.ts` são escritas em dialeto MySQL. Para SQLite, `translateSqlForSqlite` remove `for update` em tempo de execução. Ao escrever SQL novo, mantenha-o compatível com os dois bancos.
- `normalizeParams` converte `boolean` → `0/1` para os dois drivers. Não passe booleanos crus esperando comportamento de driver.
- Vendas usam transação explícita via `getConnection()` + `beginTransaction/commit/rollback`; produtos de venda são travados com `... for update` (no-op em SQLite).

**API (`server/index.ts`) — também faz o mapeamento de domínio.** Toda a lógica está neste arquivo único:
- O banco usa nomes em **português** (`nome`, `preco`, `ativo`, `cliente`, `venda`); a API expõe nomes em **inglês** (`name`, `price`, `is_active`, `user`). As funções `mapProduct`/`mapUser` fazem a tradução. IDs são sempre devolvidos como **string**.
- Forma de pagamento é traduzida nos dois sentidos: API usa `cash`/`card`/`pix`, banco grava `dinheiro`/`cartao`/`pix` (`paymentToDatabase`).
- Validação de entrada com Zod (`productInputSchema`, `saleInputSchema`). O middleware de erro final converte `ZodError` → 400, `HttpError` → status próprio, e violações de unicidade (`ER_DUP_ENTRY` / `SQLITE_CONSTRAINT`) → 409.
- `item_venda.produto_nome_snapshot` guarda o nome do produto no momento da venda, preservando o histórico mesmo se o cadastro mudar depois.
- O total no checkout é recalculado no servidor a partir do preço do banco (não confia no valor enviado pelo cliente); pagamento em dinheiro valida valor recebido ≥ total e calcula troco.

**Frontend (`src/`).** Fluxo: páginas → `src/services/*` → `src/lib/api.ts` (wrapper de `fetch` que injeta JSON e desempacota mensagens de erro). Rotas em `src/router.tsx`: `/` (PDV, `PosPage`) e `/cadastro` (`ProductRegistrationPage`), dentro do layout `App`. Lógica de carrinho/cálculo isolada em hooks (`useCart`, `useSaleCalculator`); a regra de troco no `useSaleCalculator` espelha a do servidor. Componentes agrupados por feature em `src/components/{pos,products,layout}`. Tipos compartilhados em `src/types`.

Em dev o Vite faz proxy de `/api` para a porta da API (`vite.config.ts`), então `VITE_API_BASE_URL` fica vazio. Defina-o apenas se o frontend for servido separado da API.

## Configuração

Variáveis em `.env` (template em `.env.example`): `DB_CLIENT` (`sqlite`|`mysql`), `SQLITE_DATABASE_PATH`, `MYSQL_*`, `API_PORT`, `VITE_API_BASE_URL`. Para demo rápida use `DB_CLIENT=sqlite` (zero setup). Para MySQL, `DB_CLIENT=mysql` e `mysql -u root -p < sql/schema-mysql.sql`.

Ao alterar o modelo de dados, atualize **os dois** caminhos de schema: `initializeSqlite` em `server/db.ts` (SQLite) e `sql/schema-mysql.sql` (MySQL).

## Material de apoio

`sql/` contém também exercícios de aula (`exercicio-*.sql`) e schema Oracle/APEX — não são usados pela aplicação. `docs/` tem roteiro de apresentação e checklist; `DER-ReiDoDog.drawio` é o diagrama ER. `AGENTS.md` traz convenções de estilo (TypeScript strict, 2 espaços, aspas simples, PascalCase para componentes, `useXxx` para hooks).

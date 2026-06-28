# Apresentação - Rei do Dog

## Slide 1 - Título

**Rei do Dog**

PDV acadêmico para cadastro de lanches e registro de vendas em banco relacional local.

Integrantes:

- Rodolfo
- Arthur Saccomori
- Vinicius Campos

## Slide 2 - Objetivo do projeto

O objetivo foi criar uma aplicação simples para apoiar a operação de uma lanchonete fictícia.

O sistema resolve três necessidades principais:

- cadastrar e organizar os lanches vendidos;
- operar vendas em uma tela de PDV;
- armazenar clientes, produtos, vendas e itens no banco de dados.

## Slide 3 - Tecnologias usadas

- React e TypeScript no frontend.
- Vite para desenvolvimento e build.
- Tailwind CSS para a interface.
- Express para a API local.
- SQLite para demo local sem servidor.
- MySQL como alternativa usando o schema original.
- Zod para validação dos dados.
- React Hook Form para o formulário de cadastro.

## Slide 4 - Modelo de dados

Principais entidades:

- `cliente`: pessoa associada a uma venda.
- `categoria`: classificação dos produtos.
- `produto`: lanche cadastrado no cardápio.
- `venda`: cabeçalho da venda, com forma de pagamento e total.
- `item_venda`: produtos vendidos, quantidade, preço unitário e subtotal.

Relacionamentos principais:

- uma categoria pode ter vários produtos;
- uma venda pode ter vários itens;
- um cliente pode estar ligado a várias vendas;
- cada item de venda aponta para uma venda e, quando possível, para um produto.

## Slide 5 - Funcionalidades do cadastro

A tela de cadastro permite:

- criar novos lanches;
- informar nome, categoria, descrição, preço e status;
- editar produtos existentes;
- ativar e desativar produtos;
- buscar por nome, categoria ou descrição;
- filtrar por todos, ativos ou inativos.

Produtos inativos continuam no banco, mas deixam de aparecer no PDV.

## Slide 6 - Funcionalidades do PDV

A tela do PDV permite:

- listar apenas produtos ativos;
- adicionar itens ao carrinho;
- aumentar, reduzir ou remover quantidades;
- selecionar cliente;
- escolher dinheiro, cartão ou PIX;
- calcular total;
- calcular troco quando o pagamento for em dinheiro;
- bloquear venda em dinheiro quando o valor recebido for menor que o total.

## Slide 7 - Fluxo técnico da venda

Fluxo resumido:

1. Frontend envia a venda para `POST /api/sales`.
2. API valida cliente, forma de pagamento e itens.
3. API busca os produtos ativos no banco local.
4. API calcula subtotal, total e troco.
5. Venda é salva em `venda`.
6. Itens são salvos em `item_venda`.
7. Tudo roda dentro de transação para evitar venda incompleta.

## Slide 8 - Demonstração

Roteiro:

1. Abrir o PDV.
2. Adicionar produtos ao carrinho.
3. Selecionar cliente.
4. Demonstrar pagamento em dinheiro e cálculo de troco.
5. Finalizar a venda.
6. Abrir cadastro de lanches.
7. Editar ou cadastrar produto.
8. Desativar produto e mostrar que ele não aparece mais no PDV.
9. Mostrar o DER ou as tabelas no banco local.

## Slide 9 - Validação e conclusão

Validações realizadas:

- build do projeto com `npm run build`;
- schema relacional com dados iniciais;
- cadastro e edição de produtos;
- ativação e desativação de produtos;
- venda com dinheiro, cartão e PIX;
- persistência em `venda` e `item_venda`.

Conclusão:

O projeto entrega um fluxo completo de cadastro e venda, integrando interface, API e banco de dados relacional.

## Slide 10 - Melhorias futuras

Possíveis evoluções:

- controle de estoque;
- relatório de vendas por período;
- autenticação de operadores;
- impressão de comprovante;
- cancelamento de venda;
- dashboard financeiro.

## Divisão sugerida da fala

Pessoa 1:

- apresenta o problema, objetivo e tecnologias.

Pessoa 2:

- explica o banco, DER, tabelas e API.

Pessoa 3:

- demonstra frontend, cadastro, PDV e fechamento da venda.

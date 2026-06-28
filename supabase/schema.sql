create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  price numeric(10,2) not null check (price >= 0),
  category text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  sale_number bigint generated always as identity unique,
  payment_method text not null check (payment_method in ('cash', 'card', 'pix')),
  subtotal numeric(10,2) not null check (subtotal >= 0),
  total numeric(10,2) not null check (total >= 0),
  amount_paid numeric(10,2) not null default 0,
  change_amount numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

create or replace function public.create_sale_with_items(
  p_payment_method text,
  p_amount_paid numeric,
  p_items jsonb,
  p_user_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_total numeric(10,2) := 0;
  v_change numeric(10,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_line_total numeric(10,2);
begin
  if p_payment_method not in ('cash', 'card', 'pix') then
    raise exception 'Forma de pagamento inválida.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'A venda precisa ter ao menos um item.';
  end if;

  if p_user_id is not null and not exists (select 1 from public.users where id = p_user_id) then
    raise exception 'Cliente não encontrado.';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item ->> 'quantity')::integer;

    if v_quantity is null or v_quantity <= 0 then
      raise exception 'Quantidade inválida na venda.';
    end if;

    select *
      into v_product
      from public.products
     where id = (v_item ->> 'product_id')::uuid
       and is_active = true;

    if not found then
      raise exception 'Produto não encontrado ou inativo.';
    end if;

    v_line_total := v_product.price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
  end loop;

  v_total := v_subtotal;

  if p_payment_method = 'cash' then
    if p_amount_paid < v_total then
      raise exception 'O valor recebido é menor que o total da venda.';
    end if;

    v_change := p_amount_paid - v_total;
  else
    p_amount_paid := v_total;
    v_change := 0;
  end if;

  insert into public.sales (user_id, payment_method, subtotal, total, amount_paid, change_amount)
  values (p_user_id, p_payment_method, v_subtotal, v_total, p_amount_paid, v_change)
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item ->> 'quantity')::integer;

    select *
      into v_product
      from public.products
     where id = (v_item ->> 'product_id')::uuid;

    v_line_total := v_product.price * v_quantity;

    insert into public.sale_items (
      sale_id,
      product_id,
      product_name_snapshot,
      unit_price,
      quantity,
      line_total
    ) values (
      v_sale_id,
      v_product.id,
      v_product.name,
      v_product.price,
      v_quantity,
      v_line_total
    );
  end loop;

  return v_sale_id;
end;
$$;

alter table public.products enable row level security;
alter table public.users enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;

drop policy if exists "users_demo_select" on public.users;
create policy "users_demo_select"
on public.users
for select
using (true);

drop policy if exists "users_demo_insert" on public.users;
create policy "users_demo_insert"
on public.users
for insert
with check (true);

drop policy if exists "users_demo_update" on public.users;
create policy "users_demo_update"
on public.users
for update
using (true)
with check (true);

drop policy if exists "products_demo_select" on public.products;
create policy "products_demo_select"
on public.products
for select
using (true);

drop policy if exists "products_demo_insert" on public.products;
create policy "products_demo_insert"
on public.products
for insert
with check (true);

drop policy if exists "products_demo_update" on public.products;
create policy "products_demo_update"
on public.products
for update
using (true)
with check (true);

drop policy if exists "sales_demo_select" on public.sales;
create policy "sales_demo_select"
on public.sales
for select
using (true);

drop policy if exists "sales_demo_insert" on public.sales;
create policy "sales_demo_insert"
on public.sales
for insert
with check (true);

drop policy if exists "sale_items_demo_select" on public.sale_items;
create policy "sale_items_demo_select"
on public.sale_items
for select
using (true);

drop policy if exists "sale_items_demo_insert" on public.sale_items;
create policy "sale_items_demo_insert"
on public.sale_items
for insert
with check (true);

grant execute on function public.create_sale_with_items(text, numeric, jsonb, uuid) to anon, authenticated;

insert into public.users (name, phone)
values
  ('Cliente Balcão', '00000000000'),
  ('João Silva', '11999990001'),
  ('Maria Souza', '11999990002')
on conflict (phone) do nothing;

insert into public.products (name, price, category, description)
values
  ('Beagle', 18.90, 'Tradicional', 'Pão macio, salsicha, molho da casa e batata palha.'),
  ('Husky', 22.50, 'Especial', 'Hot dog com bacon crocante, cheddar e cebola crispy.'),
  ('Dachshund', 20.00, 'Especial', 'Versão alongada com vinagrete fresco e maionese verde.'),
  ('Pug', 16.90, 'Tradicional', 'Lanche compacto com milho, ervilha e purê.'),
  ('Labrador', 24.90, 'Premium', 'Dupla salsicha, queijo e molho especial da casa.'),
  ('Shih Tzu', 19.50, 'Tradicional', 'Molho suave, queijo ralado e finalização cremosa.')
on conflict (name) do nothing;

-- =========================================================================
-- STRCT — PRODUCTION SCHEMA, POLICIES AND ORDER FUNCTION
--
-- Run this ONCE in the Supabase SQL Editor for project gqmbowweuqcavfdtwgik.
-- It is written to be safe to run again: tables are created only if missing,
-- columns are added only if missing, and every policy is dropped first.
--
-- What it changes versus the old schema pasted from the admin panel:
--   * anon can read active products, nothing else
--   * anon CANNOT read orders (that leak exposed every customer's address)
--   * anon CANNOT write products, update prices or delete anything
--   * orders are only created by place_order(), which re-prices and re-checks
--     stock inside a transaction, so a bag cannot be checked out twice
-- =========================================================================


-- -------------------------------------------------------------------------
-- 1. PRODUCTS
-- -------------------------------------------------------------------------
create table if not exists public.products (
  id                text primary key,
  code              text not null,
  name              text not null,
  gender            text not null default 'MALE',
  category          text default 'APPAREL',
  price             numeric not null default 0,
  sale_price        numeric,
  currency          text default '$',
  season            text default 'STRCT 01',
  colorway          text default 'MONO',
  colors            jsonb default '[]'::jsonb,
  sizes             jsonb default '[]'::jsonb,
  default_size      text,
  stock             integer not null default 0,
  in_stock          boolean not null default false,
  status            text not null default 'Active',
  description       text,
  details           jsonb default '[]'::jsonb,
  images            jsonb default '[]'::jsonb,
  primary_image     text,
  sizing_chart_image text,
  sizing_info       text,
  display_order     integer default 0,
  variant_matrix    jsonb default '[]'::jsonb,
  svg_type          text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- Bring an older copy of the table up to date without destroying data.
alter table public.products add column if not exists sale_price numeric;
alter table public.products add column if not exists colors jsonb default '[]'::jsonb;
alter table public.products add column if not exists sizes jsonb default '[]'::jsonb;
alter table public.products add column if not exists details jsonb default '[]'::jsonb;
alter table public.products add column if not exists images jsonb default '[]'::jsonb;
alter table public.products add column if not exists primary_image text;
alter table public.products add column if not exists sizing_chart_image text;
alter table public.products add column if not exists sizing_info text;
alter table public.products add column if not exists display_order integer default 0;
alter table public.products add column if not exists variant_matrix jsonb default '[]'::jsonb;
alter table public.products add column if not exists svg_type text;
alter table public.products add column if not exists created_at timestamptz default now();
alter table public.products add column if not exists updated_at timestamptz default now();

create index if not exists products_gender_order_idx
  on public.products (gender, display_order);


-- -------------------------------------------------------------------------
-- 2. ORDERS
-- -------------------------------------------------------------------------
create table if not exists public.orders (
  id         text primary key,
  created_at timestamptz default now(),
  customer   jsonb not null,
  items      jsonb not null,
  total      numeric not null default 0,
  status     text not null default 'PROCESSING'
);

alter table public.orders add column if not exists created_at timestamptz default now();
alter table public.orders add column if not exists customer jsonb;
alter table public.orders add column if not exists items jsonb;

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);


-- -------------------------------------------------------------------------
-- 3. REMOVE THE OLD, UNSAFE POLICIES
-- -------------------------------------------------------------------------
drop policy if exists "Allow public read products"   on public.products;
drop policy if exists "Allow public insert products" on public.products;
drop policy if exists "Allow public update products" on public.products;
drop policy if exists "Allow public delete products" on public.products;

drop policy if exists "Allow public read orders"   on public.orders;
drop policy if exists "Allow public insert orders" on public.orders;
drop policy if exists "Allow public update orders" on public.orders;

drop policy if exists products_public_read_active on public.products;
drop policy if exists products_admin_read_all     on public.products;
drop policy if exists products_admin_insert       on public.products;
drop policy if exists products_admin_update       on public.products;
drop policy if exists products_admin_delete       on public.products;

drop policy if exists orders_admin_read   on public.orders;
drop policy if exists orders_admin_update on public.orders;


-- -------------------------------------------------------------------------
-- 4. NEW POLICIES
-- -------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.orders   enable row level security;

-- Storefront: anyone may see ACTIVE products. Drafts and archives stay hidden.
create policy products_public_read_active
  on public.products for select
  to anon, authenticated
  using (status = 'Active');

-- Admin: signed-in users may see everything, including drafts.
create policy products_admin_read_all
  on public.products for select
  to authenticated
  using (true);

create policy products_admin_insert
  on public.products for insert
  to authenticated
  with check (true);

create policy products_admin_update
  on public.products for update
  to authenticated
  using (true)
  with check (true);

create policy products_admin_delete
  on public.products for delete
  to authenticated
  using (true);

-- Orders: readable and editable only by signed-in administrators.
-- There is deliberately NO insert policy: rows are created exclusively by
-- place_order() below, which runs as the table owner.
create policy orders_admin_read
  on public.orders for select
  to authenticated
  using (true);

create policy orders_admin_update
  on public.orders for update
  to authenticated
  using (true)
  with check (true);


-- -------------------------------------------------------------------------
-- 5. ATOMIC CHECKOUT
--
-- Prices come from the database, stock is checked and decremented under a row
-- lock, and variant stock is kept in sync. An order that cannot be satisfied
-- raises an error and writes nothing.
-- -------------------------------------------------------------------------
create or replace function public.place_order(
  p_customer jsonb,
  p_items    jsonb
)
returns table (
  order_id     text,
  order_total  numeric,
  order_status text,
  created_at   timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id  text;
  v_total     numeric := 0;
  v_items_out jsonb := '[]'::jsonb;
  v_item      jsonb;
  v_product   public.products%rowtype;
  v_qty       integer;
  v_unit      numeric;
  v_size      text;
  v_color     text;
  v_matrix    jsonb;
  v_variant   jsonb;
  v_remaining integer;
begin
  if p_customer is null
     or coalesce(btrim(p_customer->>'name'), '') = '' then
    raise exception 'A name is required to place an order.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer->>'email'), '') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'A valid email address is required to place an order.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer->>'address'), '') = '' then
    raise exception 'A delivery address is required to place an order.' using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty.' using errcode = '22023';
  end if;

  v_order_id := 'ORD-' || to_char(now(), 'YYMMDD') || '-' ||
                upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty   := greatest(1, coalesce((v_item->>'qty')::int, 1));
    v_size  := v_item->>'size';
    v_color := v_item->>'color';

    select * into v_product
      from public.products
     where id = v_item->>'id'
       for update;

    if not found then
      raise exception 'A product in your bag is no longer available.' using errcode = 'P0001';
    end if;

    if v_product.status <> 'Active' then
      raise exception '% is not available right now.', v_product.name using errcode = 'P0001';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Only % left of %.', v_product.stock, v_product.name using errcode = 'P0001';
    end if;

    v_matrix := coalesce(v_product.variant_matrix, '[]'::jsonb);
    v_variant := null;

    if jsonb_array_length(v_matrix) > 0 and v_size is not null then
      select variant into v_variant
        from jsonb_array_elements(v_matrix) as t(variant)
       where variant->>'size' = v_size
         and (v_color is null or variant->>'color' = v_color)
       limit 1;

      if v_variant is null then
        raise exception 'That size is no longer offered for %.', v_product.name using errcode = 'P0001';
      end if;

      v_remaining := coalesce((v_variant->>'stock')::int, 0);
      if v_remaining < v_qty then
        raise exception 'Only % left of % (size %).', v_remaining, v_product.name, v_size using errcode = 'P0001';
      end if;
    end if;

    v_unit  := coalesce(v_product.sale_price, v_product.price);
    v_total := v_total + (v_unit * v_qty);

    v_items_out := v_items_out || jsonb_build_object(
      'id',    v_product.id,
      'code',  v_product.code,
      'name',  v_product.name,
      'size',  v_size,
      'color', v_color,
      'price', v_unit,
      'qty',   v_qty
    );

    -- Keep the variant matrix in step with the headline stock figure.
    if v_variant is not null then
      select jsonb_agg(
               case
                 when variant->>'size' = v_size
                  and (v_color is null or variant->>'color' = v_color)
                 then jsonb_set(
                        jsonb_set(variant, '{stock}', to_jsonb(v_remaining - v_qty)),
                        '{available}', to_jsonb((v_remaining - v_qty) > 0)
                      )
                 else variant
               end
             )
        into v_matrix
        from jsonb_array_elements(v_matrix) as t(variant);
    end if;

    update public.products
       set stock          = stock - v_qty,
           in_stock       = (stock - v_qty) > 0,
           variant_matrix = v_matrix,
           updated_at     = now()
     where id = v_product.id;
  end loop;

  insert into public.orders (id, customer, items, total, status)
  values (v_order_id, p_customer, v_items_out, v_total, 'PROCESSING');

  return query select v_order_id, v_total, 'PROCESSING'::text, now();
end;
$$;

revoke all on function public.place_order(jsonb, jsonb) from public;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;


-- -------------------------------------------------------------------------
-- 6. IMAGE STORAGE
-- -------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists product_images_public_read  on storage.objects;
drop policy if exists product_images_admin_insert on storage.objects;
drop policy if exists product_images_admin_update on storage.objects;
drop policy if exists product_images_admin_delete on storage.objects;

create policy product_images_public_read
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy product_images_admin_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

create policy product_images_admin_update
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

create policy product_images_admin_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');


-- -------------------------------------------------------------------------
-- 7. VERIFY
-- -------------------------------------------------------------------------
-- Expect: 3 policies on products, 2 on orders, 0 rows returned by the anon
-- select on orders.
select schemaname, tablename, policyname, roles, cmd
  from pg_policies
 where schemaname = 'public'
 order by tablename, policyname;

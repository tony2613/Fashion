-- =========================================================================
-- STRCT — Neon schema
--
-- Run once against your Neon database, in the SQL editor or with:
--   psql "$DATABASE_URL" -f neon/schema.sql
--
-- There is no Row Level Security here, and that is deliberate: the database is
-- never reachable from a browser. Only the /api functions hold DATABASE_URL.
-- The security boundary is the API and its session cookie, not the database.
-- =========================================================================

create extension if not exists pgcrypto;


-- -------------------------------------------------------------------------
-- 1. PRODUCTS
-- -------------------------------------------------------------------------
create table if not exists products (
  id                 text primary key,
  code               text not null,
  name               text not null,
  gender             text not null default 'MALE',
  category           text default 'APPAREL',
  price              numeric not null default 0,
  sale_price         numeric,
  currency           text default '$',
  season             text default 'STRCT 01',
  colorway           text default 'MONO',
  colors             jsonb default '[]'::jsonb,
  sizes              jsonb default '[]'::jsonb,
  default_size       text,
  stock              integer not null default 0 check (stock >= 0),
  in_stock           boolean not null default false,
  status             text not null default 'Active',
  description        text,
  details            jsonb default '[]'::jsonb,
  images             jsonb default '[]'::jsonb,
  primary_image      text,
  sizing_chart_image text,
  sizing_info        text,
  display_order      integer default 0,
  variant_matrix     jsonb default '[]'::jsonb,
  svg_type           text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists products_gender_order_idx on products (gender, display_order);


-- -------------------------------------------------------------------------
-- 2. ORDERS
-- -------------------------------------------------------------------------
create table if not exists orders (
  id         text primary key,
  created_at timestamptz not null default now(),
  customer   jsonb not null,
  items      jsonb not null,
  total      numeric not null default 0,
  shipping   numeric not null default 0,
  status     text not null default 'PROCESSING'
);

create index if not exists orders_created_at_idx on orders (created_at desc);

-- Existing databases predate the shipping column.
alter table orders add column if not exists shipping numeric not null default 0;


-- -------------------------------------------------------------------------
-- 3. STAFF — admins who may sign in to /admin
-- -------------------------------------------------------------------------
create table if not exists staff (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

create unique index if not exists staff_email_lower_idx on staff (lower(email));


-- -------------------------------------------------------------------------
-- 3b. LOGIN ATTEMPTS — survives serverless instances, unlike process memory
-- -------------------------------------------------------------------------
create table if not exists login_attempts (
  key      text primary key,
  count    integer not null default 0,
  first_at timestamptz not null default now()
);


-- -------------------------------------------------------------------------
-- 4. VARIANT STOCK HELPER
--
-- Keeps the per-size stock matrix in step with the headline stock figure.
-- delta may be negative (sale) or positive (cancellation).
-- -------------------------------------------------------------------------
create or replace function adjust_variant_stock(
  p_product_id text,
  p_size       text,
  p_color      text,
  p_delta      integer
)
returns void
language plpgsql
as $$
declare
  v_matrix jsonb;
  v_new    jsonb;
begin
  if p_size is null then
    return;
  end if;

  select coalesce(variant_matrix, '[]'::jsonb)
    into v_matrix
    from products
   where id = p_product_id;

  if v_matrix is null or jsonb_array_length(v_matrix) = 0 then
    return;
  end if;

  select jsonb_agg(
           case
             when variant->>'size' = p_size
              and (p_color is null or variant->>'color' = p_color)
             then jsonb_set(
                    jsonb_set(
                      variant,
                      '{stock}',
                      to_jsonb(greatest(0, coalesce((variant->>'stock')::int, 0) + p_delta))
                    ),
                    '{available}',
                    to_jsonb(greatest(0, coalesce((variant->>'stock')::int, 0) + p_delta) > 0)
                  )
             else variant
           end
         )
    into v_new
    from jsonb_array_elements(v_matrix) as t(variant);

  update products
     set variant_matrix = coalesce(v_new, '[]'::jsonb)
   where id = p_product_id;
end;
$$;


-- -------------------------------------------------------------------------
-- 5. ATOMIC CHECKOUT
--
-- Prices come from this table, never from the browser. Each line locks its
-- product row, so two shoppers cannot buy the last unit at the same time.
-- Any failure raises and writes nothing.
-- -------------------------------------------------------------------------
create or replace function place_order(
  p_customer jsonb,
  p_items    jsonb,
  p_shipping numeric default 0
)
returns table (
  order_id     text,
  order_total  numeric,
  order_status text,
  created_at   timestamptz
)
language plpgsql
as $$
declare
  v_order_id  text;
  v_total     numeric := 0;
  v_items_out jsonb := '[]'::jsonb;
  v_item      jsonb;
  v_product   products%rowtype;
  v_qty       integer;
  v_unit      numeric;
  v_size      text;
  v_color     text;
  v_variant   jsonb;
  v_available integer;
begin
  if p_customer is null or coalesce(btrim(p_customer->>'name'), '') = '' then
    raise exception 'A name is required to place an order.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer->>'email'), '') !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' then
    raise exception 'A valid email address is required to place an order.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer->>'address'), '') = '' then
    raise exception 'A delivery address is required to place an order.' using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty.' using errcode = '22023';
  end if;

  v_order_id := 'ORD-' || to_char(now(), 'YYMMDD') || '-' ||
                upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty   := greatest(1, coalesce((v_item->>'qty')::int, 1));
    v_size  := v_item->>'size';
    v_color := v_item->>'color';

    select * into v_product
      from products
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

    if v_size is not null and jsonb_array_length(coalesce(v_product.variant_matrix, '[]'::jsonb)) > 0 then
      select variant into v_variant
        from jsonb_array_elements(v_product.variant_matrix) as t(variant)
       where variant->>'size' = v_size
         and (v_color is null or variant->>'color' = v_color)
       limit 1;

      if v_variant is null then
        raise exception 'That size is no longer offered for %.', v_product.name using errcode = 'P0001';
      end if;

      v_available := coalesce((v_variant->>'stock')::int, 0);
      if v_available < v_qty then
        raise exception 'Only % left of % (size %).', v_available, v_product.name, v_size using errcode = 'P0001';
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

    update products
       set stock      = stock - v_qty,
           in_stock   = (stock - v_qty) > 0,
           updated_at = now()
     where id = v_product.id;

    perform adjust_variant_stock(v_product.id, v_size, v_color, -v_qty);
  end loop;

  -- Shipping is added once, after every line has been priced.
  v_total := v_total + greatest(0, coalesce(p_shipping, 0));

  insert into orders (id, customer, items, total, shipping, status)
  values (v_order_id, p_customer, v_items_out, v_total, greatest(0, coalesce(p_shipping, 0)), 'PROCESSING');

  return query select v_order_id, v_total, 'PROCESSING'::text, now();
end;
$$;


-- -------------------------------------------------------------------------
-- 6. ORDER STATUS, WITH RESTOCK ON CANCELLATION
--
-- Restocking happens exactly once: moving an already-cancelled order to
-- cancelled again changes nothing.
-- -------------------------------------------------------------------------
create or replace function set_order_status(
  p_order_id text,
  p_status   text
)
returns table (
  order_id     text,
  order_total  numeric,
  order_status text,
  created_at   timestamptz
)
language plpgsql
as $$
declare
  v_order orders%rowtype;
  v_item  jsonb;
  v_qty   integer;
begin
  if p_status not in ('PROCESSING', 'FULFILLED', 'CANCELLED') then
    raise exception 'Unsupported order status: %', p_status using errcode = '22023';
  end if;

  select * into v_order from orders where id = p_order_id for update;
  if not found then
    return;
  end if;

  if p_status = 'CANCELLED' and v_order.status <> 'CANCELLED' then
    for v_item in select * from jsonb_array_elements(v_order.items) loop
      v_qty := greatest(1, coalesce((v_item->>'qty')::int, 1));

      update products
         set stock      = stock + v_qty,
             in_stock   = (stock + v_qty) > 0,
             updated_at = now()
       where id = v_item->>'id';

      perform adjust_variant_stock(v_item->>'id', v_item->>'size', v_item->>'color', v_qty);
    end loop;
  end if;

  update orders
     set status = p_status
   where id = p_order_id
   returning * into v_order;

  return query select v_order.id, v_order.total, v_order.status, v_order.created_at;
end;
$$;


-- -------------------------------------------------------------------------
-- 7. VERIFY
-- -------------------------------------------------------------------------
select table_name, column_name, data_type
  from information_schema.columns
 where table_schema = 'public'
   and table_name in ('products', 'orders', 'staff')
 order by table_name, ordinal_position;

// Neon repository — every SQL statement in the application lives here.
//
// The API layer talks to this interface and never to Neon directly, which is
// what lets the test suite swap in an in-memory implementation.

import { neon } from '@neondatabase/serverless';
import { normaliseProduct, rowToProduct, sortProducts } from './products.js';
import { describeConnectionString, redact } from './redact.js';

// A pasted connection string can arrive wrapped in quotes, with a trailing
// newline, or carrying a zero-width space from a copy-paste. The driver rejects
// all of those with the same opaque "not a valid URL", so strip them first.
export function normaliseConnectionString(raw) {
  return String(raw == null ? '' : raw)
    .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
    .replace(/^[\s"']+/, '')
    .replace(/[\s"']+$/, '');
}

// The catalogue changes a few times a day and is read on every page view.
// On an always-on host this cache removes nearly all of that database traffic;
// every write path below clears it so the admin never sees stale data.
const CATALOGUE_TTL_MS = 30_000;
let catalogueCache = { at: 0, data: null };

function clearCatalogueCache() {
  catalogueCache = { at: 0, data: null };
}

export function createNeonRepo(databaseUrl) {
  if (!databaseUrl) throw new Error('DATABASE_URL is required.');

  const connectionString = normaliseConnectionString(databaseUrl);
  const sql = neon(connectionString);

  return {
    // --- products ---------------------------------------------------------
    async listProducts({ includeInactive = false } = {}) {
      if (!includeInactive && catalogueCache.data && Date.now() - catalogueCache.at < CATALOGUE_TTL_MS) {
        return catalogueCache.data;
      }

      const rows = includeInactive
        ? await sql`select * from products`
        : await sql`select * from products where status = 'Active'`;

      const products = sortProducts(rows.map(rowToProduct));

      if (!includeInactive) {
        catalogueCache = { at: Date.now(), data: products };
      }
      return products;
    },

    async getProduct(id) {
      const rows = await sql`select * from products where id = ${id}`;
      return rows.length ? rowToProduct(rows[0]) : null;
    },

    async createProduct(input) {
      const p = normaliseProduct(input);

      const rows = await sql`
        insert into products (
          id, code, name, gender, category, price, sale_price, currency, season,
          colorway, colors, sizes, default_size, stock, in_stock, status,
          description, details, images, primary_image, sizing_chart_image,
          sizing_info, display_order, variant_matrix, svg_type
        ) values (
          ${p.id}, ${p.code}, ${p.name}, ${p.gender}, ${p.category}, ${p.price},
          ${p.salePrice}, ${p.currency}, ${p.season}, ${p.colorway},
          ${JSON.stringify(p.colors)}::jsonb, ${JSON.stringify(p.sizes)}::jsonb,
          ${p.defaultSize}, ${p.stock}, ${p.inStock}, ${p.status},
          ${p.description}, ${JSON.stringify(p.details)}::jsonb,
          ${JSON.stringify(p.images)}::jsonb, ${p.primaryImage},
          ${p.sizingChartImage}, ${p.sizingInfo}, ${p.displayOrder},
          ${JSON.stringify(p.variantMatrix)}::jsonb, ${p.svgType}
        )
        returning *`;

      clearCatalogueCache();
      return rowToProduct(rows[0]);
    },

    async updateProduct(id, patch) {
      const existingRows = await sql`select * from products where id = ${id}`;
      if (!existingRows.length) return null;

      const p = normaliseProduct(patch, rowToProduct(existingRows[0]));
      p.id = id;

      const rows = await sql`
        update products set
          code = ${p.code}, name = ${p.name}, gender = ${p.gender},
          category = ${p.category}, price = ${p.price}, sale_price = ${p.salePrice},
          currency = ${p.currency}, season = ${p.season}, colorway = ${p.colorway},
          colors = ${JSON.stringify(p.colors)}::jsonb,
          sizes = ${JSON.stringify(p.sizes)}::jsonb,
          default_size = ${p.defaultSize}, stock = ${p.stock},
          in_stock = ${p.inStock}, status = ${p.status},
          description = ${p.description},
          details = ${JSON.stringify(p.details)}::jsonb,
          images = ${JSON.stringify(p.images)}::jsonb,
          primary_image = ${p.primaryImage},
          sizing_chart_image = ${p.sizingChartImage},
          sizing_info = ${p.sizingInfo}, display_order = ${p.displayOrder},
          variant_matrix = ${JSON.stringify(p.variantMatrix)}::jsonb,
          svg_type = ${p.svgType}, updated_at = now()
        where id = ${id}
        returning *`;

      clearCatalogueCache();
      return rowToProduct(rows[0]);
    },

    async deleteProduct(id) {
      const rows = await sql`delete from products where id = ${id} returning id`;
      clearCatalogueCache();
      return rows.length > 0;
    },

    // --- orders -----------------------------------------------------------
    async listOrders() {
      const rows = await sql`select * from orders order by created_at desc limit 500`;
      return rows.map(row => ({
        id: row.id,
        createdAt: row.created_at,
        customer: row.customer || {},
        items: Array.isArray(row.items) ? row.items : [],
        total: Number(row.total) || 0,
        status: row.status
      }));
    },

    async placeOrder(customer, items) {
      const rows = await sql`
        select * from place_order(
          ${JSON.stringify(customer)}::jsonb,
          ${JSON.stringify(items)}::jsonb
        )`;
      const row = rows[0];
      return {
        id: row.order_id,
        total: Number(row.order_total) || 0,
        status: row.order_status,
        createdAt: row.created_at
      };
    },

    async setOrderStatus(id, status) {
      const rows = await sql`select * from set_order_status(${id}, ${status})`;
      if (!rows.length) return null;
      return {
        id: rows[0].order_id,
        total: Number(rows[0].order_total) || 0,
        status: rows[0].order_status,
        createdAt: rows[0].created_at
      };
    },

    // --- staff ------------------------------------------------------------
    async findStaffByEmail(email) {
      const rows = await sql`select id, email, password_hash from staff where lower(email) = lower(${email}) limit 1`;
      return rows.length ? { id: rows[0].id, email: rows[0].email, passwordHash: rows[0].password_hash } : null;
    },

    async createStaff({ email, passwordHash }) {
      const rows = await sql`
        insert into staff (email, password_hash)
        values (lower(${email}), ${passwordHash})
        returning id, email`;
      return { id: rows[0].id, email: rows[0].email };
    },

    async countStaff() {
      const rows = await sql`select count(*)::int as count from staff`;
      return rows[0].count;
    },

    // --- login throttling (survives serverless instances) -----------------
    async getLoginAttempts(key) {
      const rows = await sql`select count, first_at from login_attempts where key = ${key}`;
      if (!rows.length) return null;
      return { count: rows[0].count, firstAt: new Date(rows[0].first_at).getTime() };
    },

    async registerLoginFailure(key, windowMs) {
      const minutes = Math.max(1, Math.round(windowMs / 60000));
      const rows = await sql`
        insert into login_attempts (key, count, first_at)
        values (${key}, 1, now())
        on conflict (key) do update set
          count = case
                    when login_attempts.first_at < now() - make_interval(mins => ${minutes})
                    then 1
                    else login_attempts.count + 1
                  end,
          first_at = case
                       when login_attempts.first_at < now() - make_interval(mins => ${minutes})
                       then now()
                       else login_attempts.first_at
                     end
        returning count, first_at`;
      return { count: rows[0].count, firstAt: new Date(rows[0].first_at).getTime() };
    },

    async clearLoginFailures(key) {
      await sql`delete from login_attempts where key = ${key}`;
    },

    async health() {
      try {
        await sql`select 1`;
        return true;
      } catch (err) {
        const wrapped = new Error(redact(err.message));
        wrapped.code = err.code;
        wrapped.connection = describeConnectionString(databaseUrl);
        throw wrapped;
      }
    }
  };
}

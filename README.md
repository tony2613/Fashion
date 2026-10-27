# STRCT Storefront

A static storefront and admin dashboard, backed by **Neon Postgres** through a
small JSON API that runs on Vercel.

```
browser  ──►  /api/*  (Vercel functions)  ──►  Neon Postgres
   │             │
   │             └── holds DATABASE_URL, signs session cookies
   └── static HTML/CSS/JS, no database credentials at all
```

- `/` — storefront (`index.html`, `public/app.js`)
- `/admin` — admin dashboard (`admin.html`, `public/admin.js`)
- `public/storeService.js` — the only file in the browser that talks to the API
- `api/` — the API; see `api/_lib/app.js` for routes and `api/_lib/repo.js` for every SQL statement

## Why there is a server

A browser cannot hold a Postgres connection string — anyone could read it and
have full write access to your data. So the database lives behind `/api`, and
the browser only ever sees JSON. Sessions are an HttpOnly cookie signed with
`SESSION_SECRET`.

That server is also where Stripe webhooks and order emails will go.

## Local development

```bash
npm install
npm run dev      # http://localhost:8787 — in-memory data, no database needed
npm test         # 33 API checks: auth, pricing, stock, cancellation
npm run lint
npm run build    # static output in dist/
npm run check    # lint + test + build
```

`npm run dev` seeds a few products and one admin:

- `owner@strct.local` / `strct-dev-password`
- Override with `STRCT_DEV_EMAIL` and `STRCT_DEV_PASSWORD`.

Set `DATABASE_URL` before `npm run dev` to run against Neon instead of memory.

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Neon pooled connection string (`postgresql://...?sslmode=require`) |
| `SESSION_SECRET` | yes | Signs admin session cookies. `openssl rand -base64 32`. Changing it signs everyone out. |
| `STRCT_ADMIN_EMAIL` | first run | Creates the first admin on first sign-in |
| `STRCT_ADMIN_PASSWORD` | first run | Password for that account (8+ characters) |

The two `STRCT_ADMIN_*` variables are only used while the `staff` table is
empty. Remove them once you have signed in.

## First-time setup

1. Create a Neon project and copy the **pooled** connection string.
2. Run the schema once:

   ```bash
   psql "$DATABASE_URL" -f neon/schema.sql
   ```

3. Add `DATABASE_URL`, `SESSION_SECRET` and the two `STRCT_ADMIN_*` values in
   Vercel → Settings → Environment Variables.
4. Deploy, open `/admin`, and sign in with the bootstrap account.
5. Remove `STRCT_ADMIN_EMAIL` and `STRCT_ADMIN_PASSWORD`, then redeploy.

## How the money-critical paths work

- **Checkout** calls `place_order()` in Postgres. It re-prices every line from
  the database, locks each product row, and refuses the order if any size
  cannot be satisfied. The browser cannot send a price.
- **Cancelling** an order restocks it exactly once, via `set_order_status()`.
- **Admin writes** require a signed session cookie; the API checks it before
  every mutation.
- **Image uploads** are not wired to storage yet. The endpoint says so instead
  of failing silently; the admin form accepts an image URL in the meantime.

## Still outstanding before launch

- **Payments.** Checkout records an order; it does not take money.
- **Object storage** for product image uploads (R2, S3 or Vercel Blob).
- **Order confirmation email.**
- **Legal pages** — Terms, Privacy, Returns, Shipping.

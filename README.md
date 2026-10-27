# STRCT Storefront

Static multi-page storefront and admin dashboard, built with Vite and backed by Supabase.

- `/` — storefront (`index.html`, `public/app.js`)
- `/admin` — admin dashboard (`admin.html`, `public/admin.js`)
- `public/storeService.js` — the only module that talks to the database

## How the build works

`index.html` and `admin.html` are the two Vite entry points. The three scripts
live in `public/` on purpose: they are classic scripts that register their
handlers on `window` so the inline `onclick` attributes in the HTML keep
working, and Vite only bundles `<script type="module">`. Anything in `public/`
is copied verbatim into `dist/`, so `dist/app.js`, `dist/admin.js` and
`dist/storeService.js` exist after a build.

This is also the check that matters most: **if those three files are missing
from `dist/`, the site is serving HTML with no JavaScript.** The previous
configuration did exactly that.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/
npm run preview  # serves dist/
npm run lint
```

## Two modes

`storeService` reports its mode, and the UI reflects it honestly:

| Mode | When | Behaviour |
|---|---|---|
| `cloud` | Supabase URL + anon key present and the SDK loaded | Everything reads and writes Postgres. RLS decides what the signed-in user may do. |
| `local` | No Supabase | Data lives in this browser only. **Demo mode** — changes do not reach anyone else. |

There is no longer a silent fallback from an empty database to a seeded
catalogue. An empty catalogue renders as empty.

## First-time setup

1. **Run the migration.** Open the Supabase SQL Editor and run
   [`supabase/schema.sql`](supabase/schema.sql) top to bottom. It creates the
   tables, drops the old public policies, creates the new ones, adds the
   `place_order()` function and creates the `product-images` storage bucket.
2. **Create an admin user.** Supabase → Authentication → Users → Add user.
   Use a real email and password; that is what `/admin` now signs in with.
   The old 4-digit PIN is gone.
3. **Deploy.** Vercel builds with `npm run build` and serves `dist/`
   (`vercel.json` sets this explicitly). `/admin` rewrites to `admin.html`.

## Security model

- The anon key in `storeService.js` is public by design. All protection comes
  from RLS, which is why the policies in `supabase/schema.sql` matter.
- Anonymous visitors may `SELECT` active products and nothing else. They cannot
  read orders, write products, change prices or delete rows.
- Orders are created only by `place_order()`, which runs as the table owner,
  re-prices every line from the database, checks and decrements stock under a
  row lock, and writes nothing if any line cannot be satisfied.
- Admin writes require a Supabase Auth session. Without one, every write
  raises an error that the dashboard displays.

## Still outstanding before launch

- **Payments.** Checkout records an order; it does not take money. A provider
  (Stripe, Razorpay, etc.) still has to be chosen and wired in.
- **Legal pages.** Terms, Privacy, Returns and Shipping currently point at an
  in-page anchor. The content needs the registered entity, jurisdiction and
  data-handling details before it can be written.
- **Order confirmation email.** The UI tells the customer a confirmation will
  arrive; nothing sends one yet.

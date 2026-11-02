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
| `DATABASE_URL` | yes | Neon pooled connection string. `neon deploy` writes this to `.env.local`. |
| `SESSION_SECRET` | yes | Signs admin session cookies. `openssl rand -base64 32`. Changing it signs everyone out. |
| `AWS_ACCESS_KEY_ID` | storage | Neon Object Storage credential, injected by `neon deploy` |
| `AWS_SECRET_ACCESS_KEY` | storage | Neon Object Storage secret, injected by `neon deploy` |
| `AWS_ENDPOINT_URL_S3` | storage | Branch storage endpoint (path-style, `forcePathStyle: true`) |
| `AWS_REGION` | storage | Branch region |
| `NEON_FUNCTION_HELLO_BASE_URL` | functions | URL of the deployed `hello` function, used by the service probe |
| `NEON_REALTIME_URL` | realtime | Realtime endpoint for this branch |
| `STRCT_ADMIN_EMAIL` | first run | Creates the first admin on first sign-in |
| `STRCT_ADMIN_PASSWORD` | first run | Password for that account (8+ characters) |

The `AWS_*` and `NEON_*` values come from `neon deploy`; do not hand-write them.
The two `STRCT_ADMIN_*` variables are only used while the `staff` table is
empty. Remove them once you have signed in.

## First-time setup

Infrastructure is declared in `neon.ts` and applied with the Neon CLI.

```bash
npm i -g neon                 # CLI
neon login                    # browser sign-in, once
neon init -y --agent antigravity \
  --org-id <org-id> --project-id <project-id> --branch production \
  --services postgres --services auth --services object-storage \
  --services functions --services realtime
neon deploy                   # provisions services, writes .env.local
```

Then apply the schema and add the secrets Neon does not manage:

```bash
npm install
node --env-file=.env.local scripts/apply-schema.mjs   # tables + place_order()
```

In Vercel, set `DATABASE_URL`, `SESSION_SECRET` and the `AWS_*` / `NEON_*`
values from `.env.local`, plus `STRCT_ADMIN_EMAIL` / `STRCT_ADMIN_PASSWORD`
for the first sign-in. After signing in at `/admin`, delete the two
`STRCT_ADMIN_*` variables.

## How the money-critical paths work

- **Checkout** calls `place_order()` in Postgres. It re-prices every line from
  the database, locks each product row, and refuses the order if any size
  cannot be satisfied. The browser cannot send a price.
- **Cancelling** an order restocks it exactly once, via `set_order_status()`.
- **Admin writes** require a signed session cookie; the API checks it before
  every mutation.
- **Image uploads** go to Neon Object Storage over a presigned PUT: the admin
  asks the API for a URL, uploads straight to the `product-images` bucket, and
  stores the public URL on the product. The bucket is `public_read`; the
  browser never sees the storage credentials.

## Neon services in use

| Service | How it is wired |
|---|---|
| Postgres | `api/_lib/repo.js`, via `@neondatabase/serverless` (HTTP, not a pool) |
| Object Storage | `api/_lib/storage.js` — presigned PUT into `product-images` |
| Functions | `hello` deployed from `hello.ts`; `/api/admin/services` probes it |
| Realtime | provisioned and verified with `neon realtime subscribe`; the dashboard does not consume it yet |
| Auth | **provisioned but deliberately unused** — the app keeps its own scrypt session for a single admin, per the Neon auth skill's guidance not to replace working auth |

`npm run test:services` checks Postgres, storage (upload plus anonymous read)
and the function against the live branch.

## Still outstanding before launch

- **Payments.** Checkout records an order; it does not take money.
- **Object storage** for product image uploads (R2, S3 or Vercel Blob).
- **Order confirmation email.**
- **Legal pages** — Terms, Privacy, Returns, Shipping.

## Committing

Vercel only deploys commits whose author belongs to the account. This machine
injects `GIT_AUTHOR_EMAIL=zwork@local` into every shell, which overrides
`.gitconfig` and produces commits Vercel silently refuses to build.

Commit through the wrapper, which clears those variables first and verifies the
result:

```powershell
powershell -File scripts/commit.ps1 -Message "What changed" -All -Push
```

A `pre-commit` hook in `.githooks/` refuses any commit authored as `@local`, so
the mistake fails locally instead of at deploy time. Enable it once per clone:

```bash
git config core.hooksPath .githooks
```

## Deploying on Render

The app runs as one Node service: `server.mjs` serves the built site from
`dist/` and mounts the API on `/api/*`, same origin. `render.yaml` declares it
as a Starter plan in Singapore — the same region as the Neon database, which
removes the cross-region round trip on every query.

1. Render → **New** → **Blueprint** → pick this repository. It reads `render.yaml`.
2. Fill the `sync: false` variables (database, session secret, storage keys).
3. Deploy. Render builds with `npm ci && npm run build`, starts with `npm start`
   and health-checks `/api/health`.

Local check of the same production path:

```bash
npm run build
node --env-file=.env.local server.mjs   # http://localhost:8787
```

The static server sets immutable caching on `/assets/*`, revalidates HTML,
gzip-compresses text assets and serves the branded `404.html`. The catalogue is
cached in-process for 30 seconds (cleared on every admin write), so repeat page
views do not touch Postgres.

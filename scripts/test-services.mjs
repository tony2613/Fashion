// Live integration check against the real Neon branch.
//
//   node --env-file=.env.local scripts/test-services.mjs
//
// Unlike npm test (which uses an in-memory repo), this talks to the provisioned
// services: it uploads a real object, reads it back anonymously, calls the
// deployed Neon Function, and queries Postgres.

import { createStorage } from '../api/_lib/storage.js';

const results = [];
let failures = 0;

function check(name, passed, detail) {
  results.push({ name, passed: Boolean(passed), detail });
  if (!passed) failures += 1;
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${!passed && detail ? `  → ${detail}` : ''}`);
}

// The storage endpoint occasionally drops a connection on the first try from
// this network, so retry rather than reporting a false failure.
async function fetchWithRetry(url, options = {}, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fetch(url, options);
    } catch (err) {
      lastError = err;
      await new Promise(r => setTimeout(r, 750 * (i + 1)));
    }
  }
  throw lastError;
}

const env = process.env;
const required = [
  'DATABASE_URL',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_ENDPOINT_URL_S3',
  'AWS_REGION',
  'NEON_FUNCTION_HELLO_BASE_URL'
];

const missing = required.filter(k => !env[k]);
check('all service env vars are present', missing.length === 0, `missing: ${missing.join(', ')}`);

if (missing.length > 0) {
  console.log(`\n${results.length - failures}/${results.length} checks passed.`);
  process.exit(1);
}

// --- Object Storage ---------------------------------------------------------
try {
  const storage = createStorage({
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    endpoint: env.AWS_ENDPOINT_URL_S3,
    region: env.AWS_REGION
  });

  check('storage client built from injected AWS_* vars', Boolean(storage));

  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );
  const key = `healthcheck/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;

  const { uploadUrl, publicUrl } = await storage.presignUpload({ key, contentType: 'image/png' });
  check('presigned upload URL issued', typeof uploadUrl === 'string' && uploadUrl.includes('X-Amz-Signature'), uploadUrl);

  const put = await fetchWithRetry(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'image/png' },
    body: png
  });
  check('PUT to the presigned URL succeeds', put.ok, `status ${put.status}`);

  // Anonymous read: proves the bucket is public_read and the URL shape is right.
  const read = await fetchWithRetry(publicUrl);
  const bytes = await read.arrayBuffer();
  check('object is readable anonymously', read.ok, `status ${read.status} for ${publicUrl}`);
  check('bytes round-trip intact', bytes.byteLength === png.length, `${bytes.byteLength} vs ${png.length}`);
  check('served with the right content type', (read.headers.get('content-type') || '').includes('image'), read.headers.get('content-type'));
} catch (err) {
  check('object storage round trip', false, err.message);
}

// --- Neon Functions ---------------------------------------------------------
try {
  const response = await fetchWithRetry(env.NEON_FUNCTION_HELLO_BASE_URL, {
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.text();
  check('deployed function responds 200', response.ok, `status ${response.status}`);
  check('function returns its body', body.length > 5, JSON.stringify(body.slice(0, 60)));
} catch (err) {
  check('deployed function responds', false, err.message);
}

// --- Postgres ---------------------------------------------------------------
try {
  const { neon } = await import('@neondatabase/serverless');
  const sql = neon(env.DATABASE_URL);

  const tables = await sql`
    select table_name from information_schema.tables
     where table_schema = 'public' order by table_name`;
  const names = tables.map(r => r.table_name);
  check('products, orders and staff exist', ['products', 'orders', 'staff'].every(t => names.includes(t)), names.join(', '));

  const fn = await sql`
    select routine_name from information_schema.routines
     where routine_schema = 'public' and routine_name in ('place_order', 'set_order_status')`;
  check('checkout functions are installed', fn.length === 2, fn.map(r => r.routine_name).join(', '));

  const count = await sql`select count(*)::int as n from products`;
  check('products table is queryable', typeof count[0].n === 'number', `count ${count[0].n}`);
} catch (err) {
  check('postgres round trip', false, err.message);
}

console.log(`\n${results.length - failures}/${results.length} checks passed.`);
if (failures > 0) process.exit(1);

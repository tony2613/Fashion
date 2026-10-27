// Applies neon/schema.sql to the database in DATABASE_URL.
//
//   node --env-file=.env.local scripts/apply-schema.mjs
//
// node-postgres is used rather than the HTTP driver because it sends the whole
// file as one simple query, so the plpgsql bodies with $$ quoting survive
// intact. It is a dev dependency only; the app runs on @neondatabase/serverless.

import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const url = process.env.DATABASE_URL;

if (!url) {
  console.error('DATABASE_URL is not set. Run with --env-file=.env.local');
  process.exit(1);
}

const schema = await readFile(join(root, 'neon', 'schema.sql'), 'utf8');

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false }
});

try {
  await client.connect();
  await client.query(schema);

  const { rows } = await client.query(`
    select table_name
      from information_schema.tables
     where table_schema = 'public'
     order by table_name
  `);
  const functions = await client.query(`
    select routine_name
      from information_schema.routines
     where routine_schema = 'public'
     order by routine_name
  `);

  console.log('Tables:   ', rows.map(r => r.table_name).join(', ') || '(none)');
  console.log('Functions:', functions.rows.map(r => r.routine_name).join(', ') || '(none)');
  console.log('Schema applied.');
} catch (err) {
  console.error('Schema failed:', err.message);
  if (err.position) console.error('  at character', err.position);
  if (err.where) console.error('  in', err.where);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

// Local development server: static files from the repo root plus the real API
// router backed by an in-memory repository. No database required.
//
//   npm run dev   →  http://localhost:8787
//
// Set DATABASE_URL to run against Neon locally instead (`.env.local` is loaded
// automatically when you start through npm scripts).

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../api/_lib/app.js';
import { createMemoryRepo } from '../api/_lib/memory-repo.js';
import { createNeonRepo } from '../api/_lib/repo.js';
import { createStorage } from '../api/_lib/storage.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT || 8787);

const config = {
  sessionSecret: process.env.SESSION_SECRET || 'local-development-secret-do-not-use-in-production',
  bootstrapEmail: process.env.STRCT_ADMIN_EMAIL,
  bootstrapPassword: process.env.STRCT_ADMIN_PASSWORD,
  functionUrl: process.env.NEON_FUNCTION_HELLO_BASE_URL,
  realtimeUrl: process.env.NEON_REALTIME_URL
};

const storage = createStorage({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  region: process.env.AWS_REGION
});

const repo = process.env.DATABASE_URL
  ? createNeonRepo(process.env.DATABASE_URL)
  : createMemoryRepo();

const app = createApp({ repo, storage, config });

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

// The three application scripts live in public/ but are requested from /.
const PUBLIC_FILES = new Set(['app.js', 'admin.js', 'storeService.js']);

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://localhost:${port}`);
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/' || pathname === '') pathname = '/index.html';

  const name = pathname.replace(/^\//, '');
  const filePath = normalize(PUBLIC_FILES.has(name) ? join(root, 'public', name) : join(root, name));

  if (!filePath.startsWith(root)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  try {
    const info = await stat(filePath);
    if (info.isDirectory()) throw new Error('directory');

    const body = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': CONTENT_TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store'
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

const server = createServer((req, res) => {
  if ((req.url || '').startsWith('/api/')) {
    app(req, res);
    return;
  }
  serveStatic(req, res);
});

server.listen(port, () => {
  const mode = process.env.DATABASE_URL ? 'Neon (DATABASE_URL set)' : 'in-memory demo data';
  console.log(`STRCT dev server → http://localhost:${port}`);
  console.log(`  data source: ${mode}`);
  console.log(`  storage:     ${storage ? 'Neon Object Storage (product-images)' : 'not configured'}`);
  console.log(`  functions:   ${config.functionUrl || 'not configured'}`);
  console.log(`  admin:       http://localhost:${port}/admin.html`);
  if (!process.env.DATABASE_URL) {
    console.log(`  demo login:  ${process.env.STRCT_DEV_EMAIL || 'owner@strct.local'} / ${process.env.STRCT_DEV_PASSWORD || 'strct-dev-password'}`);
  }
});

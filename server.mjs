// Production server for Render (or any always-on Node host).
//
// Serves the built static site and the /api routes from one process and one
// origin, so cookies, CORS and routing stop being platform concerns.
//
//   npm run build && npm start
//
// Render supplies PORT. A persistent process also means the catalogue cache in
// api/_lib/repo.js stays warm, which is what removes per-visitor DB queries.

import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';

import apiHandler from './api/_lib/bootstrap.js';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const dist = join(root, 'dist');
const port = Number(process.env.PORT || 8787);

const TYPES = {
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
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.webmanifest', '.txt']);

const ROUTES = {
  '/': '/index.html',
  '/admin': '/admin.html',
  '/admin/': '/admin.html'
};

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload'
  };
}

// Decided from the request path, never from a filesystem path: Windows uses
// backslashes and that silently broke the asset rule once already.
function cacheControlFor(pathname) {
  if (pathname.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (pathname === '/' || pathname.endsWith('.html')) return 'public, max-age=0, must-revalidate';
  return 'public, max-age=3600';
}

async function sendFile(req, res, filePath, statusCode, cacheControl) {
  const info = await stat(filePath);
  if (!info.isFile()) throw new Error('not a file');

  const ext = extname(filePath).toLowerCase();
  const headers = {
    ...securityHeaders(),
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': cacheControl,
    'Vary': 'Accept-Encoding'
  };

  const acceptsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (acceptsGzip && COMPRESSIBLE.has(ext) && info.size > 1024) {
    headers['Content-Encoding'] = 'gzip';
    res.writeHead(statusCode, headers);
    createReadStream(filePath).pipe(createGzip({ level: 6 })).pipe(res);
    return;
  }

  headers['Content-Length'] = info.size;
  res.writeHead(statusCode, headers);
  createReadStream(filePath).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${port}`);

  if (url.pathname.startsWith('/api/')) {
    return apiHandler(req, res);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method not allowed');
    return;
  }

  const requestPath = ROUTES[url.pathname] || decodeURIComponent(url.pathname);
  const filePath = normalize(join(dist, requestPath));

  if (!filePath.startsWith(dist)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  try {
    await sendFile(req, res, filePath, 200, cacheControlFor(url.pathname));
  } catch {
    try {
      await sendFile(req, res, join(dist, '404.html'), 404, 'no-store');
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  }
});

server.listen(port, () => {
  console.log(`NXZR server listening on ${port}`);
  console.log(`  static root: ${dist}`);
  console.log(`  database:    ${process.env.DATABASE_URL ? 'configured' : 'MISSING'}`);
});

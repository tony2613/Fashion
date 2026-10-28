// Shared entry for every /api route.
//
// Vercel only matched the catch-all for a single path segment, so requests such
// as /api/admin/login returned the platform's 404 before reaching the router.
// Each route now has its own file that re-exports this handler.

import { createApp } from './app.js';
import { createNeonRepo } from './repo.js';
import { createStorage } from './storage.js';

const REQUIRED_ENV = ['DATABASE_URL', 'SESSION_SECRET'];

let cachedApp = null;

function buildApp() {
  if (cachedApp) return cachedApp;

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Add it in Vercel → Settings → Environment Variables.');
  }
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is not set. Generate one with: openssl rand -base64 32');
  }

  const repo = createNeonRepo(process.env.DATABASE_URL);

  // Object storage is optional: without it the upload endpoint answers 501
  // and the admin falls back to pasting image URLs.
  const storage = createStorage({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    region: process.env.AWS_REGION
  });

  cachedApp = createApp({
    repo,
    storage,
    config: {
      sessionSecret: process.env.SESSION_SECRET,
      bootstrapEmail: process.env.STRCT_ADMIN_EMAIL,
      bootstrapPassword: process.env.STRCT_ADMIN_PASSWORD,
      functionUrl: process.env.NEON_FUNCTION_HELLO_BASE_URL,
      realtimeUrl: process.env.NEON_REALTIME_URL,
      turnstileSiteKey: process.env.TURNSTILE_SITE_KEY,
      turnstileSecret: process.env.TURNSTILE_SECRET_KEY
    }
  });

  return cachedApp;
}

export default async function handler(req, res) {
  // Name what is missing. "Database not connected" is what you see when the
  // real problem is an unset SESSION_SECRET, and that wastes an afternoon.
  const missing = REQUIRED_ENV.filter(name => !process.env[name]);
  if (missing.length > 0) {
    const error = `Missing environment variable${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`;
    console.error('[STRCT API] not configured —', error);
    res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, database: false, error, missing }));
    return;
  }

  try {
    return await buildApp()(req, res);
  } catch (err) {
    console.error('[STRCT API] refusing to start:', err.message);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'The server failed to start. Check the deployment logs.' }));
  }
}

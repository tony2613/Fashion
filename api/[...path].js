// Vercel catch-all entry point for /api/*.
// Everything else is a static file served from dist/.

import { createApp } from './_lib/app.js';
import { createNeonRepo } from './_lib/repo.js';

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

  cachedApp = createApp({
    repo,
    config: {
      sessionSecret: process.env.SESSION_SECRET,
      bootstrapEmail: process.env.STRCT_ADMIN_EMAIL,
      bootstrapPassword: process.env.STRCT_ADMIN_PASSWORD
    }
  });

  return cachedApp;
}

export default async function handler(req, res) {
  try {
    return await buildApp()(req, res);
  } catch (err) {
    console.error('[STRCT API] refusing to start:', err.message);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'The server is not configured correctly. Check the deployment logs.' }));
  }
}

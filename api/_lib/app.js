// The HTTP router. It knows nothing about Neon — it takes a repository.

import {
  SESSION_COOKIE,
  createSessionToken,
  hashPassword,
  readSessionToken,
  sessionCookieOptions,
  verifyPassword
} from './auth.js';
import { redact } from './redact.js';
import {
  clearCookie,
  isSameOrigin,
  methodOf,
  parseCookies,
  pathOf,
  readJsonBody,
  searchParamsOf,
  sendError,
  sendJson,
  setCookie
} from './http.js';

const ORDER_STATUSES = ['PROCESSING', 'FULFILLED', 'CANCELLED'];
const LOGIN_DELAY_MS = 250;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Brute-force guard for the admin login. Per-instance and in-memory: it does
// not survive a cold start and does not coordinate across regions, but it
// turns an unlimited guessing loop into a handful of attempts per window.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;
const loginAttempts = new Map();

function loginThrottleKey(req, email) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = String(forwarded || '').split(',')[0].trim() || 'unknown';
  return `${ip}:${String(email || '').toLowerCase()}`;
}

function checkLoginThrottle(key) {
  const now = Date.now();
  for (const [k, v] of loginAttempts) {
    if (now - v.firstAt > LOGIN_WINDOW_MS) loginAttempts.delete(k);
  }
  const entry = loginAttempts.get(key);
  if (!entry) return { blocked: false };
  if (now - entry.firstAt > LOGIN_WINDOW_MS) {
    loginAttempts.delete(key);
    return { blocked: false };
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((LOGIN_WINDOW_MS - (now - entry.firstAt)) / 1000);
    return { blocked: true, retryAfter };
  }
  return { blocked: false };
}

function recordLoginFailure(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.firstAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAt: now });
    return;
  }
  entry.count += 1;
}

function clearLoginFailures(key) {
  loginAttempts.delete(key);
}

// Postgres SQLSTATEs raised by place_order(). Without this every rejected
// checkout looks like a server fault instead of a stock problem.
function statusForPgCode(code) {
  if (code === '22023') return 400; // invalid input
  if (code === 'P0001') return 409; // raise_exception: stock, availability
  if (code === '23505') return 409; // unique violation
  return 0;
}

export function createApp({ repo, storage = null, config }) {
  const sessionSecret = config.sessionSecret;

  if (!sessionSecret) {
    throw new Error('SESSION_SECRET is required.');
  }

  async function staffFromRequest(req) {
    const cookies = parseCookies(req);
    const payload = readSessionToken(cookies[SESSION_COOKIE], sessionSecret);
    if (!payload) return null;
    return { id: payload.sub, email: payload.email };
  }

  async function requireStaff(req, res) {
    const staff = await staffFromRequest(req);
    if (!staff) {
      sendError(res, 401, 'Sign in required.');
      return null;
    }
    return staff;
  }

  async function handleLogin(req, res) {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const throttleKey = loginThrottleKey(req, email);
    const throttle = checkLoginThrottle(throttleKey);
    if (throttle.blocked) {
      res.setHeader('Retry-After', String(throttle.retryAfter));
      return sendError(res, 429, `Too many sign-in attempts. Try again in ${Math.ceil(throttle.retryAfter / 60)} minute(s).`);
    }

    // First-run bootstrap: with no staff rows, the account named in the
    // environment is created on first sign-in. No manual SQL needed.
    const staffCount = await repo.countStaff();
    if (staffCount === 0) {
      const bootstrapEmail = config.bootstrapEmail;
      const bootstrapPassword = config.bootstrapPassword;

      if (bootstrapEmail && bootstrapPassword && email.toLowerCase() === bootstrapEmail.toLowerCase()) {
        // Report this as a configuration problem, not a server fault. The
        // password being hashed here is the environment variable, not the one
        // typed into the form, so say so plainly.
        if (bootstrapPassword.length < 8) {
          const err = new Error(
            'STRCT_ADMIN_PASSWORD must be at least 8 characters. Update it in Vercel and redeploy.'
          );
          err.status = 400;
          throw err;
        }

        await repo.createStaff({ email: bootstrapEmail, passwordHash: hashPassword(bootstrapPassword) });
      }
    }

    const staff = await repo.findStaffByEmail(email);

    // Constant-ish response regardless of which half failed.
    if (!staff || !verifyPassword(password, staff.passwordHash)) {
      recordLoginFailure(throttleKey);
      await sleep(LOGIN_DELAY_MS);
      return sendError(res, 401, 'Invalid email or password.');
    }

    clearLoginFailures(throttleKey);

    const token = createSessionToken({ staffId: staff.id, email: staff.email }, sessionSecret);
    setCookie(res, SESSION_COOKIE, token, sessionCookieOptions);
    return sendJson(res, 200, { email: staff.email });
  }

  async function handleLogout(req, res) {
    clearCookie(res, SESSION_COOKIE);
    return sendJson(res, 200, { ok: true });
  }

  async function handleSession(req, res) {
    const staff = await staffFromRequest(req);
    if (!staff) return sendError(res, 401, 'Not signed in.');
    return sendJson(res, 200, { email: staff.email });
  }

  async function handleListProducts(req, res) {
    const includeInactive = searchParamsOf(req).get('includeInactive') === '1';

    if (includeInactive) {
      const staff = await requireStaff(req, res);
      if (!staff) return;
    }

    const products = await repo.listProducts({ includeInactive });
    return sendJson(res, 200, products);
  }

  async function handleCreateProduct(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    const body = await readJsonBody(req);
    if (!body.name || !String(body.name).trim()) {
      return sendError(res, 400, 'A product needs a name.');
    }

    const created = await repo.createProduct(body);
    return sendJson(res, 201, created);
  }

  async function handleUpdateProduct(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    const body = await readJsonBody(req);
    const id = String(body.id || '').trim();
    if (!id) return sendError(res, 400, 'A product id is required.');

    const updated = await repo.updateProduct(id, body);
    if (!updated) return sendError(res, 404, 'That product no longer exists.');

    return sendJson(res, 200, updated);
  }

  async function handleDeleteProduct(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    const id = searchParamsOf(req).get('id');
    if (!id) return sendError(res, 400, 'A product id is required.');

    const removed = await repo.deleteProduct(id);
    if (!removed) return sendError(res, 404, 'That product no longer exists.');

    return sendJson(res, 200, { ok: true });
  }

  async function handlePlaceOrder(req, res) {
    const body = await readJsonBody(req);
    const customer = body.customer || {};
    const items = Array.isArray(body.items) ? body.items : [];

    const order = await repo.placeOrder(customer, items);
    return sendJson(res, 201, order);
  }

  async function handleListOrders(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    const orders = await repo.listOrders();
    return sendJson(res, 200, orders);
  }

  async function handleSetOrderStatus(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    const body = await readJsonBody(req);
    const id = String(body.id || '').trim();
    const status = String(body.status || '').trim().toUpperCase();

    if (!id) return sendError(res, 400, 'An order id is required.');
    if (!ORDER_STATUSES.includes(status)) {
      return sendError(res, 400, `Status must be one of ${ORDER_STATUSES.join(', ')}.`);
    }

    const order = await repo.setOrderStatus(id, status);
    if (!order) return sendError(res, 404, 'That order no longer exists.');

    return sendJson(res, 200, order);
  }

  // Presigned upload: the browser PUTs straight to the bucket, so a large
  // image never travels through this function.
  async function handlePresign(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    if (!storage) {
      return sendError(res, 501, 'Object storage is not configured. Set the AWS_* variables from `neon deploy`.');
    }

    const body = await readJsonBody(req);
    const contentType = String(body.contentType || '').toLowerCase();

    if (!contentType.startsWith('image/')) {
      return sendError(res, 400, 'Only image uploads are allowed.');
    }
    if (Number(body.size) > 8 * 1024 * 1024) {
      return sendError(res, 413, 'Images must be 8 MB or smaller.');
    }

    const extension = (contentType.split('/')[1] || 'bin').replace(/[^a-z0-9]/g, '') || 'bin';
    const key = `products/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;

    const { uploadUrl, publicUrl } = await storage.presignUpload({ key, contentType });
    return sendJson(res, 200, { key, uploadUrl, publicUrl });
  }

  // Reports which provisioned Neon services this deployment can actually reach.
  async function handleServices(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    const result = { database: false, functions: false, storage: false, realtime: false };

    try {
      result.database = await repo.health();
    } catch {
      result.database = false;
    }

    if (config.functionUrl) {
      try {
        const response = await fetch(config.functionUrl, { signal: AbortSignal.timeout(10000) });
        result.functions = response.ok;
      } catch {
        result.functions = false;
      }
    }

    result.storage = Boolean(storage);
    result.realtime = Boolean(config.realtimeUrl);

    return sendJson(res, 200, result);
  }

  return async function handler(req, res) {
    try {
      if (!isSameOrigin(req)) {
        return sendError(res, 403, 'Cross-origin request rejected.');
      }

      const method = methodOf(req);
      const path = pathOf(req);

      if (path === '/api/health' && method === 'GET') {
        let database = false;
        let databaseError = null;

        try {
          database = await repo.health();
        } catch (err) {
          const message = redact(err.message);
          console.error('[STRCT API] health check failed:', message, err.connection || '');
          databaseError = { message };
          if (err.connection) databaseError.connection = err.connection;
        }

        return sendJson(res, database ? 200 : 503, {
          ok: database,
          database,
          ...(databaseError ? { databaseError } : {})
        });
      }

      if (path === '/api/products' && method === 'GET') return await handleListProducts(req, res);

      if (path === '/api/orders' && method === 'POST') return await handlePlaceOrder(req, res);

      if (path === '/api/admin/login' && method === 'POST') return await handleLogin(req, res);
      if (path === '/api/admin/logout' && method === 'POST') return await handleLogout(req, res);
      if (path === '/api/admin/session' && method === 'GET') return await handleSession(req, res);

      if (path === '/api/admin/products' && method === 'POST') return await handleCreateProduct(req, res);
      if (path === '/api/admin/products' && method === 'PUT') return await handleUpdateProduct(req, res);
      if (path === '/api/admin/products' && method === 'DELETE') return await handleDeleteProduct(req, res);

      if (path === '/api/admin/orders' && method === 'GET') return await handleListOrders(req, res);
      if (path === '/api/admin/orders' && method === 'PUT') return await handleSetOrderStatus(req, res);

      if (path === '/api/admin/upload/presign' && method === 'POST') return await handlePresign(req, res);
      if (path === '/api/admin/services' && method === 'GET') return await handleServices(req, res);

      return sendError(res, 404, 'Not found.');
    } catch (err) {
      const status = err.status || statusForPgCode(err.code) || 500;
      if (status >= 500) console.error('[STRCT API]', redact(err.message), err.stack ? '' : '');
      const message = status >= 500 ? 'Something went wrong on our side.' : err.message;
      return sendError(res, status, message);
    }
  };
}

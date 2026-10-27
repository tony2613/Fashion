// The HTTP router. It knows nothing about Neon — it takes a repository.

import {
  SESSION_COOKIE,
  createSessionToken,
  hashPassword,
  readSessionToken,
  sessionCookieOptions,
  verifyPassword
} from './auth.js';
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

export function createApp({ repo, config }) {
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

    // First-run bootstrap: with no staff rows, the account named in the
    // environment is created on first sign-in. No manual SQL needed.
    const staffCount = await repo.countStaff();
    if (staffCount === 0) {
      const bootstrapEmail = config.bootstrapEmail;
      const bootstrapPassword = config.bootstrapPassword;
      if (bootstrapEmail && bootstrapPassword && email.toLowerCase() === bootstrapEmail.toLowerCase()) {
        await repo.createStaff({ email: bootstrapEmail, passwordHash: hashPassword(bootstrapPassword) });
      }
    }

    const staff = await repo.findStaffByEmail(email);

    // Constant-ish response regardless of which half failed.
    if (!staff || !verifyPassword(password, staff.passwordHash)) {
      await sleep(LOGIN_DELAY_MS);
      return sendError(res, 401, 'Invalid email or password.');
    }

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

  // Image uploads need object storage. Until one is configured the endpoint
  // says so plainly rather than pretending to succeed.
  async function handleUpload(req, res) {
    const staff = await requireStaff(req, res);
    if (!staff) return;

    return sendError(
      res,
      501,
      'Image uploads are not configured. Paste an image URL instead, or connect an object store (S3, Cloudflare R2, Vercel Blob) and implement this endpoint.'
    );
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
        try {
          database = await repo.health();
        } catch (err) {
          console.error('[STRCT API] health check failed:', err);
        }
        return sendJson(res, database ? 200 : 503, { ok: database, database });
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

      if (path === '/api/admin/upload' && method === 'POST') return await handleUpload(req, res);

      return sendError(res, 404, 'Not found.');
    } catch (err) {
      const status = err.status || 500;
      if (status >= 500) console.error('[STRCT API]', err);
      return sendError(res, status, status >= 500 ? 'Something went wrong on our side.' : err.message);
    }
  };
}

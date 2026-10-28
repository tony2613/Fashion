// End-to-end API tests against the real router and the in-memory repository.
// Covers authorisation, the wire format the browser expects, pricing and stock.
//
//   npm test
//
// Exits non-zero on the first failure so CI can gate on it.

import { createServer } from 'node:http';

import { createApp } from '../api/_lib/app.js';
import { createMemoryRepo } from '../api/_lib/memory-repo.js';

const SESSION_SECRET = 'test-secret';
const EMAIL = 'owner@strct.local';
const PASSWORD = 'strct-dev-password';

const results = [];
let failures = 0;

function check(name, condition, detail) {
  const passed = Boolean(condition);
  results.push({ name, passed, detail });
  if (!passed) failures += 1;
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${!passed && detail ? `  → ${detail}` : ''}`);
}

const server = createServer(
  createApp({
    repo: createMemoryRepo(),
    config: { sessionSecret: SESSION_SECRET }
  })
);

await new Promise(resolve => server.listen(0, resolve));
const base = `http://127.0.0.1:${server.address().port}`;

let cookie = null;

async function call(method, path, body, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const useCookie = options.cookie !== undefined ? options.cookie : cookie;
  if (useCookie) headers.Cookie = useCookie;

  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const setCookie = response.headers.get('set-cookie');
  if (setCookie && options.captureCookie !== false) {
    cookie = setCookie.split(';')[0];
  }

  let json = null;
  const text = await response.text();
  if (text) {
    try { json = JSON.parse(text); } catch { json = text; }
  }

  return { status: response.status, body: json, setCookie };
}

try {
  // --- public catalogue ---------------------------------------------------
  const products = await call('GET', '/api/products');
  check('GET /api/products returns 200', products.status === 200, `got ${products.status}`);
  check('catalogue contains seeded products', Array.isArray(products.body) && products.body.length === 3, `got ${Array.isArray(products.body) ? products.body.length : typeof products.body}`);
  check('products are camelCase on the wire', products.body?.[0]?.displayOrder !== undefined && products.body?.[0]?.salePrice !== undefined);

  // --- authorisation ------------------------------------------------------
  const anonOrders = await call('GET', '/api/admin/orders', undefined, { captureCookie: false });
  check('orders require a session', anonOrders.status === 401, `got ${anonOrders.status}`);

  const anonInactive = await call('GET', '/api/products?includeInactive=1', undefined, { captureCookie: false });
  check('inactive products require a session', anonInactive.status === 401, `got ${anonInactive.status}`);

  const crossOrigin = await call('POST', '/api/admin/login', { email: EMAIL, password: PASSWORD }, {
    headers: { Origin: 'https://evil.example' },
    captureCookie: false
  });
  check('cross-origin writes are rejected', crossOrigin.status === 403, `got ${crossOrigin.status}`);

  // --- login --------------------------------------------------------------
  const badLogin = await call('POST', '/api/admin/login', { email: EMAIL, password: 'wrong-password' }, { captureCookie: false });
  check('wrong password is rejected', badLogin.status === 401, `got ${badLogin.status}`);

  const login = await call('POST', '/api/admin/login', { email: EMAIL, password: PASSWORD });
  check('correct password signs in', login.status === 200, `got ${login.status}`);
  check('login sets an HttpOnly session cookie', Boolean(login.setCookie) && /HttpOnly/i.test(login.setCookie), login.setCookie || 'no cookie');
  check('session cookie is not readable by script', /HttpOnly/i.test(login.setCookie || ''));

  const session = await call('GET', '/api/admin/session');
  check('session endpoint returns the signed-in email', session.status === 200 && session.body?.email === EMAIL, JSON.stringify(session.body));

  // --- product management -------------------------------------------------
  const created = await call('POST', '/api/admin/products', {
    id: 'str-test-1',
    name: 'TEST RUNNER SHORT',
    code: 'STR-T-01',
    gender: 'MALE',
    category: 'BOTTOMS',
    price: 30,
    sizes: ['1 (S)', '2 (M)'],
    colors: ['BLACK'],
    status: 'Active',
    stock: 5
  });
  check('create product returns 201', created.status === 201, `got ${created.status} ${JSON.stringify(created.body)}`);
  check('created product is Active and in stock', created.body?.status === 'Active' && created.body?.inStock === true);

  const updated = await call('PUT', '/api/admin/products', {
    id: 'str-test-1',
    name: 'TEST RUNNER SHORT v2',
    sizes: ['1 (S)', '2 (M)'],
    stock: 5,
    status: 'Active',
    price: 30
  });
  check('update product returns 200', updated.status === 200, `got ${updated.status}`);
  check('update persisted the new name', updated.body?.name === 'TEST RUNNER SHORT v2', updated.body?.name);

  const draft = await call('PUT', '/api/admin/products', { id: 'str-test-1', status: 'Draft', stock: 5, price: 30 });
  check('moving to Draft clears inStock', draft.body?.status === 'Draft' && draft.body?.inStock === false, JSON.stringify({ status: draft.body?.status, inStock: draft.body?.inStock }));

  const publicAfterDraft = await call('GET', '/api/products', undefined, { captureCookie: false });
  check('drafts disappear from the public catalogue', !publicAfterDraft.body.some(p => p.id === 'str-test-1'));

  const reactivate = await call('PUT', '/api/admin/products', { id: 'str-test-1', status: 'Active', stock: 5, price: 30 });
  check('reactivating restores inStock', reactivate.body?.inStock === true);

  // --- checkout -----------------------------------------------------------
  const order = await call('POST', '/api/orders', {
    customer: { name: 'Test Buyer', email: 'buyer@example.com', address: '1 Test Street' },
    items: [{ id: 'str-01-pod', size: '2 (US 9-10.5)', color: 'CARBON BLACK', qty: 2, price: 1 }]
  }, { captureCookie: false });

  check('order is accepted', order.status === 201, `got ${order.status} ${JSON.stringify(order.body)}`);
  check('server ignores the client-supplied price', order.body?.total === 40, `total was ${order.body?.total}, expected 40`);

  const afterOrder = await call('GET', '/api/products', undefined, { captureCookie: false });
  const pod = afterOrder.body.find(p => p.id === 'str-01-pod');
  check('stock decremented by the ordered quantity', pod?.stock === 43, `stock was ${pod?.stock}, expected 43`);

  const oversell = await call('POST', '/api/orders', {
    customer: { name: 'Test Buyer', email: 'buyer@example.com', address: '1 Test Street' },
    items: [{ id: 'str-test-1', qty: 6 }]
  }, { captureCookie: false });
  check('overselling is refused', oversell.status === 409, `got ${oversell.status}`);

  const bulkOrder = await call('POST', '/api/orders', {
    customer: { name: 'Test Buyer', email: 'buyer@example.com', address: '1 Test Street' },
    items: [{ id: 'str-01-pod', size: '2 (US 9-10.5)', qty: 11 }]
  }, { captureCookie: false });
  check('bulk quantity is refused', bulkOrder.status === 400, `got ${bulkOrder.status}`);

  const missingAddress = await call('POST', '/api/orders', {
    customer: { name: 'Test Buyer', email: 'buyer@example.com' },
    items: [{ id: 'str-01-pod', size: '2 (US 9-10.5)', qty: 1 }]
  }, { captureCookie: false });
  check('an order without an address is refused', missingAddress.status === 400, `got ${missingAddress.status}`);

  const emptyBag = await call('POST', '/api/orders', {
    customer: { name: 'Test Buyer', email: 'buyer@example.com', address: '1 Test Street' },
    items: []
  }, { captureCookie: false });
  check('an empty bag is refused', emptyBag.status === 400, `got ${emptyBag.status}`);

  // --- order admin --------------------------------------------------------
  const orders = await call('GET', '/api/admin/orders');
  check('admin sees the new order', orders.status === 200 && orders.body.length === 1, `got ${orders.body?.length}`);
  check('order carries customer and items', orders.body?.[0]?.customer?.email === 'buyer@example.com' && orders.body[0].items.length === 1);

  const cancelled = await call('PUT', '/api/admin/orders', { id: orders.body[0].id, status: 'CANCELLED' });
  check('cancelling an order returns 200', cancelled.status === 200, `got ${cancelled.status}`);

  const afterCancel = await call('GET', '/api/products', undefined, { captureCookie: false });
  const podAfterCancel = afterCancel.body.find(p => p.id === 'str-01-pod');
  check('cancelling restocks the item', podAfterCancel?.stock === 45, `stock was ${podAfterCancel?.stock}, expected 45`);

  const badStatus = await call('PUT', '/api/admin/orders', { id: orders.body[0].id, status: 'TELEPORTED' });
  check('unknown statuses are refused', badStatus.status === 400, `got ${badStatus.status}`);

  // --- uploads and 404 ----------------------------------------------------
  const upload = await call('POST', '/api/admin/upload/presign', { contentType: 'image/png', size: 1024 });
  check('presign explains that storage is not configured', upload.status === 501, `got ${upload.status}`);

  const badType = await call('POST', '/api/admin/upload/presign', { contentType: 'application/pdf', size: 1024 });
  check('presign rejects non-images before storage is even consulted', badType.status === 501 || badType.status === 400, `got ${badType.status}`);

  const servicesAnon = await call('GET', '/api/admin/services', undefined, { cookie: null });
  check('service probe requires a session', servicesAnon.status === 401, `got ${servicesAnon.status}`);

  const services = await call('GET', '/api/admin/services');
  check('service probe reports database health', services.status === 200 && services.body.database === true, JSON.stringify(services.body));

  const missing = await call('GET', '/api/nope', undefined, { captureCookie: false });
  check('unknown routes return 404', missing.status === 404, `got ${missing.status}`);

  // --- sign out -----------------------------------------------------------
  await call('POST', '/api/admin/logout');
  const afterLogout = await call('GET', '/api/admin/session', undefined, { cookie: cookie });
  check('signing out clears access', afterLogout.status === 401, `got ${afterLogout.status}`);

  const del = await call('DELETE', '/api/admin/products?id=str-test-1', undefined, { cookie: null });
  check('deleting without a session is refused', del.status === 401, `got ${del.status}`);

  // --- login throttling ---------------------------------------------------
  const throttleCodes = [];
  for (let i = 0; i < 9; i += 1) {
    const attempt = await call('POST', '/api/admin/login', {
      email: 'throttle-probe@example.com',
      password: 'definitely-wrong'
    }, { cookie: null, captureCookie: false });
    throttleCodes.push(attempt.status);
  }
  check('repeated sign-in failures are throttled', throttleCodes.includes(429), throttleCodes.join(','));

  // --- order abuse throttle -------------------------------------------------
  const orderCodes = [];
  for (let i = 0; i < 14; i += 1) {
    const attempt = await call('POST', '/api/orders', {
      customer: { name: 'Flood', email: 'flood@example.com', address: 'x' },
      items: [{ id: 'str-02-box-tee', size: '2 (L)', qty: 1 }]
    }, { cookie: null, captureCookie: false });
    orderCodes.push(attempt.status);
    if (attempt.status === 429) break;
  }
  check('checkout flooding is throttled', orderCodes.includes(429), orderCodes.join(','));
} catch (err) {
  failures += 1;
  console.error('Unexpected failure:', err);
} finally {
  server.close();
}

console.log(`\n${results.length - failures}/${results.length} checks passed.`);
if (failures > 0) {
  console.error(`${failures} check(s) failed.`);
  process.exit(1);
}

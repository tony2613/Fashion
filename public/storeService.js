// =========================================================================
// STRCT STORE SERVICE — browser client for the /api routes
//
// The browser never talks to Postgres. It calls a small JSON API which runs on
// Vercel and holds the database credentials. That is why there is no key in
// this file and no way to reach the database from a customer's console.
//
// Method names are unchanged from the previous implementation, so app.js and
// admin.js did not need rewriting.
// =========================================================================

const API_BASE = '/api';

class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

class StoreService {
  constructor() {
    // live     — API reachable and database healthy
    // degraded — API reachable but the database is not configured or down
    // offline  — API unreachable entirely
    this.mode = 'offline';
    this.connectionError = null;
    this.session = null;
    this.authListeners = [];
    this.ready = this.init();
  }

  async init() {
    await this.checkHealth();
    await this.refreshSession().catch(() => {});
    return this;
  }

  async checkHealth() {
    try {
      const response = await fetch(`${API_BASE}/health`, { credentials: 'same-origin' });
      const body = await response.json().catch(() => ({}));

      if (response.ok && body.ok) {
        this.mode = 'live';
        this.connectionError = null;
      } else {
        // The API answered, so the network is fine — the deployment itself is
        // not configured or the database is down.
        this.mode = 'degraded';
        this.connectionError = body.error || 'The store API is not healthy.';
      }
    } catch {
      this.mode = 'offline';
      this.connectionError = 'The store API is not reachable.';
    }
    return this.mode;
  }

  getMode() {
    return this.mode;
  }

  isConnected() {
    return this.mode === 'live';
  }

  // Kept as an alias so older call sites keep working.
  isCloudConnected() {
    return this.isConnected();
  }

  isAuthenticated() {
    return Boolean(this.session && this.session.email);
  }

  currentUserEmail() {
    return this.session ? this.session.email : null;
  }

  requireAuth(action) {
    if (!this.isAuthenticated()) {
      throw new Error(`You must sign in as an administrator to ${action}.`);
    }
  }

  async request(path, options = {}) {
    const headers = { Accept: 'application/json' };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';

    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, {
        method: options.method || 'GET',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        credentials: 'same-origin'
      });
    } catch {
      throw new ApiError('The store API is not reachable. Check your connection and try again.', 0, null);
    }

    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { error: text };
      }
    }

    if (!response.ok) {
      const message = (payload && payload.error) || `Request failed with status ${response.status}.`;
      throw new ApiError(message, response.status, payload);
    }

    return payload;
  }

  // --- AUTH ---------------------------------------------------------------

  async refreshSession() {
    try {
      const session = await this.request('/admin/session');
      this.session = session && session.email ? { email: session.email } : null;
    } catch (err) {
      if (err.status === 401) {
        this.session = null;
      } else {
        throw err;
      }
    }
    return this.session;
  }

  async signIn(email, password) {
    const session = await this.request('/admin/login', {
      method: 'POST',
      body: { email, password }
    });
    this.session = { email: session.email };
    this.notifyAuth();
    return this.session;
  }

  async signOut() {
    try {
      await this.request('/admin/logout', { method: 'POST' });
    } finally {
      this.session = null;
      this.notifyAuth();
    }
  }

  onAuthChange(listener) {
    this.authListeners.push(listener);
    return () => {
      this.authListeners = this.authListeners.filter(fn => fn !== listener);
    };
  }

  notifyAuth() {
    this.authListeners.forEach(fn => {
      try {
        fn(this.session);
      } catch (err) {
        console.error('[STRCT] auth listener failed:', err);
      }
    });
  }

  // --- PRODUCTS -----------------------------------------------------------

  async getProducts(options = {}) {
    const includeInactive = Boolean(options.includeInactive);
    const query = includeInactive ? '?includeInactive=1' : '';
    const products = await this.request(`/products${query}`);
    return Array.isArray(products) ? products : [];
  }

  async getProductById(id) {
    const products = await this.getProducts({ includeInactive: true });
    return products.find(p => p.id === id) || null;
  }

  async createProduct(data) {
    this.requireAuth('add products');
    const created = await this.request('/admin/products', { method: 'POST', body: data });
    this.emitInventory(created);
    return created;
  }

  async updateProduct(id, updates) {
    this.requireAuth('edit products');
    const updated = await this.request('/admin/products', {
      method: 'PUT',
      body: { ...updates, id }
    });
    this.emitInventory(updated);
    return updated;
  }

  async deleteProduct(id) {
    this.requireAuth('delete products');
    await this.request(`/admin/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    this.emitInventory({ deletedId: id });
    return true;
  }

  async updateStock(id, delta) {
    const product = await this.getProductById(id);
    if (!product) throw new Error(`Product ${id} not found.`);
    return this.updateProduct(id, { stock: Math.max(0, product.stock + delta) });
  }

  async uploadProductImage(file) {
    this.requireAuth('upload images');

    if (!file || !file.type) throw new Error('Choose an image file first.');

    const presign = await this.request('/admin/upload/presign', {
      method: 'POST',
      body: { filename: file.name, contentType: file.type, size: file.size }
    });

    // Straight to Neon Object Storage, never through this app's server.
    const response = await fetch(presign.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file
    });

    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}.`);
    }

    return presign.publicUrl;
  }

  // --- ORDERS -------------------------------------------------------------

  async createOrder({ customer, items, captchaToken }) {
    const orderItems = (items || []).map(item => ({
      id: item.id,
      size: item.size,
      color: item.color,
      qty: Math.max(1, parseInt(item.qty, 10) || 1)
    }));

    if (orderItems.length === 0) throw new Error('Your bag is empty.');

    // No total is sent: the server prices every line from the database.
    const order = await this.request('/orders', {
      method: 'POST',
      body: { customer, items: orderItems, captchaToken: captchaToken || null }
    });

    this.emitOrder(order);
    this.emitInventory({ orderId: order.id });
    return order;
  }

  async getOrders() {
    this.requireAuth('read orders');
    const orders = await this.request('/admin/orders');
    return Array.isArray(orders) ? orders : [];
  }

  async updateOrderStatus(orderId, newStatus) {
    this.requireAuth('update orders');
    const order = await this.request('/admin/orders', {
      method: 'PUT',
      body: { id: orderId, status: newStatus }
    });
    this.emitInventory({ orderId });
    return order;
  }

  // --- ANALYTICS ----------------------------------------------------------

  async getMetrics() {
    const [orders, products] = await Promise.all([
      this.getOrders(),
      this.getProducts({ includeInactive: true })
    ]);

    // A cancelled order is not revenue. Keeping it in the totals makes the
    // dashboard lie about the month.
    const billable = orders.filter(order => order.status !== 'CANCELLED');

    const totalRevenue = billable.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    const totalOrders = billable.length;
    const totalUnitsSold = billable.reduce(
      (sum, order) => sum + (order.items || []).reduce((inner, item) => inner + (Number(item.qty) || 1), 0),
      0
    );

    return {
      totalRevenue,
      totalOrders,
      totalUnitsSold,
      aov: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00',
      totalInventoryUnits: products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0),
      lowStockCount: products.filter(p => p.stock > 0 && p.stock <= 10).length,
      outOfStockCount: products.filter(p => p.stock <= 0).length
    };
  }

  // --- EVENTS -------------------------------------------------------------

  emitInventory(detail) {
    window.dispatchEvent(new CustomEvent('strct:inventory-updated', { detail }));
  }

  emitOrder(order) {
    window.dispatchEvent(new CustomEvent('strct:order-created', { detail: order }));
  }

  // --- DEMO ---------------------------------------------------------------

  resetToDefault() {
    throw new Error('The catalogue lives in the database now. Use the admin panel to edit products.');
  }
}

window.storeService = new StoreService();

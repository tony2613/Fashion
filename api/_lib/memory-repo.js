// In-memory repository used by `npm run dev` and by the API tests.
//
// It implements exactly the same interface as the Neon repo, including the
// stock rules, so the browser and the test suite exercise the real HTTP and
// business logic without needing a database.

import { normaliseProduct, sortProducts } from './products.js';
import { hashPassword } from './auth.js';

export function createMemoryRepo({ seed = true } = {}) {
  const products = new Map();
  const orders = [];
  const staff = [];
  const loginAttempts = new Map();
  let orderCounter = 0;

  if (seed) {
    const seedProducts = [
      {
        id: 'str-01-pod', code: 'STR-M-01', name: 'STR POD SOCK BOOT', gender: 'MALE',
        category: 'FOOTWEAR', price: 20, currency: '$', season: 'STRCT 01',
        colorway: 'CARBON BLACK', colors: ['CARBON BLACK'],
        sizes: ['1 (US 7-8.5)', '2 (US 9-10.5)', '3 (US 11-13)'], defaultSize: '2 (US 9-10.5)',
        stock: 45, status: 'Active', displayOrder: 1, svgType: 'pods',
        description: 'ERGONOMIC COMPRESSION KNIT SOCK BOOT.',
        details: ['100% REINFORCED STRETCH KNIT UPPER', 'DUAL-SEGMENT RUBBER CHASSIS'],
        variantMatrix: [
          { color: 'CARBON BLACK', size: '1 (US 7-8.5)', stock: 15, available: true },
          { color: 'CARBON BLACK', size: '2 (US 9-10.5)', stock: 20, available: true },
          { color: 'CARBON BLACK', size: '3 (US 11-13)', stock: 10, available: true }
        ]
      },
      {
        id: 'str-02-box-tee', code: 'STR-M-02', name: 'STR OVERSIZED BOX TEE', gender: 'MALE',
        category: 'TOPS', price: 20, currency: '$', season: 'STRCT 01',
        colorway: 'CONCRETE GREY', colors: ['CONCRETE GREY'],
        sizes: ['1 (M)', '2 (L)', '3 (XL)'], defaultSize: '2 (L)',
        stock: 80, status: 'Active', displayOrder: 2, svgType: 'tee',
        description: 'BOXY WIDE-SHOULDER CREWNECK TEE.',
        details: ['320 GSM HEAVYWEIGHT CARDED COTTON'],
        variantMatrix: []
      },
      {
        id: 'str-06-crop-hoodie', code: 'STR-F-01', name: 'STR CROPPED DOUBLE HOODIE', gender: 'FEMALE',
        category: 'TOPS', price: 40, currency: '$', season: 'STRCT 01',
        colorway: 'RAW CHARCOAL', colors: ['RAW CHARCOAL'],
        sizes: ['0 (XS/S)', '1 (M)', '2 (L)'], defaultSize: '1 (M)',
        stock: 32, status: 'Active', displayOrder: 3, svgType: 'crop-hoodie',
        description: 'HIGH-RISE CROPPED DOUBLE LAYER FLEECE HOODIE.',
        details: ['2x 420 GSM DOUBLE-FACED COTTON'],
        variantMatrix: []
      }
    ];

    for (const product of seedProducts) {
      const normalised = normaliseProduct(product);
      products.set(normalised.id, normalised);
    }

    staff.push({
      id: 'staff-1',
      email: (process.env.STRCT_DEV_EMAIL || 'owner@strct.local').toLowerCase(),
      passwordHash: hashPassword(process.env.STRCT_DEV_PASSWORD || 'strct-dev-password')
    });
  }

  return {
    async listProducts({ includeInactive = false } = {}) {
      const all = [...products.values()];
      return sortProducts(includeInactive ? all : all.filter(p => p.status === 'Active'));
    },

    async getProduct(id) {
      return products.get(id) || null;
    },

    async createProduct(input) {
      const p = normaliseProduct(input);
      if (products.has(p.id)) {
        const err = new Error(`A product with id "${p.id}" already exists.`);
        err.status = 409;
        throw err;
      }
      products.set(p.id, p);
      return p;
    },

    async updateProduct(id, patch) {
      const existing = products.get(id);
      if (!existing) return null;
      const merged = normaliseProduct(patch, existing);
      merged.id = id;
      products.set(id, merged);
      return merged;
    },

    async deleteProduct(id) {
      return products.delete(id);
    },

    async listOrders() {
      return [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    async placeOrder(customer, items) {
      if (!customer || !customer.name || !customer.email || !customer.address) {
        const err = new Error('Name, email and delivery address are all required.');
        err.status = 400;
        throw err;
      }
      if (!Array.isArray(items) || items.length === 0) {
        const err = new Error('Your bag is empty.');
        err.status = 400;
        throw err;
      }

      // Validate everything before mutating anything.
      const planned = [];
      let total = 0;

      for (const item of items) {
        const product = products.get(item.id);
        if (!product) {
          const err = new Error('A product in your bag is no longer available.');
          err.status = 409;
          throw err;
        }
        if (product.status !== 'Active') {
          const err = new Error(`${product.name} is not available right now.`);
          err.status = 409;
          throw err;
        }

        const qty = Math.max(1, parseInt(item.qty, 10) || 1);
        if (product.stock < qty) {
          const err = new Error(`Only ${product.stock} left of ${product.name}.`);
          err.status = 409;
          throw err;
        }

        const variant = (product.variantMatrix || []).find(
          v => v.size === item.size && (!item.color || v.color === item.color)
        );
        if (variant && (variant.stock || 0) < qty) {
          const err = new Error(`Only ${variant.stock || 0} left of ${product.name} (size ${item.size}).`);
          err.status = 409;
          throw err;
        }

        const unit = product.salePrice != null ? product.salePrice : product.price;
        total += unit * qty;
        planned.push({ product, variant, qty, unit, item });
      }

      for (const step of planned) {
        step.product.stock -= step.qty;
        step.product.inStock = step.product.stock > 0;
        if (step.variant) {
          step.variant.stock = Math.max(0, (step.variant.stock || 0) - step.qty);
          step.variant.available = step.variant.stock > 0;
        }
      }

      orderCounter += 1;
      const order = {
        id: `ORD-TEST-${String(orderCounter).padStart(4, '0')}`,
        createdAt: new Date().toISOString(),
        customer,
        items: planned.map(step => ({
          id: step.product.id,
          code: step.product.code,
          name: step.product.name,
          size: step.item.size,
          color: step.item.color,
          price: step.unit,
          qty: step.qty
        })),
        total,
        status: 'PROCESSING'
      };

      orders.push(order);
      return order;
    },

    async setOrderStatus(id, status) {
      const order = orders.find(o => o.id === id);
      if (!order) return null;

      if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
        for (const item of order.items) {
          const product = products.get(item.id);
          if (!product) continue;
          product.stock += item.qty;
          product.inStock = product.stock > 0;
          const variant = (product.variantMatrix || []).find(v => v.size === item.size);
          if (variant) {
            variant.stock = (variant.stock || 0) + item.qty;
            variant.available = true;
          }
        }
      }

      order.status = status;
      return order;
    },

    async findStaffByEmail(email) {
      const found = staff.find(s => s.email === String(email).toLowerCase());
      return found || null;
    },

    async createStaff({ email, passwordHash }) {
      const record = { id: `staff-${staff.length + 1}`, email: String(email).toLowerCase(), passwordHash };
      staff.push(record);
      return { id: record.id, email: record.email };
    },

    async countStaff() {
      return staff.length;
    },

    async getLoginAttempts(key) {
      const entry = loginAttempts.get(key);
      return entry ? { ...entry } : null;
    },

    async registerLoginFailure(key, windowMs) {
      const now = Date.now();
      const entry = loginAttempts.get(key);
      if (!entry || now - entry.firstAt > windowMs) {
        const fresh = { count: 1, firstAt: now };
        loginAttempts.set(key, fresh);
        return { ...fresh };
      }
      entry.count += 1;
      return { ...entry };
    },

    async clearLoginFailures(key) {
      loginAttempts.delete(key);
    },

    async health() {
      return true;
    }
  };
}

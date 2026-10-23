// =========================================================================
// STRCT UNIFIED STORE & DATABASE SERVICE
// Supports:
// 1. Standalone / LocalStorage (Instant plug-and-play, zero config required)
// 2. Supabase Cloud PostgreSQL (Switchable with Supabase URL + Anon Key)
// =========================================================================

const INITIAL_CATALOG = [
  // --- MALE COLLECTION ---
  {
    id: "str-01-pod",
    code: "STR-M-01",
    name: "STR POD SOCK BOOT",
    gender: "MALE",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "CARBON BLACK",
    sizes: ["1 (US 7-8.5)", "2 (US 9-10.5)", "3 (US 11-13)"],
    defaultSize: "2 (US 9-10.5)",
    stock: 45,
    inStock: true,
    description: "ERGONOMIC COMPRESSION KNIT SOCK BOOT. DUAL-POD TRACTION SYSTEM. ULTRALIGHT PACKABLE DESIGN.",
    details: [
      "100% REINFORCED STRETCH KNIT UPPER",
      "DUAL-SEGMENT RUBBER CHASSIS",
      "COLLAPSIBLE TRAVEL SILHOUETTE",
      "MENS UTILITY FIT PROFILE"
    ],
    svgType: "pods"
  },
  {
    id: "str-02-box-tee",
    code: "STR-M-02",
    name: "STR OVERSIZED BOX TEE",
    gender: "MALE",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "CONCRETE GREY",
    sizes: ["1 (M)", "2 (L)", "3 (XL)"],
    defaultSize: "2 (L)",
    stock: 80,
    inStock: true,
    description: "BOXY WIDE-SHOULDER CREWNECK TEE. EXTREME DROP SEAM ARCHITECTURE. RAW HEM DETAILS.",
    details: [
      "320 GSM HEAVYWEIGHT CARDED COTTON",
      "MINERAL ENZYME STONE WASH",
      "SEAMLESS TUBULAR TORSO WEAVE",
      "SIGNATURE RELAXED DRAPE"
    ],
    svgType: "tee"
  },
  {
    id: "str-03-hoodie",
    code: "STR-M-03",
    name: "STR DOUBLE FACED HOODIE",
    gender: "MALE",
    price: 40,
    currency: "$",
    season: "STRCT 01",
    colorway: "RAW CHARCOAL",
    sizes: ["1 (M)", "2 (L)", "3 (XL)"],
    defaultSize: "2 (L)",
    stock: 35,
    inStock: true,
    description: "DUAL-LAYER REVERSIBLE FLEECE PULLOVER. MINIMALIST DRAWSTRING-FREE OVERSIZED HOOD.",
    details: [
      "2x 450 GSM HEAVYWEIGHT FRENCH TERRY",
      "100% REVERSIBLE SEAMLESS WEAVE",
      "CONCEALED WAISTLINE HIP POCKETS",
      "COMPACTED RIBBED HEM AND CUFFS"
    ],
    svgType: "hoodie"
  },
  {
    id: "str-04-cargo",
    code: "STR-M-04",
    name: "STR TACTICAL FLUID TROUSER",
    gender: "MALE",
    price: 35,
    currency: "$",
    season: "STRCT 01",
    colorway: "EARTH CLAY",
    sizes: ["1 (30-32)", "2 (33-35)", "3 (36-38)"],
    defaultSize: "2 (33-35)",
    stock: 28,
    inStock: true,
    description: "WIDE-LEG PARACHUTE TROUSER WITH BUNGEE ANKLE CINCHES AND HIDDEN CARGO STORAGE.",
    details: [
      "MILITARY-GRADE COTTON RIPSTOP",
      "MAGNETIC CARGO COMPARTMENTS",
      "ARTICULATED KNEE DARTS",
      "INTERNAL BUNGEE HEM CORDS"
    ],
    svgType: "cargo"
  },
  {
    id: "str-05-slide-m",
    code: "STR-M-05",
    name: "STR MONO SAWTOOTH SLIDE",
    gender: "MALE",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "DESERT SAND",
    sizes: ["8", "9", "10", "11", "12", "13"],
    defaultSize: "10",
    stock: 65,
    inStock: true,
    description: "MOLDED EVA ARCHITECTURAL SLIDE WITH AGGRESSIVE HORIZONTAL SAWTOOTH TREAD.",
    details: [
      "INJECTED HIGH-DENSITY EVA FOAM",
      "DEEP CONTOUR FOOTBED RECESSED CRADLE",
      "WATER-REPELLENT HYDROPHOBIC SURFACE",
      "ALL-TERRAIN TRACTION RIDGES"
    ],
    svgType: "slide"
  },

  // --- FEMALE COLLECTION ---
  {
    id: "str-06-crop-hoodie",
    code: "STR-F-01",
    name: "STR CROPPED DOUBLE HOODIE",
    gender: "FEMALE",
    price: 40,
    currency: "$",
    season: "STRCT 01",
    colorway: "RAW CHARCOAL",
    sizes: ["0 (XS/S)", "1 (M)", "2 (L)"],
    defaultSize: "1 (M)",
    stock: 32,
    inStock: true,
    description: "HIGH-RISE CROPPED DOUBLE LAYER FLEECE HOODIE. WIDE VOLUMINOUS SLEEVES AND RAW WAIST HEM.",
    details: [
      "2x 420 GSM DOUBLE-FACED COTTON",
      "CROPPED TORSO ARCHITECTURE",
      "EXTENDED DROP SHOULDER VOLUME",
      "DRAWSTRING-FREE MINIMAL HOOD"
    ],
    svgType: "crop-hoodie"
  },
  {
    id: "str-07-bodysuit",
    code: "STR-F-02",
    name: "STR SCULPT BODYSUIT",
    gender: "FEMALE",
    price: 25,
    currency: "$",
    season: "STRCT 01",
    colorway: "SHADOW ONYX",
    sizes: ["0 (XS)", "1 (S/M)", "2 (L)"],
    defaultSize: "1 (S/M)",
    stock: 40,
    inStock: true,
    description: "SECOND-SKIN TECHNICAL SEAMLESS BODYSUIT. CREW COLLAR HIGH-CUT LEG SILHOUETTE.",
    details: [
      "86% POLYAMIDE / 14% ELASTANE",
      "4-WAY DIRECTIONAL TENSION KNIT",
      "SNAP GUSSET ENCLOSURE",
      "ANTI-SLIP MATTE FINISH"
    ],
    svgType: "bodysuit"
  },
  {
    id: "str-08-cycle-short",
    code: "STR-F-03",
    name: "STR HIGH-WAIST TIGHT SHORT",
    gender: "FEMALE",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "WASHED SLATE",
    sizes: ["0 (XS)", "1 (S/M)", "2 (L)"],
    defaultSize: "1 (S/M)",
    stock: 55,
    inStock: true,
    description: "HIGH-WAISTED COMPRESSION CYCLING SHORT. WIDE SUPPORTIVE WAISTBAND WITH ZERO FRONT SEAMS.",
    details: [
      "HEAVY-REBOUND PERFORMANCE KNIT",
      "CONTOUR BONDED FLATLOCK STITCHING",
      "NO DIG-IN RIBBED WAISTBAND",
      "MID-THIGH SCULPTING INSEAM"
    ],
    svgType: "biker"
  },
  {
    id: "str-09-visor",
    code: "STR-F-04",
    name: "STR MONOLITH VISOR SHIELD",
    gender: "FEMALE",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "MIRRORED OBSIDIAN",
    sizes: ["ONE SIZE"],
    defaultSize: "ONE SIZE",
    stock: 18,
    inStock: true,
    description: "SEAMLESS FRAMELESS POLYCARBONATE CURVED EYE SHIELD. ULTRA-FLEXIBLE TEMPLE WRAP.",
    details: [
      "100% UV400 MIRRORED POLYCARBONATE",
      "ZERO NOSE PAD AESTHETIC",
      "HYDROPHOBIC OLEOPHOBIC COATING",
      "INCLUDES PROTECTIVE HARD SLEEVE"
    ],
    svgType: "shades"
  },
  {
    id: "str-10-slide-f",
    code: "STR-F-05",
    name: "STR FEMME SAWTOOTH SLIDE",
    gender: "FEMALE",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "CHALK ASH",
    sizes: ["5", "6", "7", "8", "9", "10"],
    defaultSize: "7",
    stock: 50,
    inStock: true,
    description: "SCULPTED INJECTED FOAM PLATFORM SLIDE WITH CHUNKY SAWTOOTH UNDERSOLE GEOMETRY.",
    details: [
      "SINGLE-MOLD INJECTED EVA FOAM",
      "ARCHED ANATOMICAL FOOTBED",
      "AGGRESSIVE HORIZONTAL TRACTION",
      "ULTRA-LIGHTWEIGHT CUSHION"
    ],
    svgType: "slide"
  }
];

const INITIAL_ORDERS = [
  {
    id: "ORD-94812",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    customer: {
      name: "Marcus Vance",
      email: "m.vance@archive.design",
      country: "United States",
      address: "882 Broadway, New York, NY"
    },
    items: [
      { id: "str-01-pod", code: "STR-M-01", name: "STR POD SOCK BOOT", size: "2 (US 9-10.5)", price: 20, qty: 2 },
      { id: "str-03-hoodie", code: "STR-M-03", name: "STR DOUBLE FACED HOODIE", size: "2 (L)", price: 40, qty: 1 }
    ],
    total: 80,
    status: "FULFILLED"
  },
  {
    id: "ORD-94811",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    customer: {
      name: "Elena Rostova",
      email: "elena.r@berlin-mod.de",
      country: "Germany",
      address: "Torstraße 140, 10119 Berlin"
    },
    items: [
      { id: "str-06-crop-hoodie", code: "STR-F-01", name: "STR CROPPED DOUBLE HOODIE", size: "1 (M)", price: 40, qty: 1 },
      { id: "str-08-cycle-short", code: "STR-F-03", name: "STR HIGH-WAIST TIGHT SHORT", size: "1 (S/M)", price: 20, qty: 1 }
    ],
    total: 60,
    status: "PROCESSING"
  },
  {
    id: "ORD-94810",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    customer: {
      name: "Kenji Sato",
      email: "sato.k@shibuya-core.jp",
      country: "Japan",
      address: "1-12-8 Jinnan, Shibuya-ku, Tokyo"
    },
    items: [
      { id: "str-05-slide-m", code: "STR-M-05", name: "STR MONO SAWTOOTH SLIDE", size: "10", price: 20, qty: 1 },
      { id: "str-02-box-tee", code: "STR-M-02", name: "STR OVERSIZED BOX TEE", size: "2 (L)", price: 20, qty: 1 }
    ],
    total: 40,
    status: "FULFILLED"
  }
];

// =========================================================================
// SUPABASE CLOUD CREDENTIALS — Auto-connected
// =========================================================================
const SUPABASE_URL = 'https://gqmbowweuqcavfdtwgik.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbWJvd3dldXFjYXZmZHR3Z2lrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NDg2NzYsImV4cCI6MjEwODMyNDY3Nn0.efK2PCSBx5WRBpcLNl_U2SL79ZpqprIp9U8WKruJcYA';

class StoreService {
  constructor() {
    this.storageKeyProducts = 'STRCT_PRODUCTS_V1';
    this.storageKeyOrders = 'STRCT_ORDERS_V1';
    this.storageKeyConfig = 'STRCT_SUPABASE_CONFIG';
    this.supabaseClient = null;
    this.init();
  }

  init() {
    // Seed LocalStorage as offline fallback
    if (!localStorage.getItem(this.storageKeyProducts)) {
      localStorage.setItem(this.storageKeyProducts, JSON.stringify(INITIAL_CATALOG));
    }
    if (!localStorage.getItem(this.storageKeyOrders)) {
      localStorage.setItem(this.storageKeyOrders, JSON.stringify(INITIAL_ORDERS));
    }

    // Auto-connect to Supabase using hardcoded production credentials
    this.initSupabase();
  }

  initSupabase() {
    // Wait for the Supabase SDK to be ready on the window
    const tryConnect = () => {
      if (window.supabase) {
        try {
          this.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
          console.log('[STRCT] Supabase Cloud connected. Seeding remote catalog...');
          this.seedSupabaseIfEmpty();
        } catch (err) {
          console.error('[STRCT] Supabase connection failed, running on LocalStorage:', err);
          this.supabaseClient = null;
        }
      } else {
        // Retry in 200ms if SDK not loaded yet
        setTimeout(tryConnect, 200);
      }
    };
    tryConnect();
  }

  // Seed the remote products table if it is empty (first-time setup)
  async seedSupabaseIfEmpty() {
    if (!this.supabaseClient) return;
    try {
      const { data, error } = await this.supabaseClient
        .from('products')
        .select('id')
        .limit(1);
      if (!error && (!data || data.length === 0)) {
        console.log('[STRCT] Remote products table is empty — seeding initial catalog...');
        const { error: insertErr } = await this.supabaseClient
          .from('products')
          .insert(INITIAL_CATALOG);
        if (insertErr) {
          console.error('[STRCT] Failed to seed catalog:', insertErr.message);
        } else {
          console.log('[STRCT] Catalog seeded successfully into Supabase.');
        }
      }
    } catch (e) {
      console.warn('[STRCT] Seed check failed:', e);
    }
  }

  getSupabaseConfig() {
    return { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY, enabled: true };
  }

  saveSupabaseConfig(url, anonKey, enabled = true) {
    // Persist override if user wants to switch project
    localStorage.setItem(this.storageKeyConfig, JSON.stringify({ url, anonKey, enabled }));
    // Reconnect with new credentials
    try {
      if (window.supabase) {
        this.supabaseClient = window.supabase.createClient(url, anonKey);
        console.log('[STRCT] Supabase reconnected with new credentials.');
      }
    } catch (err) {
      console.error('[STRCT] Reconnect failed:', err);
    }
  }

  isCloudConnected() {
    return !!this.supabaseClient;
  }

  // --- PRODUCTS / INVENTORY ---

  async getProducts() {
    if (this.supabaseClient) {
      try {
        const { data, error } = await this.supabaseClient
          .from('products')
          .select('*')
          .order('id');
        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (e) {
        console.warn("Supabase fetch failed, falling back to local store:", e);
      }
    }

    const raw = localStorage.getItem(this.storageKeyProducts);
    return raw ? JSON.parse(raw) : INITIAL_CATALOG;
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find(p => p.id === id) || null;
  }

  async updateProduct(id, updates) {
    let products = await this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;

    products[index] = { ...products[index], ...updates };

    // Auto-update inStock flag if stock number dropped or increased
    if ('stock' in updates) {
      products[index].stock = Math.max(0, parseInt(products[index].stock) || 0);
      products[index].inStock = products[index].stock > 0;
    }

    localStorage.setItem(this.storageKeyProducts, JSON.stringify(products));

    if (this.supabaseClient) {
      try {
        await this.supabaseClient
          .from('products')
          .update(updates)
          .eq('id', id);
      } catch (e) {
        console.error("Supabase update error:", e);
      }
    }

    window.dispatchEvent(new CustomEvent('strct:inventory-updated', { detail: { productId: id, updated: products[index] } }));
    return products[index];
  }

  async updateStock(id, delta) {
    const product = await this.getProductById(id);
    if (!product) return null;
    const newStock = Math.max(0, (product.stock || 0) + delta);
    return await this.updateProduct(id, { stock: newStock });
  }

  // --- ORDERS / SALES / REVENUE ---

  async getOrders() {
    if (this.supabaseClient) {
      try {
        const { data, error } = await this.supabaseClient
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (e) {
        console.warn("Supabase fetch orders failed, falling back to local store:", e);
      }
    }

    const raw = localStorage.getItem(this.storageKeyOrders);
    return raw ? JSON.parse(raw) : INITIAL_ORDERS;
  }

  async createOrder({ customer, items, total }) {
    const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customer,
      items,
      total,
      status: 'PROCESSING'
    };

    // 1. Deduct stock from inventory
    const products = await this.getProducts();
    for (const item of items) {
      const pIndex = products.findIndex(p => p.id === item.id);
      if (pIndex !== -1) {
        products[pIndex].stock = Math.max(0, (products[pIndex].stock || 0) - item.qty);
        products[pIndex].inStock = products[pIndex].stock > 0;
      }
    }
    localStorage.setItem(this.storageKeyProducts, JSON.stringify(products));

    // 2. Save new order
    const orders = await this.getOrders();
    orders.unshift(newOrder);
    localStorage.setItem(this.storageKeyOrders, JSON.stringify(orders));

    // 3. Sync to Supabase if connected
    if (this.supabaseClient) {
      try {
        await this.supabaseClient.from('orders').insert([newOrder]);
        for (const item of items) {
          const prod = products.find(p => p.id === item.id);
          if (prod) {
            await this.supabaseClient.from('products').update({ stock: prod.stock, inStock: prod.inStock }).eq('id', item.id);
          }
        }
      } catch (e) {
        console.error("Failed to push order to Supabase:", e);
      }
    }

    window.dispatchEvent(new CustomEvent('strct:order-created', { detail: newOrder }));
    window.dispatchEvent(new CustomEvent('strct:inventory-updated'));
    return newOrder;
  }

  async updateOrderStatus(orderId, newStatus) {
    const orders = await this.getOrders();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return null;

    orders[idx].status = newStatus;
    localStorage.setItem(this.storageKeyOrders, JSON.stringify(orders));

    if (this.supabaseClient) {
      try {
        await this.supabaseClient.from('orders').update({ status: newStatus }).eq('id', orderId);
      } catch (e) {
        console.error("Supabase order update failed:", e);
      }
    }

    return orders[idx];
  }

  // --- ANALYTICS CALCULATIONS ---

  async getMetrics() {
    const orders = await this.getOrders();
    const products = await this.getProducts();

    const totalRevenue = orders.reduce((sum, ord) => sum + (Number(ord.total) || 0), 0);
    const totalOrders = orders.length;
    const totalUnitsSold = orders.reduce((sum, ord) => {
      const itemsCount = ord.items ? ord.items.reduce((iSum, itm) => iSum + (Number(itm.qty) || 1), 0) : 0;
      return sum + itemsCount;
    }, 0);

    const aov = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00";

    const totalInventoryUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= 10).length;
    const outOfStockCount = products.filter(p => !p.stock || p.stock <= 0).length;

    return {
      totalRevenue,
      totalOrders,
      totalUnitsSold,
      aov,
      totalInventoryUnits,
      lowStockCount,
      outOfStockCount
    };
  }

  resetToDefault() {
    localStorage.setItem(this.storageKeyProducts, JSON.stringify(INITIAL_CATALOG));
    localStorage.setItem(this.storageKeyOrders, JSON.stringify(INITIAL_ORDERS));
    window.dispatchEvent(new CustomEvent('strct:inventory-updated'));
  }
}

// Global instance
window.storeService = new StoreService();

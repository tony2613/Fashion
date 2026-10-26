// =========================================================================
// STRCT UNIFIED STORE & DATABASE SERVICE
// Supports:
// 1. Standalone / LocalStorage (Instant plug-and-play, zero config required)
// 2. Supabase Cloud PostgreSQL (Auto-connected with fallback)
// =========================================================================

const INITIAL_CATALOG = [
  // --- MALE COLLECTION ---
  {
    id: "str-01-pod",
    code: "STR-M-01",
    name: "STR POD SOCK BOOT",
    gender: "MALE",
    category: "FOOTWEAR",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "CARBON BLACK",
    colors: ["CARBON BLACK"],
    sizes: ["1 (US 7-8.5)", "2 (US 9-10.5)", "3 (US 11-13)"],
    defaultSize: "2 (US 9-10.5)",
    stock: 45,
    inStock: true,
    status: "Active",
    displayOrder: 1,
    description: "ERGONOMIC COMPRESSION KNIT SOCK BOOT. DUAL-POD TRACTION SYSTEM. ULTRALIGHT PACKABLE DESIGN.",
    details: [
      "100% REINFORCED STRETCH KNIT UPPER",
      "DUAL-SEGMENT RUBBER CHASSIS",
      "COLLAPSIBLE TRAVEL SILHOUETTE",
      "MENS UTILITY FIT PROFILE"
    ],
    svgType: "pods",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "True to size. If between sizes, size up.",
    variantMatrix: [
      { color: "CARBON BLACK", size: "1 (US 7-8.5)", stock: 15, available: true },
      { color: "CARBON BLACK", size: "2 (US 9-10.5)", stock: 20, available: true },
      { color: "CARBON BLACK", size: "3 (US 11-13)", stock: 10, available: true }
    ]
  },
  {
    id: "str-02-box-tee",
    code: "STR-M-02",
    name: "STR OVERSIZED BOX TEE",
    gender: "MALE",
    category: "TOPS",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "CONCRETE GREY",
    colors: ["CONCRETE GREY"],
    sizes: ["1 (M)", "2 (L)", "3 (XL)"],
    defaultSize: "2 (L)",
    stock: 80,
    inStock: true,
    status: "Active",
    displayOrder: 2,
    description: "BOXY WIDE-SHOULDER CREWNECK TEE. EXTREME DROP SEAM ARCHITECTURE. RAW HEM DETAILS.",
    details: [
      "320 GSM HEAVYWEIGHT CARDED COTTON",
      "MINERAL ENZYME STONE WASH",
      "SEAMLESS TUBULAR TORSO WEAVE",
      "SIGNATURE RELAXED DRAPE"
    ],
    svgType: "tee",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "Intentionally oversized fit. Box cut torso.",
    variantMatrix: [
      { color: "CONCRETE GREY", size: "1 (M)", stock: 25, available: true },
      { color: "CONCRETE GREY", size: "2 (L)", stock: 35, available: true },
      { color: "CONCRETE GREY", size: "3 (XL)", stock: 20, available: true }
    ]
  },
  {
    id: "str-03-hoodie",
    code: "STR-M-03",
    name: "STR DOUBLE FACED HOODIE",
    gender: "MALE",
    category: "TOPS",
    price: 40,
    currency: "$",
    season: "STRCT 01",
    colorway: "RAW CHARCOAL",
    colors: ["RAW CHARCOAL"],
    sizes: ["1 (M)", "2 (L)", "3 (XL)"],
    defaultSize: "2 (L)",
    stock: 35,
    inStock: true,
    status: "Active",
    displayOrder: 3,
    description: "DUAL-LAYER REVERSIBLE FLEECE PULLOVER. MINIMALIST DRAWSTRING-FREE OVERSIZED HOOD.",
    details: [
      "2x 450 GSM HEAVYWEIGHT FRENCH TERRY",
      "100% REVERSIBLE SEAMLESS WEAVE",
      "CONCEALED WAISTLINE HIP POCKETS",
      "COMPACTED RIBBED HEM AND CUFFS"
    ],
    svgType: "hoodie",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "Heavy double fleece drape. Standard oversized length.",
    variantMatrix: [
      { color: "RAW CHARCOAL", size: "1 (M)", stock: 10, available: true },
      { color: "RAW CHARCOAL", size: "2 (L)", stock: 15, available: true },
      { color: "RAW CHARCOAL", size: "3 (XL)", stock: 10, available: true }
    ]
  },
  {
    id: "str-04-cargo",
    code: "STR-M-04",
    name: "STR TACTICAL FLUID TROUSER",
    gender: "MALE",
    category: "BOTTOMS",
    price: 35,
    currency: "$",
    season: "STRCT 01",
    colorway: "EARTH CLAY",
    colors: ["EARTH CLAY"],
    sizes: ["1 (30-32)", "2 (33-35)", "3 (36-38)"],
    defaultSize: "2 (33-35)",
    stock: 28,
    inStock: true,
    status: "Active",
    displayOrder: 4,
    description: "WIDE-LEG PARACHUTE TROUSER WITH BUNGEE ANKLE CINCHES AND HIDDEN CARGO STORAGE.",
    details: [
      "MILITARY-GRADE COTTON RIPSTOP",
      "MAGNETIC CARGO COMPARTMENTS",
      "ARTICULATED KNEE DARTS",
      "INTERNAL BUNGEE HEM CORDS"
    ],
    svgType: "cargo",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "Elasticated waist with internal drawcord.",
    variantMatrix: [
      { color: "EARTH CLAY", size: "1 (30-32)", stock: 8, available: true },
      { color: "EARTH CLAY", size: "2 (33-35)", stock: 12, available: true },
      { color: "EARTH CLAY", size: "3 (36-38)", stock: 8, available: true }
    ]
  },
  {
    id: "str-05-slide-m",
    code: "STR-M-05",
    name: "STR MONO SAWTOOTH SLIDE",
    gender: "MALE",
    category: "FOOTWEAR",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "DESERT SAND",
    colors: ["DESERT SAND"],
    sizes: ["8", "9", "10", "11", "12", "13"],
    defaultSize: "10",
    stock: 65,
    inStock: true,
    status: "Active",
    displayOrder: 5,
    description: "MOLDED EVA ARCHITECTURAL SLIDE WITH AGGRESSIVE HORIZONTAL SAWTOOTH TREAD.",
    details: [
      "INJECTED HIGH-DENSITY EVA FOAM",
      "DEEP CONTOUR FOOTBED RECESSED CRADLE",
      "WATER-REPELLENT HYDROPHOBIC SURFACE",
      "ALL-TERRAIN TRACTION RIDGES"
    ],
    svgType: "slide",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "Whole sizes only. Order your normal sneaker size.",
    variantMatrix: [
      { color: "DESERT SAND", size: "8", stock: 10, available: true },
      { color: "DESERT SAND", size: "9", stock: 12, available: true },
      { color: "DESERT SAND", size: "10", stock: 15, available: true },
      { color: "DESERT SAND", size: "11", stock: 12, available: true },
      { color: "DESERT SAND", size: "12", stock: 10, available: true },
      { color: "DESERT SAND", size: "13", stock: 6, available: true }
    ]
  },

  // --- FEMALE COLLECTION ---
  {
    id: "str-06-crop-hoodie",
    code: "STR-F-01",
    name: "STR CROPPED DOUBLE HOODIE",
    gender: "FEMALE",
    category: "TOPS",
    price: 40,
    currency: "$",
    season: "STRCT 01",
    colorway: "RAW CHARCOAL",
    colors: ["RAW CHARCOAL"],
    sizes: ["0 (XS/S)", "1 (M)", "2 (L)"],
    defaultSize: "1 (M)",
    stock: 32,
    inStock: true,
    status: "Active",
    displayOrder: 6,
    description: "HIGH-RISE CROPPED DOUBLE LAYER FLEECE HOODIE. WIDE VOLUMINOUS SLEEVES AND RAW WAIST HEM.",
    details: [
      "2x 420 GSM DOUBLE-FACED COTTON",
      "CROPPED TORSO ARCHITECTURE",
      "EXTENDED DROP SHOULDER VOLUME",
      "DRAWSTRING-FREE MINIMAL HOOD"
    ],
    svgType: "crop-hoodie",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "High-waist cropped cut.",
    variantMatrix: [
      { color: "RAW CHARCOAL", size: "0 (XS/S)", stock: 10, available: true },
      { color: "RAW CHARCOAL", size: "1 (M)", stock: 14, available: true },
      { color: "RAW CHARCOAL", size: "2 (L)", stock: 8, available: true }
    ]
  },
  {
    id: "str-07-bodysuit",
    code: "STR-F-02",
    name: "STR SCULPT BODYSUIT",
    gender: "FEMALE",
    category: "TOPS",
    price: 25,
    currency: "$",
    season: "STRCT 01",
    colorway: "SHADOW ONYX",
    colors: ["SHADOW ONYX"],
    sizes: ["0 (XS)", "1 (S/M)", "2 (L)"],
    defaultSize: "1 (S/M)",
    stock: 40,
    inStock: true,
    status: "Active",
    displayOrder: 7,
    description: "SECOND-SKIN TECHNICAL SEAMLESS BODYSUIT. CREW COLLAR HIGH-CUT LEG SILHOUETTE.",
    details: [
      "86% POLYAMIDE / 14% ELASTANE",
      "4-WAY DIRECTIONAL TENSION KNIT",
      "SNAP GUSSET ENCLOSURE",
      "ANTI-SLIP MATTE FINISH"
    ],
    svgType: "bodysuit",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "High compression tension fit.",
    variantMatrix: [
      { color: "SHADOW ONYX", size: "0 (XS)", stock: 12, available: true },
      { color: "SHADOW ONYX", size: "1 (S/M)", stock: 18, available: true },
      { color: "SHADOW ONYX", size: "2 (L)", stock: 10, available: true }
    ]
  },
  {
    id: "str-08-cycle-short",
    code: "STR-F-03",
    name: "STR HIGH-WAIST TIGHT SHORT",
    gender: "FEMALE",
    category: "BOTTOMS",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "WASHED SLATE",
    colors: ["WASHED SLATE"],
    sizes: ["0 (XS)", "1 (S/M)", "2 (L)"],
    defaultSize: "1 (S/M)",
    stock: 55,
    inStock: true,
    status: "Active",
    displayOrder: 8,
    description: "HIGH-WAISTED COMPRESSION CYCLING SHORT. WIDE SUPPORTIVE WAISTBAND WITH ZERO FRONT SEAMS.",
    details: [
      "HEAVY-REBOUND PERFORMANCE KNIT",
      "CONTOUR BONDED FLATLOCK STITCHING",
      "NO DIG-IN RIBBED WAISTBAND",
      "MID-THIGH SCULPTING INSEAM"
    ],
    svgType: "biker",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "High-waist 8-inch inseam.",
    variantMatrix: [
      { color: "WASHED SLATE", size: "0 (XS)", stock: 15, available: true },
      { color: "WASHED SLATE", size: "1 (S/M)", stock: 25, available: true },
      { color: "WASHED SLATE", size: "2 (L)", stock: 15, available: true }
    ]
  },
  {
    id: "str-09-visor",
    code: "STR-F-04",
    name: "STR MONOLITH VISOR SHIELD",
    gender: "FEMALE",
    category: "ACCESSORIES",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "MIRRORED OBSIDIAN",
    colors: ["MIRRORED OBSIDIAN"],
    sizes: ["ONE SIZE"],
    defaultSize: "ONE SIZE",
    stock: 18,
    inStock: true,
    status: "Active",
    displayOrder: 9,
    description: "SEAMLESS FRAMELESS POLYCARBONATE CURVED EYE SHIELD. ULTRA-FLEXIBLE TEMPLE WRAP.",
    details: [
      "100% UV400 MIRRORED POLYCARBONATE",
      "ZERO NOSE PAD AESTHETIC",
      "HYDROPHOBIC OLEOPHOBIC COATING",
      "INCLUDES PROTECTIVE HARD SLEEVE"
    ],
    svgType: "shades",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "One size fits all. Ergonomic tension wrap.",
    variantMatrix: [
      { color: "MIRRORED OBSIDIAN", size: "ONE SIZE", stock: 18, available: true }
    ]
  },
  {
    id: "str-10-slide-f",
    code: "STR-F-05",
    name: "STR FEMME SAWTOOTH SLIDE",
    gender: "FEMALE",
    category: "FOOTWEAR",
    price: 20,
    currency: "$",
    season: "STRCT 01",
    colorway: "CHALK ASH",
    colors: ["CHALK ASH"],
    sizes: ["5", "6", "7", "8", "9", "10"],
    defaultSize: "7",
    stock: 50,
    inStock: true,
    status: "Active",
    displayOrder: 10,
    description: "SCULPTED INJECTED FOAM PLATFORM SLIDE WITH CHUNKY SAWTOOTH UNDERSOLE GEOMETRY.",
    details: [
      "SINGLE-MOLD INJECTED EVA FOAM",
      "ARCHED ANATOMICAL FOOTBED",
      "AGGRESSIVE HORIZONTAL TRACTION",
      "ULTRA-LIGHTWEIGHT CUSHION"
    ],
    svgType: "slide",
    images: [],
    primaryImage: "",
    sizingChartImage: "",
    sizingInfo: "Fits true to size.",
    variantMatrix: [
      { color: "CHALK ASH", size: "5", stock: 8, available: true },
      { color: "CHALK ASH", size: "6", stock: 10, available: true },
      { color: "CHALK ASH", size: "7", stock: 12, available: true },
      { color: "CHALK ASH", size: "8", stock: 10, available: true },
      { color: "CHALK ASH", size: "9", stock: 6, available: true },
      { color: "CHALK ASH", size: "10", stock: 4, available: true }
    ]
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
      { id: "str-01-pod", code: "STR-M-01", name: "STR POD SOCK BOOT", size: "2 (US 9-10.5)", color: "CARBON BLACK", price: 20, qty: 2 },
      { id: "str-03-hoodie", code: "STR-M-03", name: "STR DOUBLE FACED HOODIE", size: "2 (L)", color: "RAW CHARCOAL", price: 40, qty: 1 }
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
      { id: "str-06-crop-hoodie", code: "STR-F-01", name: "STR CROPPED DOUBLE HOODIE", size: "1 (M)", color: "RAW CHARCOAL", price: 40, qty: 1 },
      { id: "str-08-cycle-short", code: "STR-F-03", name: "STR HIGH-WAIST TIGHT SHORT", size: "1 (S/M)", color: "WASHED SLATE", price: 20, qty: 1 }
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
      { id: "str-05-slide-m", code: "STR-M-05", name: "STR MONO SAWTOOTH SLIDE", size: "10", color: "DESERT SAND", price: 20, qty: 1 },
      { id: "str-02-box-tee", code: "STR-M-02", name: "STR OVERSIZED BOX TEE", size: "2 (L)", color: "CONCRETE GREY", price: 20, qty: 1 }
    ],
    total: 40,
    status: "FULFILLED"
  }
];

const SUPABASE_URL = 'https://gqmbowweuqcavfdtwgik.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbWJvd3dldXFjYXZmZHR3Z2lrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NDg2NzYsImV4cCI6MjEwODMyNDY3Nn0.efK2PCSBx5WRBpcLNl_U2SL79ZpqprIp9U8WKruJcYA';

class StoreService {
  constructor() {
    this.storageKeyProducts = 'STRCT_PRODUCTS_V2';
    this.storageKeyOrders = 'STRCT_ORDERS_V2';
    this.storageKeyConfig = 'STRCT_SUPABASE_CONFIG';
    this.supabaseClient = null;
    this.init();
  }

  init() {
    // Seed LocalStorage with default catalog if not present
    if (!localStorage.getItem(this.storageKeyProducts)) {
      // Migrate older key if available
      const oldV1 = localStorage.getItem('STRCT_PRODUCTS_V1');
      if (oldV1) {
        try {
          const parsed = JSON.parse(oldV1);
          localStorage.setItem(this.storageKeyProducts, JSON.stringify(parsed));
        } catch {
          localStorage.setItem(this.storageKeyProducts, JSON.stringify(INITIAL_CATALOG));
        }
      } else {
        localStorage.setItem(this.storageKeyProducts, JSON.stringify(INITIAL_CATALOG));
      }
    }

    if (!localStorage.getItem(this.storageKeyOrders)) {
      const oldOrders = localStorage.getItem('STRCT_ORDERS_V1');
      if (oldOrders) {
        try {
          const parsed = JSON.parse(oldOrders);
          localStorage.setItem(this.storageKeyOrders, JSON.stringify(parsed));
        } catch {
          localStorage.setItem(this.storageKeyOrders, JSON.stringify(INITIAL_ORDERS));
        }
      } else {
        localStorage.setItem(this.storageKeyOrders, JSON.stringify(INITIAL_ORDERS));
      }
    }

    this.initSupabase();
  }

  initSupabase() {
    const tryConnect = () => {
      if (window.supabase) {
        try {
          const cfg = this.getSupabaseConfig();
          this.supabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey);
          console.log('[STRCT] Supabase Cloud client initialized.');
          this.seedSupabaseIfEmpty();
        } catch (err) {
          console.error('[STRCT] Supabase client init error:', err);
          this.supabaseClient = null;
        }
      } else {
        setTimeout(tryConnect, 200);
      }
    };
    tryConnect();
  }

  async seedSupabaseIfEmpty() {
    if (!this.supabaseClient) return;
    try {
      const { data, error } = await this.supabaseClient
        .from('products')
        .select('id')
        .limit(1);

      if (!error && (!data || data.length === 0)) {
        console.log('[STRCT] Supabase products empty — seeding initial catalog...');
        // Insert catalog items that conform to schema
        const toInsert = INITIAL_CATALOG.map(p => ({
          id: p.id,
          code: p.code,
          name: p.name,
          gender: p.gender,
          price: p.price,
          currency: p.currency || '$',
          season: p.season,
          colorway: p.colorway,
          sizes: p.sizes,
          default_size: p.defaultSize,
          stock: p.stock,
          in_stock: p.inStock,
          description: p.description,
          details: p.details,
          svg_type: p.svgType
        }));
        const { error: insertErr } = await this.supabaseClient.from('products').insert(toInsert);
        if (insertErr) {
          console.warn('[STRCT] Supabase insert policy blocked seeding (RLS active):', insertErr.message);
        } else {
          console.log('[STRCT] Catalog successfully seeded to Supabase Cloud.');
        }
      }
    } catch (e) {
      console.warn('[STRCT] Seed check caught:', e);
    }
  }

  getSupabaseConfig() {
    const stored = localStorage.getItem(this.storageKeyConfig);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.url && parsed.anonKey) return parsed;
      } catch {}
    }
    return { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY, enabled: true };
  }

  saveSupabaseConfig(url, anonKey, enabled = true) {
    localStorage.setItem(this.storageKeyConfig, JSON.stringify({ url, anonKey, enabled }));
    try {
      if (window.supabase) {
        this.supabaseClient = window.supabase.createClient(url, anonKey);
        console.log('[STRCT] Supabase credentials updated.');
      }
    } catch (err) {
      console.error('[STRCT] Reconnect failed:', err);
    }
  }

  isCloudConnected() {
    return !!this.supabaseClient;
  }

  // --- PRODUCTS CRUD ---

  async getProducts() {
    if (this.supabaseClient) {
      try {
        const { data, error } = await this.supabaseClient
          .from('products')
          .select('*')
          .order('id');
        if (!error && data && data.length > 0) {
          // Normalize Supabase snake_case columns if present
          return data.map(p => ({
            ...p,
            defaultSize: p.default_size || p.defaultSize,
            inStock: p.in_stock !== undefined ? p.in_stock : p.inStock,
            svgType: p.svg_type || p.svgType,
            status: p.status || (p.in_stock ? 'Active' : 'Draft'),
            colors: p.colors || (p.colorway ? [p.colorway] : []),
            sizes: Array.isArray(p.sizes) ? p.sizes : (typeof p.sizes === 'string' ? JSON.parse(p.sizes) : []),
            images: Array.isArray(p.images) ? p.images : [],
            primaryImage: p.primary_image || p.primaryImage || '',
            sizingChartImage: p.sizing_chart_image || p.sizingChartImage || '',
            sizingInfo: p.sizing_info || p.sizingInfo || '',
            variantMatrix: Array.isArray(p.variant_matrix) ? p.variant_matrix : (Array.isArray(p.variantMatrix) ? p.variantMatrix : [])
          }));
        }
      } catch (e) {
        console.warn("[STRCT] Supabase getProducts failed, using localStorage:", e);
      }
    }

    const raw = localStorage.getItem(this.storageKeyProducts);
    return raw ? JSON.parse(raw) : INITIAL_CATALOG;
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find(p => p.id === id) || null;
  }

  async createProduct(productData) {
    const products = await this.getProducts();
    const id = productData.id || `str-${Date.now()}`;
    const newProduct = {
      ...productData,
      id,
      stock: parseInt(productData.stock) || 0,
      price: parseFloat(productData.price) || 20,
      currency: productData.currency || '$',
      status: productData.status || 'Active',
      inStock: (parseInt(productData.stock) || 0) > 0 && productData.status === 'Active',
      colors: productData.colors || [],
      sizes: productData.sizes || [],
      defaultSize: productData.defaultSize || (productData.sizes && productData.sizes[0]) || '',
      images: productData.images || [],
      primaryImage: productData.primaryImage || (productData.images && productData.images[0]) || '',
      details: productData.details || [],
      variantMatrix: productData.variantMatrix || []
    };

    products.unshift(newProduct);
    localStorage.setItem(this.storageKeyProducts, JSON.stringify(products));

    if (this.supabaseClient) {
      try {
        await this.supabaseClient.from('products').insert([{
          id: newProduct.id,
          code: newProduct.code,
          name: newProduct.name,
          gender: newProduct.gender,
          price: newProduct.price,
          currency: newProduct.currency,
          season: newProduct.season || 'STRCT 01',
          colorway: newProduct.colorway || (newProduct.colors[0] || 'MONO'),
          sizes: newProduct.sizes,
          default_size: newProduct.defaultSize,
          stock: newProduct.stock,
          in_stock: newProduct.inStock,
          description: newProduct.description,
          details: newProduct.details,
          svg_type: newProduct.svgType || 'tee'
        }]);
      } catch (e) {
        console.warn("[STRCT] Supabase insert caught:", e);
      }
    }

    window.dispatchEvent(new CustomEvent('strct:inventory-updated', { detail: { product: newProduct } }));
    return newProduct;
  }

  async updateProduct(id, updates) {
    let products = await this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;

    products[index] = { ...products[index], ...updates };

    if ('stock' in updates) {
      products[index].stock = Math.max(0, parseInt(products[index].stock) || 0);
      products[index].inStock = products[index].stock > 0 && products[index].status !== 'Archived';
    }

    if (updates.status) {
      products[index].inStock = products[index].stock > 0 && updates.status === 'Active';
    }

    localStorage.setItem(this.storageKeyProducts, JSON.stringify(products));

    if (this.supabaseClient) {
      try {
        const supaUpdates = {};
        if ('name' in updates) supaUpdates.name = updates.name;
        if ('price' in updates) supaUpdates.price = updates.price;
        if ('stock' in updates) supaUpdates.stock = updates.stock;
        if ('inStock' in updates) supaUpdates.in_stock = updates.inStock;
        if ('description' in updates) supaUpdates.description = updates.description;
        if ('gender' in updates) supaUpdates.gender = updates.gender;
        if ('code' in updates) supaUpdates.code = updates.code;
        if (Object.keys(supaUpdates).length > 0) {
          await this.supabaseClient.from('products').update(supaUpdates).eq('id', id);
        }
      } catch (e) {
        console.warn("[STRCT] Supabase update caught:", e);
      }
    }

    window.dispatchEvent(new CustomEvent('strct:inventory-updated', { detail: { productId: id, updated: products[index] } }));
    return products[index];
  }

  async deleteProduct(id) {
    let products = await this.getProducts();
    products = products.filter(p => p.id !== id);
    localStorage.setItem(this.storageKeyProducts, JSON.stringify(products));

    if (this.supabaseClient) {
      try {
        await this.supabaseClient.from('products').delete().eq('id', id);
      } catch (e) {
        console.warn("[STRCT] Supabase delete caught:", e);
      }
    }

    window.dispatchEvent(new CustomEvent('strct:inventory-updated', { detail: { deletedId: id } }));
    return true;
  }

  async updateStock(id, delta) {
    const product = await this.getProductById(id);
    if (!product) return null;
    const newStock = Math.max(0, (product.stock || 0) + delta);
    return await this.updateProduct(id, { stock: newStock });
  }

  // --- ORDERS / SALES ---

  async getOrders() {
    if (this.supabaseClient) {
      try {
        const { data, error } = await this.supabaseClient
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          return data.map(o => ({
            ...o,
            createdAt: o.created_at || o.createdAt
          }));
        }
      } catch (e) {
        console.warn("[STRCT] Supabase getOrders caught:", e);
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

    // Deduct stock from inventory
    const products = await this.getProducts();
    for (const item of items) {
      const pIndex = products.findIndex(p => p.id === item.id);
      if (pIndex !== -1) {
        products[pIndex].stock = Math.max(0, (products[pIndex].stock || 0) - (item.qty || 1));
        products[pIndex].inStock = products[pIndex].stock > 0;
        // Also deduct variant matrix if applicable
        if (products[pIndex].variantMatrix && item.size) {
          const v = products[pIndex].variantMatrix.find(vm => vm.size === item.size && (!item.color || vm.color === item.color));
          if (v) {
            v.stock = Math.max(0, (v.stock || 0) - (item.qty || 1));
            v.available = v.stock > 0;
          }
        }
      }
    }
    localStorage.setItem(this.storageKeyProducts, JSON.stringify(products));

    const orders = await this.getOrders();
    orders.unshift(newOrder);
    localStorage.setItem(this.storageKeyOrders, JSON.stringify(orders));

    if (this.supabaseClient) {
      try {
        await this.supabaseClient.from('orders').insert([newOrder]);
        for (const item of items) {
          const prod = products.find(p => p.id === item.id);
          if (prod) {
            await this.supabaseClient.from('products').update({ stock: prod.stock, in_stock: prod.inStock }).eq('id', item.id);
          }
        }
      } catch (e) {
        console.warn("[STRCT] Supabase push order caught:", e);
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
        console.warn("[STRCT] Supabase order update caught:", e);
      }
    }

    return orders[idx];
  }

  // --- ANALYTICS ---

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

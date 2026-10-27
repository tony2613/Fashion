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

// =========================================================================
// STRCT STORE SERVICE
//
// Two modes, and the mode is always explicit:
//   cloud — Supabase is configured and the SDK loaded. Every read and write
//           goes to Postgres. RLS decides what this browser may do.
//   local — no Supabase. Data lives in this browser only. DEMO MODE.
//
// The previous version mixed the two: when the cloud returned zero rows it
// silently fell back to a seeded catalogue, which made every visitor their
// own database. That fallback is gone on purpose. An empty catalogue is now
// reported as empty.
// =========================================================================

const SUPABASE_URL = 'https://gqmbowweuqcavfdtwgik.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbWJvd3dldXFjYXZmZHR3Z2lrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NDg2NzYsImV4cCI6MjEwODMyNDY3Nn0.efK2PCSBx5WRBpcLNl_U2SL79ZpqprIp9U8WKruJcYA';

const STORAGE_KEYS = {
  products: 'STRCT_PRODUCTS_V2',
  orders: 'STRCT_ORDERS_V2',
  config: 'STRCT_SUPABASE_CONFIG',
  myOrders: 'STRCT_MY_ORDERS_V1'
};

const IMAGE_BUCKET = 'product-images';

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return value.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

// Supabase returns errors in the response instead of throwing. Anything that
// forgets to look at `error` reports success while the write was rejected —
// which is exactly how the old admin panel lost every save.
function unwrap(result, context) {
  if (!result) throw new Error(`[STRCT] ${context}: no response from database`);
  if (result.error) {
    const message = result.error.message || String(result.error);
    const err = new Error(`[STRCT] ${context}: ${message}`);
    err.code = result.error.code;
    err.details = result.error.details;
    throw err;
  }
  return result.data;
}

function rowToProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code || '',
    name: row.name || '',
    gender: row.gender || 'MALE',
    category: row.category || 'APPAREL',
    price: toNumber(row.price, 0),
    salePrice: row.sale_price === null || row.sale_price === undefined ? null : toNumber(row.sale_price, 0),
    currency: row.currency || '$',
    season: row.season || 'STRCT 01',
    colorway: row.colorway || 'MONO',
    colors: asArray(row.colors),
    sizes: asArray(row.sizes),
    defaultSize: row.default_size || '',
    stock: toNumber(row.stock, 0),
    inStock: Boolean(row.in_stock),
    status: row.status || 'Active',
    description: row.description || '',
    details: asArray(row.details),
    images: asArray(row.images),
    primaryImage: row.primary_image || '',
    sizingChartImage: row.sizing_chart_image || '',
    sizingInfo: row.sizing_info || '',
    displayOrder: toNumber(row.display_order, 0),
    variantMatrix: asArray(row.variant_matrix),
    svgType: row.svg_type || 'tee'
  };
}

function productToRow(product) {
  return {
    id: product.id,
    code: product.code,
    name: product.name,
    gender: product.gender,
    category: product.category,
    price: product.price,
    sale_price: product.salePrice,
    currency: product.currency,
    season: product.season,
    colorway: product.colorway,
    colors: product.colors,
    sizes: product.sizes,
    default_size: product.defaultSize,
    stock: product.stock,
    in_stock: product.inStock,
    status: product.status,
    description: product.description,
    details: product.details,
    images: product.images,
    primary_image: product.primaryImage,
    sizing_chart_image: product.sizingChartImage,
    sizing_info: product.sizingInfo,
    display_order: product.displayOrder,
    variant_matrix: product.variantMatrix,
    svg_type: product.svgType
  };
}

function normaliseProduct(input, existing) {
  const p = Object.assign({}, existing || {}, input || {});
  p.id = p.id || `str-${Date.now()}`;
  p.price = toNumber(p.price, 0);
  p.salePrice = (p.salePrice === null || p.salePrice === '' || p.salePrice === undefined)
    ? null
    : toNumber(p.salePrice, 0);
  p.stock = Math.max(0, parseInt(p.stock, 10) || 0);
  p.colors = asArray(p.colors);
  p.sizes = asArray(p.sizes);
  p.details = asArray(p.details);
  p.images = asArray(p.images);
  p.variantMatrix = asArray(p.variantMatrix);
  p.currency = p.currency || '$';
  p.status = p.status || 'Active';
  p.category = p.category || 'APPAREL';
  p.season = p.season || 'STRCT 01';
  p.colorway = p.colorway || p.colors[0] || 'MONO';
  p.defaultSize = p.defaultSize || p.sizes[0] || '';
  p.primaryImage = p.primaryImage || p.images[0] || '';
  p.displayOrder = toNumber(p.displayOrder, 0);
  p.svgType = p.svgType || 'tee';
  // Derived, never trusted from the caller: a dismissed product has no stock
  // available even if the count is still positive.
  p.inStock = p.status === 'Active' && p.stock > 0;
  return p;
}

class StoreService {
  constructor() {
    this.supabaseClient = null;
    this.session = null;
    this.mode = 'local';
    this.authListeners = [];
    this.ready = this.init();
  }

  // --- INITIALISATION -----------------------------------------------------

  async init() {
    this.seedLocalIfEmpty();
    await this.initSupabase();
    return this;
  }

  async initSupabase() {
    const cfg = this.getSupabaseConfig();
    if (!cfg || !cfg.url || !cfg.anonKey) {
      this.mode = 'local';
      return this;
    }

    // The SDK is a blocking <script>, but give slow CDNs a bounded window
    // rather than the old unbounded setTimeout loop.
    for (let attempt = 0; attempt < 50 && typeof window.supabase === 'undefined'; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    if (typeof window.supabase === 'undefined') {
      console.warn('[STRCT] Supabase SDK not available — running in LOCAL DEMO MODE. Data will not persist beyond this browser.');
      this.mode = 'local';
      return this;
    }

    try {
      this.supabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true }
      });

      const { data } = await this.supabaseClient.auth.getSession();
      this.session = data ? data.session : null;
      this.mode = 'cloud';

      this.supabaseClient.auth.onAuthStateChange((_event, session) => {
        this.session = session;
        this.authListeners.forEach(fn => {
          try { fn(session); } catch (err) { console.error('[STRCT] auth listener failed:', err); }
        });
      });
    } catch (err) {
      console.error('[STRCT] Supabase init failed — falling back to LOCAL DEMO MODE:', err);
      this.supabaseClient = null;
      this.session = null;
      this.mode = 'local';
    }

    return this;
  }

  // --- MODE / AUTH --------------------------------------------------------

  getMode() {
    return this.mode;
  }

  isCloudConnected() {
    return this.mode === 'cloud' && Boolean(this.supabaseClient);
  }

  isAuthenticated() {
    return Boolean(this.session && this.session.user);
  }

  currentUserEmail() {
    return this.session && this.session.user ? this.session.user.email : null;
  }

  requireAuth(action) {
    if (!this.isCloudConnected()) {
      throw new Error('No database is connected. Connect Supabase before managing the store.');
    }
    if (!this.isAuthenticated()) {
      throw new Error(`You must sign in as an administrator to ${action}.`);
    }
  }

  async signIn(email, password) {
    if (!this.isCloudConnected()) {
      throw new Error('No database is connected, so there is nothing to sign in to.');
    }
    const { data, error } = await this.supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      const err = new Error(error.message || 'Sign in failed.');
      err.code = error.code;
      throw err;
    }
    this.session = data.session;
    return data.session;
  }

  async signOut() {
    if (!this.isCloudConnected()) {
      this.session = null;
      return;
    }
    const { error } = await this.supabaseClient.auth.signOut();
    this.session = null;
    if (error) throw new Error(error.message || 'Sign out failed.');
  }

  onAuthChange(listener) {
    this.authListeners.push(listener);
    return () => {
      this.authListeners = this.authListeners.filter(fn => fn !== listener);
    };
  }

  // --- CONFIG -------------------------------------------------------------

  getSupabaseConfig() {
    const stored = localStorage.getItem(STORAGE_KEYS.config);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.url && parsed.anonKey) return parsed;
      } catch {
        /* fall through to defaults */
      }
    }
    return { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY };
  }

  saveSupabaseConfig(url, anonKey) {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify({ url, anonKey }));
    window.location.reload();
  }

  // --- LOCAL MODE PLUMBING ------------------------------------------------

  seedLocalIfEmpty() {
    if (!localStorage.getItem(STORAGE_KEYS.products)) {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(INITIAL_CATALOG));
    }
    if (!localStorage.getItem(STORAGE_KEYS.orders)) {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(INITIAL_ORDERS));
    }
  }

  readLocalProducts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.products);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  writeLocalProducts(list) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(list));
  }

  readLocalOrders() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.orders);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  writeLocalOrders(list) {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(list));
  }

  emitInventory(detail) {
    window.dispatchEvent(new CustomEvent('strct:inventory-updated', { detail }));
  }

  emitOrder(order) {
    window.dispatchEvent(new CustomEvent('strct:order-created', { detail: order }));
  }

  // --- PRODUCTS -----------------------------------------------------------

  async getProducts(options) {
    const includeInactive = Boolean(options && options.includeInactive);

    if (this.isCloudConnected()) {
      const result = await this.supabaseClient
        .from('products').select('*');

      // A failure here must surface. Returning [] would hide a broken query
      // behind a "nothing in stock" message.
      const rows = unwrap(result, 'Loading products');
      return (rows || [])
        .map(rowToProduct)
        .sort((a, b) => (a.displayOrder - b.displayOrder) || String(a.id).localeCompare(String(b.id)))
        .filter(p => includeInactive || p.status === 'Active');
    }

    const list = this.readLocalProducts().map(p => normaliseProduct(p, p));
    return includeInactive ? list : list.filter(p => p.status === 'Active');
  }

  async getProductById(id) {
    const products = await this.getProducts({ includeInactive: true });
    return products.find(p => p.id === id) || null;
  }

  async createProduct(data) {
    const product = normaliseProduct(data);
    this.requireAuth('add products');
    const row = productToRow(product);
    unwrap(
      await this.supabaseClient.from('products').insert([row]).select().single(),
      'Saving new product'
    );
    this.emitInventory(product);
    return product;
  }

  async updateProduct(id, updates) {
    this.requireAuth('edit products');

    const existingResult = await this.supabaseClient
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    const existing = rowToProduct(unwrap(existingResult, 'Loading product'));
    if (!existing) throw new Error(`Product ${id} no longer exists.`);

    const merged = normaliseProduct(updates, existing);
    merged.id = id;

    unwrap(
      await this.supabaseClient.from('products').update(productToRow(merged)).eq('id', id).select().single(),
      'Updating product'
    );

    this.emitInventory(merged);
    return merged;
  }

  async deleteProduct(id) {
    this.requireAuth('delete products');
    unwrap(
      await this.supabaseClient.from('products').delete().eq('id', id),
      'Deleting product'
    );
    this.emitInventory({ deletedId: id });
    return true;
  }

  async updateStock(id, delta) {
    const product = await this.getProductById(id);
    if (!product) throw new Error(`Product ${id} not found.`);
    const stock = Math.max(0, product.stock + delta);
    return this.updateProduct(id, { stock });
  }

  // --- IMAGES -------------------------------------------------------------

  async uploadProductImage(file) {
    this.requireAuth('upload images');

    if (!file.type || !file.type.startsWith('image/')) {
      throw new Error(`"${file.name}" is not an image.`);
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error(`"${file.name}" is larger than 8 MB. Resize it before uploading.`);
    }

    const extension = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension || 'jpg'}`;

    const { error } = await this.supabaseClient
      .storage
      .from(IMAGE_BUCKET)
      .upload(path, file, { cacheControl: '31536000', upsert: false });

    if (error) {
      throw new Error(`Uploading image: ${error.message}. Check the "${IMAGE_BUCKET}" bucket and its policies.`);
    }

    const { data } = this.supabaseClient.storage.from(IMAGE_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  // --- ORDERS -------------------------------------------------------------

  // Stock is decremented and prices are taken server-side by the place_order
  // function. The client cannot set its own price or oversell a size.
  async createOrder(payload) {
    const customer = payload.customer || {};
    const items = (payload.items || []).map(item => ({
      id: item.id,
      size: item.size,
      color: item.color,
      qty: Math.max(1, parseInt(item.qty, 10) || 1)
    }));

    if (!items.length) throw new Error('Your bag is empty.');

    if (this.isCloudConnected()) {
      const { data, error } = await this.supabaseClient.rpc('place_order', {
        p_customer: customer,
        p_items: items
      });

      if (error) {
        const err = new Error(error.message || 'Could not place the order.');
        err.code = error.code;
        throw err;
      }

      const order = Array.isArray(data) ? data[0] : data;
      const normalised = {
        id: order.order_id,
        total: toNumber(order.order_total, 0),
        status: order.order_status || 'PROCESSING',
        createdAt: order.created_at
      };

      this.emitOrder(normalised);
      this.emitInventory({ orderId: normalised.id });
      return normalised;
    }

    // Local demo checkout: no authorisation, no concurrency control.
    const products = this.readLocalProducts();
    for (const item of items) {
      const target = products.find(p => p.id === item.id);
      if (!target) throw new Error(`Product ${item.id} no longer exists.`);
      if (target.status !== 'Active') throw new Error(`${target.name} is not available.`);
      if (target.stock < item.qty) {
        throw new Error(`Only ${target.stock} left of ${target.name}.`);
      }
    }

    let total = 0;
    const orderItems = items.map(item => {
      const target = products.find(p => p.id === item.id);
      const unitPrice = target.salePrice != null ? target.salePrice : target.price;
      target.stock -= item.qty;
      target.inStock = target.stock > 0;
      total += unitPrice * item.qty;
      return {
        id: target.id,
        code: target.code,
        name: target.name,
        size: item.size,
        color: item.color,
        price: unitPrice,
        qty: item.qty
      };
    });

    const order = {
      id: `ORD-${Date.now().toString().slice(-8)}`,
      createdAt: new Date().toISOString(),
      customer,
      items: orderItems,
      total,
      status: 'PROCESSING'
    };

    this.writeLocalProducts(products);
    const orders = this.readLocalOrders();
    orders.unshift(order);
    this.writeLocalOrders(orders);

    this.emitOrder(order);
    this.emitInventory({ orderId: order.id });
    return order;
  }

  async getOrders() {
    if (this.isCloudConnected()) {
      this.requireAuth('read orders');
      const result = await this.supabaseClient
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      const rows = unwrap(result, 'Loading orders');
      return (rows || []).map(row => ({
        id: row.id,
        createdAt: row.created_at,
        customer: row.customer || {},
        items: asArray(row.items),
        total: toNumber(row.total, 0),
        status: row.status || 'PROCESSING'
      }));
    }
    return this.readLocalOrders();
  }

  async updateOrderStatus(orderId, newStatus) {
    this.requireAuth('update orders');
    unwrap(
      await this.supabaseClient.from('orders').update({ status: newStatus }).eq('id', orderId),
      'Updating order status'
    );

    if (newStatus === 'CANCELLED') {
      // Put the units back. The order row keeps its items for the audit trail.
      const rows = unwrap(
        await this.supabaseClient.from('orders').select('items').eq('id', orderId).maybeSingle(),
        'Reloading order'
      );
      const items = rows ? asArray(rows.items) : [];
      for (const item of items) {
        try {
          const product = await this.getProductById(item.id);
          if (product) await this.updateProduct(product.id, { stock: product.stock + (item.qty || 1) });
        } catch (err) {
          console.warn('[STRCT] Could not restock cancelled order item:', err);
        }
      }
    }

    this.emitInventory({ orderId });
    const orders = await this.getOrders();
    return orders.find(o => o.id === orderId) || null;
  }

  // --- ANALYTICS ----------------------------------------------------------

  async getMetrics() {
    const [orders, products] = await Promise.all([
      this.getOrders(),
      this.getProducts({ includeInactive: true })
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + toNumber(order.total, 0), 0);
    const totalOrders = orders.length;
    const totalUnitsSold = orders.reduce((sum, order) => {
      const items = asArray(order.items);
      return sum + items.reduce((inner, item) => inner + toNumber(item.qty, 1), 0);
    }, 0);

    return {
      totalRevenue,
      totalOrders,
      totalUnitsSold,
      aov: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00',
      totalInventoryUnits: products.reduce((sum, p) => sum + toNumber(p.stock, 0), 0),
      lowStockCount: products.filter(p => p.stock > 0 && p.stock <= 10).length,
      outOfStockCount: products.filter(p => p.stock <= 0).length
    };
  }

  // --- DEMO RESET ---------------------------------------------------------

  resetToDefault() {
    if (this.isCloudConnected()) {
      throw new Error('Reset is only available in local demo mode. It will not touch the production database.');
    }
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(INITIAL_CATALOG));
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(INITIAL_ORDERS));
    this.emitInventory();
  }
}

// Global instance. `ready` resolves once the cloud session has been restored,
// so callers can await it before rendering.
window.storeService = new StoreService();
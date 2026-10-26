// =========================================================
// STRCT PRODUCT CATALOG - STRICTLY MALE & FEMALE DIVIDED
// =========================================================

// Fallback seed catalog
const PRODUCTS = [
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
    colors: ["CARBON BLACK"],
    sizes: ["1 (US 7-8.5)", "2 (US 9-10.5)", "3 (US 11-13)"],
    defaultSize: "2 (US 9-10.5)",
    inStock: true,
    stock: 45,
    status: "Active",
    description: "ERGONOMIC COMPRESSION KNIT SOCK BOOT. DUAL-POD TRACTION SYSTEM. ULTRALIGHT PACKABLE DESIGN.",
    details: [
      "100% REINFORCED STRETCH KNIT UPPER",
      "DUAL-SEGMENT RUBBER CHASSIS",
      "COLLAPSIBLE TRAVEL SILHOUETTE",
      "MENS UTILITY FIT PROFILE"
    ],
    svgType: "pods",
    images: []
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
    colors: ["CONCRETE GREY"],
    sizes: ["1 (M)", "2 (L)", "3 (XL)"],
    defaultSize: "2 (L)",
    inStock: true,
    stock: 80,
    status: "Active",
    description: "BOXY WIDE-SHOULDER CREWNECK TEE. EXTREME DROP SEAM ARCHITECTURE. RAW HEM DETAILS.",
    details: [
      "320 GSM HEAVYWEIGHT CARDED COTTON",
      "MINERAL ENZYME STONE WASH",
      "SEAMLESS TUBULAR TORSO WEAVE",
      "SIGNATURE RELAXED DRAPE"
    ],
    svgType: "tee",
    images: []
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
    colors: ["RAW CHARCOAL"],
    sizes: ["1 (M)", "2 (L)", "3 (XL)"],
    defaultSize: "2 (L)",
    inStock: true,
    stock: 35,
    status: "Active",
    description: "DUAL-LAYER REVERSIBLE FLEECE PULLOVER. MINIMALIST DRAWSTRING-FREE OVERSIZED HOOD.",
    details: [
      "2x 450 GSM HEAVYWEIGHT FRENCH TERRY",
      "100% REVERSIBLE SEAMLESS WEAVE",
      "CONCEALED WAISTLINE HIP POCKETS",
      "COMPACTED RIBBED HEM AND CUFFS"
    ],
    svgType: "hoodie",
    images: []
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
    colors: ["EARTH CLAY"],
    sizes: ["1 (30-32)", "2 (33-35)", "3 (36-38)"],
    defaultSize: "2 (33-35)",
    inStock: true,
    stock: 28,
    status: "Active",
    description: "WIDE-LEG PARACHUTE TROUSER WITH BUNGEE ANKLE CINCHES AND HIDDEN CARGO STORAGE.",
    details: [
      "MILITARY-GRADE COTTON RIPSTOP",
      "MAGNETIC CARGO COMPARTMENTS",
      "ARTICULATED KNEE DARTS",
      "INTERNAL BUNGEE HEM CORDS"
    ],
    svgType: "cargo",
    images: []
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
    colors: ["DESERT SAND"],
    sizes: ["8", "9", "10", "11", "12", "13"],
    defaultSize: "10",
    inStock: true,
    stock: 65,
    status: "Active",
    description: "MOLDED EVA ARCHITECTURAL SLIDE WITH AGGRESSIVE HORIZONTAL SAWTOOTH TREAD.",
    details: [
      "INJECTED HIGH-DENSITY EVA FOAM",
      "DEEP CONTOUR FOOTBED RECESSED CRADLE",
      "WATER-REPELLENT HYDROPHOBIC SURFACE",
      "ALL-TERRAIN TRACTION RIDGES"
    ],
    svgType: "slide",
    images: []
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
    colors: ["RAW CHARCOAL"],
    sizes: ["0 (XS/S)", "1 (M)", "2 (L)"],
    defaultSize: "1 (M)",
    inStock: true,
    stock: 32,
    status: "Active",
    description: "HIGH-RISE CROPPED DOUBLE LAYER FLEECE HOODIE. WIDE VOLUMINOUS SLEEVES AND RAW WAIST HEM.",
    details: [
      "2x 420 GSM DOUBLE-FACED COTTON",
      "CROPPED TORSO ARCHITECTURE",
      "EXTENDED DROP SHOULDER VOLUME",
      "DRAWSTRING-FREE MINIMAL HOOD"
    ],
    svgType: "crop-hoodie",
    images: []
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
    colors: ["SHADOW ONYX"],
    sizes: ["0 (XS)", "1 (S/M)", "2 (L)"],
    defaultSize: "1 (S/M)",
    inStock: true,
    stock: 40,
    status: "Active",
    description: "SECOND-SKIN TECHNICAL SEAMLESS BODYSUIT. CREW COLLAR HIGH-CUT LEG SILHOUETTE.",
    details: [
      "86% POLYAMIDE / 14% ELASTANE",
      "4-WAY DIRECTIONAL TENSION KNIT",
      "SNAP GUSSET ENCLOSURE",
      "ANTI-SLIP MATTE FINISH"
    ],
    svgType: "bodysuit",
    images: []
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
    colors: ["WASHED SLATE"],
    sizes: ["0 (XS)", "1 (S/M)", "2 (L)"],
    defaultSize: "1 (S/M)",
    inStock: true,
    stock: 55,
    status: "Active",
    description: "HIGH-WAISTED COMPRESSION CYCLING SHORT. WIDE SUPPORTIVE WAISTBAND WITH ZERO FRONT SEAMS.",
    details: [
      "HEAVY-REBOUND PERFORMANCE KNIT",
      "CONTOUR BONDED FLATLOCK STITCHING",
      "NO DIG-IN RIBBED WAISTBAND",
      "MID-THIGH SCULPTING INSEAM"
    ],
    svgType: "biker",
    images: []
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
    colors: ["MIRRORED OBSIDIAN"],
    sizes: ["ONE SIZE"],
    defaultSize: "ONE SIZE",
    inStock: true,
    stock: 18,
    status: "Active",
    description: "SEAMLESS FRAMELESS POLYCARBONATE CURVED EYE SHIELD. ULTRA-FLEXIBLE TEMPLE WRAP.",
    details: [
      "100% UV400 MIRRORED POLYCARBONATE",
      "ZERO NOSE PAD AESTHETIC",
      "HYDROPHOBIC OLEOPHOBIC COATING",
      "INCLUDES PROTECTIVE HARD SLEEVE"
    ],
    svgType: "shades",
    images: []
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
    colors: ["CHALK ASH"],
    sizes: ["5", "6", "7", "8", "9", "10"],
    defaultSize: "7",
    inStock: true,
    stock: 50,
    status: "Active",
    description: "SCULPTED INJECTED FOAM PLATFORM SLIDE WITH CHUNKY SAWTOOTH UNDERSOLE GEOMETRY.",
    details: [
      "SINGLE-MOLD INJECTED EVA FOAM",
      "ARCHED ANATOMICAL FOOTBED",
      "AGGRESSIVE HORIZONTAL TRACTION",
      "ULTRA-LIGHTWEIGHT CUSHION"
    ],
    svgType: "slide",
    images: []
  }
];

// SVG Renderer for raw brutalist product styling
function getProductSvg(type) {
  switch (type) {
    case 'pods':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="340" rx="140" ry="24" fill="#000" opacity="0.6" filter="blur(8px)" />
          <path d="M140 100 C140 100, 150 200, 130 250 C110 300, 115 320, 160 325 C230 330, 290 320, 310 305 C330 290, 315 270, 275 260 C240 250, 210 230, 205 100 Z" fill="#141414" stroke="#2e2e2e" stroke-width="2" />
          <path d="M145 125 C165 130, 185 130, 202 125" stroke="#292929" stroke-width="1.5" stroke-dasharray="3 3" />
          <path d="M143 155 C165 160, 185 160, 203 155" stroke="#292929" stroke-width="1.5" stroke-dasharray="3 3" />
          <path d="M140 185 C165 190, 185 190, 204 185" stroke="#292929" stroke-width="1.5" stroke-dasharray="3 3" />
          <ellipse cx="170" cy="326" rx="35" ry="8" fill="#000" stroke="#333" stroke-width="2" />
          <ellipse cx="270" cy="316" rx="38" ry="7" fill="#000" stroke="#333" stroke-width="2" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">STR POD SYSTEM</text>
        </svg>`;

    case 'tee':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="355" rx="130" ry="16" fill="#000" opacity="0.5" filter="blur(10px)" />
          <path d="M150 90 L110 115 L60 170 L105 205 L130 180 L130 330 L270 330 L270 180 L295 205 L340 170 L290 115 L250 90 C235 110, 165 110, 150 90 Z" fill="#363532" stroke="#4d4b47" stroke-width="1.5" />
          <path d="M150 90 C170 106, 230 106, 250 90" stroke="#222" stroke-width="4" />
          <path d="M130 180 L270 180" stroke="#2a2927" stroke-width="1" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">320 GSM BOX CUT</text>
        </svg>`;

    case 'hoodie':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="365" rx="140" ry="16" fill="#000" opacity="0.6" filter="blur(10px)" />
          <path d="M160 80 C130 90, 130 130, 110 140 L50 210 L95 240 L125 205 L125 330 L275 330 L275 205 L305 240 L350 210 L290 140 C270 130, 270 90, 240 80 C200 65, 200 65, 160 80 Z" fill="#1c1c1c" stroke="#333" stroke-width="1.5" />
          <path d="M165 82 C165 130, 235 130, 235 82 C210 75, 190 75, 165 82 Z" fill="#121212" stroke="#262626" stroke-width="2" />
          <path d="M125 315 L275 315" stroke="#111" stroke-width="14" stroke-linecap="square" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">DOUBLE FLEECE REVERSIBLE</text>
        </svg>`;

    case 'crop-hoodie':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="330" rx="120" ry="14" fill="#000" opacity="0.6" filter="blur(8px)" />
          <path d="M160 90 C130 100, 130 140, 110 150 L60 220 L100 245 L130 210 L130 280 L270 280 L270 210 L300 245 L340 220 L290 150 C270 140, 270 100, 240 90 Z" fill="#202020" stroke="#383838" stroke-width="1.5" />
          <path d="M165 92 C165 136, 235 136, 235 92 Z" fill="#131313" stroke="#262626" stroke-width="2" />
          <line x1="130" y1="280" x2="270" y2="280" stroke="#111" stroke-width="4" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">CROPPED DUAL HOODIE</text>
        </svg>`;

    case 'bodysuit':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="365" rx="90" ry="14" fill="#000" opacity="0.5" filter="blur(8px)" />
          <path d="M160 85 C145 100, 130 130, 135 180 C140 220, 145 250, 140 300 C155 330, 185 340, 200 340 C215 340, 245 330, 260 300 C255 250, 260 220, 265 180 C270 130, 255 100, 240 85 C220 95, 180 95, 160 85 Z" fill="#161616" stroke="#303030" stroke-width="1.5" />
          <path d="M160 85 C180 100, 220 100, 240 85" stroke="#111" stroke-width="3" />
          <path d="M140 300 C160 270, 240 270, 260 300" stroke="#252525" stroke-width="1.5" stroke-dasharray="3 3" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">SEAMLESS SCULPT FIT</text>
        </svg>`;

    case 'biker':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="355" rx="110" ry="14" fill="#000" opacity="0.5" filter="blur(8px)" />
          <path d="M145 110 L255 110 L265 190 L250 280 L205 280 L200 200 L195 280 L150 280 L135 190 Z" fill="#242426" stroke="#3b3b40" stroke-width="1.5" />
          <line x1="145" y1="130" x2="255" y2="130" stroke="#171718" stroke-width="12" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">HIGH WAIST COMPRESSION</text>
        </svg>`;

    case 'cargo':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="370" rx="120" ry="14" fill="#000" opacity="0.6" filter="blur(8px)" />
          <path d="M135 90 L265 90 L280 230 L260 345 L208 345 L200 170 L192 345 L140 345 L120 230 Z" fill="#282522" stroke="#403c37" stroke-width="1.5" />
          <rect x="108" y="190" width="32" height="48" rx="2" fill="#201e1a" stroke="#38342f" stroke-width="1.2" />
          <rect x="260" y="190" width="32" height="48" rx="2" fill="#201e1a" stroke="#38342f" stroke-width="1.2" />
          <line x1="200" y1="90" x2="200" y2="165" stroke="#1a1815" stroke-width="2" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">MIL-SPEC RIPSTOP</text>
        </svg>`;

    case 'shades':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="290" rx="140" ry="16" fill="#000" opacity="0.6" filter="blur(12px)" />
          <path d="M70 180 C110 160, 290 160, 330 180 C335 215, 310 240, 200 245 C90 240, 65 215, 70 180 Z" fill="#0d0e10" stroke="#33363d" stroke-width="2" />
          <path d="M100 185 C140 172, 260 172, 300 185 C270 195, 130 195, 100 185 Z" fill="#ffffff" opacity="0.16" />
          <path d="M70 180 C50 175, 40 165, 35 150" stroke="#222" stroke-width="5" stroke-linecap="round" />
          <path d="M330 180 C350 175, 360 165, 365 150" stroke="#222" stroke-width="5" stroke-linecap="round" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">ZERO FRAME MONOLITH</text>
        </svg>`;

    case 'slide':
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="335" rx="145" ry="18" fill="#000" opacity="0.6" filter="blur(8px)" />
          <path d="M80 290 C80 270, 110 260, 150 255 C160 210, 240 210, 260 255 C295 260, 325 270, 325 295 C325 315, 295 325, 200 325 C105 325, 80 310, 80 290 Z" fill="#4d473d" stroke="#635b4f" stroke-width="1.5" />
          <path d="M150 255 C160 200, 250 200, 265 255 C240 262, 170 262, 150 255 Z" fill="#403a31" stroke="#5a5246" stroke-width="1.5" />
          <path d="M85 305 L100 316 L115 305 L130 316 L145 305 L160 316 L175 305 L190 316 L205 305 L220 316 L235 305 L250 316 L265 305 L280 316 L295 305 L310 316 L320 305" stroke="#26221c" stroke-width="3" stroke-linejoin="round" />
          <text x="200" y="385" text-anchor="middle" fill="#444" font-size="10" letter-spacing="4" font-family="monospace">INJECTED EVA SAWTOOTH</text>
        </svg>`;

    default:
      return `
        <svg viewBox="0 0 400 400" class="product-visual-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="355" rx="130" ry="16" fill="#000" opacity="0.5" filter="blur(10px)" />
          <rect x="120" y="100" width="160" height="220" rx="4" fill="#181818" stroke="#333" stroke-width="2" />
          <text x="200" y="215" text-anchor="middle" fill="#666" font-size="12" letter-spacing="4" font-family="monospace">STRCT ARCHIVE</text>
        </svg>`;
  }
}

// Visual element renderer: displays uploaded primary image or brutalist SVG
function renderProductVisual(product, styleClass = 'product-visual-svg') {
  if (product && (product.primaryImage || (product.images && product.images.length > 0))) {
    const src = product.primaryImage || product.images[0];
    return `<img src="${src}" alt="${product.name}" class="${styleClass}" style="width:100%; height:100%; object-fit:contain;" />`;
  }
  return getProductSvg(product ? product.svgType : 'tee');
}

// State
const CART_STORAGE_KEY = 'STRCT_CART_V1';
let cart = [];
let activeGender = 'MALE';
let liveProducts = [];
const selectedSizes = {};
const selectedColors = {};

// Load saved cart from localStorage
function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      cart = JSON.parse(saved);
      if (!Array.isArray(cart)) cart = [];
    }
  } catch {
    cart = [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {
    console.warn("Could not save cart:", e);
  }
}

// Load live products from storeService
async function syncCatalogFromStore() {
  if (window.storeService) {
    liveProducts = await window.storeService.getProducts();
  } else {
    liveProducts = PRODUCTS;
  }

  // Filter out Draft and Archived products for storefront
  liveProducts = liveProducts.filter(p => p.status === 'Active' || p.status === undefined);

  liveProducts.forEach(p => {
    if (!selectedSizes[p.id]) {
      selectedSizes[p.id] = p.defaultSize || (p.sizes && p.sizes[0]);
    }
    if (!selectedColors[p.id]) {
      selectedColors[p.id] = (p.colors && p.colors[0]) || p.colorway || '';
    }
  });

  renderHeroForCurrentGender();
  renderGrid();
  updateCartUI();
}

// Update Gender Toggle State
function updateGenderBadges() {
  const btnMale = document.getElementById('filterMale');
  const btnFemale = document.getElementById('filterFemale');

  if (btnMale) {
    btnMale.innerHTML = `MALE`;
    btnMale.classList.toggle('active', activeGender === 'MALE');
  }
  if (btnFemale) {
    btnFemale.innerHTML = `FEMALE`;
    btnFemale.classList.toggle('active', activeGender === 'FEMALE');
  }

  renderHeroForCurrentGender();
}

// Render Hero according to gender
function renderHeroForCurrentGender() {
  const catalog = liveProducts.length > 0 ? liveProducts : PRODUCTS;
  const filtered = catalog.filter(p => p.gender === activeGender);
  
  // Pick first available featured item for division
  const featured = filtered[0] || catalog[0];
  if (!featured) return;

  const isSoldOut = !featured.inStock || (featured.stock <= 0);

  const heroTag = document.getElementById('heroTag');
  const heroTitle = document.getElementById('heroTitle');
  const heroCode = document.getElementById('heroCode');
  const heroDesc = document.getElementById('heroDesc');
  const heroVisualContainer = document.getElementById('heroVisualContainer');
  const heroSizeButtons = document.getElementById('heroSizeButtons');
  const heroBuyBtn = document.getElementById('heroBuyBtn');
  const heroSpecs = document.getElementById('heroSpecs');

  if (heroTag) heroTag.textContent = `${activeGender} // ${featured.category || 'RELEASE 01'}`;
  if (heroTitle) heroTitle.textContent = featured.name;
  
  const priceDisplay = featured.salePrice ? `${featured.currency}${featured.salePrice} USD (WAS ${featured.currency}${featured.price})` : `${featured.currency}${featured.price} USD`;
  if (heroCode) heroCode.textContent = `${featured.code} • ${priceDisplay}${isSoldOut ? ' [SOLD OUT]' : ''}`;
  if (heroDesc) heroDesc.textContent = featured.description;
  if (heroVisualContainer) heroVisualContainer.innerHTML = renderProductVisual(featured);
  
  if (heroBuyBtn) {
    if (isSoldOut) {
      heroBuyBtn.textContent = `OUT OF STOCK`;
      heroBuyBtn.disabled = true;
      heroBuyBtn.style.opacity = '0.4';
      heroBuyBtn.style.cursor = 'not-allowed';
    } else {
      const activePrice = featured.salePrice || featured.price;
      heroBuyBtn.textContent = `ADD TO BAG — ${featured.currency}${activePrice}`;
      heroBuyBtn.disabled = false;
      heroBuyBtn.style.opacity = '1';
      heroBuyBtn.style.cursor = 'pointer';
    }
  }

  if (heroSpecs) {
    heroSpecs.innerHTML = (featured.details || []).slice(0, 3).map(d => `<div>• ${d}</div>`).join('');
  }

  if (heroSizeButtons) {
    heroSizeButtons.innerHTML = (featured.sizes || []).map(size => {
      const active = selectedSizes[featured.id] === size ? 'active' : '';
      return `<button class="size-btn ${active}" onclick="selectHeroSize('${featured.id}', '${size}')">${size}</button>`;
    }).join('');
  }

  window.currentHeroId = featured.id;
}

window.selectHeroSize = function(productId, size) {
  selectedSizes[productId] = size;
  renderHeroForCurrentGender();
};

window.buyHeroProduct = function() {
  if (window.currentHeroId) {
    addToCart(window.currentHeroId);
  }
};

// Render Products Grid exclusively for active gender
function renderGrid() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const catalog = liveProducts.length > 0 ? liveProducts : PRODUCTS;
  const filtered = catalog.filter(p => p.gender === activeGender);

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; font-family: var(--font-mono); font-size: 13px; color: #666;">NO ACTIVE PRODUCTS FOUND IN ${activeGender} DIVISION.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(product => {
    const isSelectedSize = (size) => (selectedSizes[product.id] === size) ? 'selected' : '';
    const isSoldOut = !product.inStock || (product.stock <= 0);
    const activePrice = product.salePrice || product.price;

    return `
      <article class="product-card ${isSoldOut ? 'sold-out-card' : ''}" id="card-${product.id}">
        <div class="card-top">
          <span>${product.code}</span>
          <span>${isSoldOut ? '<span style="color:#ff334b; font-weight:700;">SOLD OUT</span>' : product.gender}</span>
        </div>
        <div class="card-visual-area" onclick="openProductModal('${product.id}')">
          ${renderProductVisual(product)}
        </div>
        <div class="card-info">
          <div class="card-header-line">
            <h3 class="card-title">${product.name}</h3>
            <span class="card-price">${product.currency}${activePrice}</span>
          </div>
          <div class="card-colorway">${product.colorway || (product.colors && product.colors.join(' / ')) || 'MONO'} &bull; ${product.season || 'STRCT 01'}</div>
          
          <div class="card-sizes-row">
            ${(product.sizes || []).map(size => `
              <button 
                class="card-size-chip ${isSelectedSize(size)}" 
                onclick="selectProductSize('${product.id}', '${size}')"
              >
                ${size}
              </button>
            `).join('')}
          </div>

          <div class="card-actions">
            <button 
              class="card-buy-btn" 
              onclick="addToCart('${product.id}')"
              ${isSoldOut ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''}
            >
              ${isSoldOut ? 'SOLD OUT' : 'ADD TO BAG'}
            </button>
            <button class="card-info-btn" onclick="openProductModal('${product.id}')">
              INFO +
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

window.selectProductSize = function(productId, size) {
  selectedSizes[productId] = size;
  renderGrid();
};

window.selectProductColor = function(productId, color) {
  selectedColors[productId] = color;
  openProductModal(productId);
};

// Gender Switcher setup
function setupGenderSwitch() {
  const btnMale = document.getElementById('filterMale');
  const btnFemale = document.getElementById('filterFemale');

  if (btnMale) {
    btnMale.addEventListener('click', () => {
      activeGender = 'MALE';
      updateGenderBadges();
      renderGrid();
    });
  }

  if (btnFemale) {
    btnFemale.addEventListener('click', () => {
      activeGender = 'FEMALE';
      updateGenderBadges();
      renderGrid();
    });
  }
}

// Cart Mechanics
window.addToCart = function(productId, chosenSize = null, chosenColor = null) {
  const catalog = liveProducts.length > 0 ? liveProducts : PRODUCTS;
  const product = catalog.find(p => p.id === productId);
  if (!product) return;

  if (!product.inStock || (product.stock <= 0)) {
    alert("Item is currently out of stock.");
    return;
  }

  const size = chosenSize || selectedSizes[productId] || (product.sizes && product.sizes[0]);
  if (!size && product.sizes && product.sizes.length > 0) {
    alert("Please select a size first.");
    return;
  }

  const color = chosenColor || selectedColors[productId] || (product.colors && product.colors[0]) || product.colorway || 'MONO';
  const effectivePrice = product.salePrice || product.price;

  const existingIndex = cart.findIndex(item => item.id === productId && item.size === size && item.color === color);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({
      ...product,
      price: effectivePrice,
      size,
      color,
      quantity: 1,
      cartItemId: `${productId}-${size}-${color}-${Date.now()}`
    });
  }

  saveCartToStorage();
  updateCartUI();
  openCart();
};

window.updateCartQuantity = function(cartItemId, delta) {
  const index = cart.findIndex(item => item.cartItemId === cartItemId);
  if (index === -1) return;

  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCartToStorage();
  updateCartUI();
};

window.removeFromCart = function(cartItemId) {
  cart = cart.filter(item => item.cartItemId !== cartItemId);
  saveCartToStorage();
  updateCartUI();
};

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const cartBadge = document.getElementById('cartCount');
  if (cartBadge) cartBadge.textContent = totalCount;
  
  const drawerCount = document.getElementById('cartDrawerCount');
  if (drawerCount) drawerCount.textContent = totalCount;
  
  const subtotalEl = document.getElementById('cartSubtotalPrice');
  if (subtotalEl) subtotalEl.textContent = `$${totalPrice.toFixed(2)}`;

  const itemsContainer = document.getElementById('cartItemsContainer');
  if (!itemsContainer) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = '<div class="empty-cart-msg">YOUR BAG IS EMPTY.</div>';
    return;
  }

  itemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-visual">
        ${renderProductVisual(item)}
      </div>
      <div class="cart-item-details">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-meta">${item.gender} &bull; SIZE: ${item.size}${item.color ? ` &bull; COLOUR: ${item.color}` : ''}</div>
        <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
          <button onclick="updateCartQuantity('${item.cartItemId}', -1)" style="background:#222; border:1px solid #444; color:#fff; width:22px; height:22px; font-size:12px; cursor:pointer;">&minus;</button>
          <span style="font-family:var(--font-mono); font-size:12px; font-weight:700; color:#fff;">${item.quantity}</span>
          <button onclick="updateCartQuantity('${item.cartItemId}', 1)" style="background:#222; border:1px solid #444; color:#fff; width:22px; height:22px; font-size:12px; cursor:pointer;">&plus;</button>
          <div class="cart-item-price" style="margin-left:auto;">${item.currency}${item.price * item.quantity}</div>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${item.cartItemId}')" title="Remove">&times;</button>
    </div>
  `).join('');
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartBackdrop').classList.add('open');
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartBackdrop').classList.remove('open');
}

// Checkout Dialog
window.handleCheckout = function() {
  if (cart.length === 0) {
    alert("YOUR BAG IS EMPTY");
    return;
  }
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  document.getElementById('checkoutTotalVal').textContent = `$${total.toFixed(2)} USD`;
  closeCart();
  document.getElementById('checkoutBackdrop').classList.add('open');
};

function closeCheckout() {
  document.getElementById('checkoutBackdrop').classList.remove('open');
}

window.submitCustomerOrder = async function(e) {
  e.preventDefault();
  const name = document.getElementById('custName').value;
  const email = document.getElementById('custEmail').value;
  const address = document.getElementById('custAddress').value;
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const orderItems = cart.map(item => ({
    id: item.id,
    code: item.code,
    name: item.name,
    size: item.size,
    color: item.color,
    price: item.price,
    qty: item.quantity
  }));

  if (window.storeService) {
    const order = await window.storeService.createOrder({
      customer: { name, email, address },
      items: orderItems,
      total
    });
    alert(`ORDER ${order.id} CONFIRMED!\nTotal: $${total} USD\nInventory deducted and recorded in Admin Dashboard.`);
  }

  cart = [];
  saveCartToStorage();
  updateCartUI();
  closeCheckout();
  await syncCatalogFromStore();
};

// Details / Quick View Modal
window.openProductModal = function(productId) {
  const catalog = liveProducts.length > 0 ? liveProducts : PRODUCTS;
  const product = catalog.find(p => p.id === productId);
  if (!product) return;

  const modalBody = document.getElementById('modalContent');
  const size = selectedSizes[productId] || (product.sizes && product.sizes[0]);
  const color = selectedColors[productId] || (product.colors && product.colors[0]) || product.colorway || '';
  const isSoldOut = !product.inStock || (product.stock <= 0);
  const activePrice = product.salePrice || product.price;

  // Image Gallery / Sizing Chart
  const images = (product.images && product.images.length > 0) ? product.images : [];
  const galleryHtml = images.length > 1 ? `
    <div style="display:flex; gap:6px; margin-top:12px; overflow-x:auto;">
      ${images.map(imgSrc => `
        <img src="${imgSrc}" style="width:50px; height:50px; object-fit:cover; border:1px solid #444; cursor:pointer;" onclick="document.getElementById('modalMainImg').src='${imgSrc}'" />
      `).join('')}
    </div>
  ` : '';

  const sizingChartHtml = product.sizingChartImage ? `
    <div style="margin-top:16px; border-top:1px solid #222; padding-top:12px;">
      <div style="font-family:var(--font-mono); font-size:11px; color:#888; margin-bottom:6px;">SIZING MATRIX:</div>
      <img src="${product.sizingChartImage}" alt="Sizing Matrix" style="max-width:100%; max-height:160px; object-fit:contain; border:1px solid #333;" />
      ${product.sizingInfo ? `<div style="font-size:11px; color:#aaa; margin-top:6px;">${product.sizingInfo}</div>` : ''}
    </div>
  ` : (product.sizingInfo ? `
    <div style="margin-top:16px; border-top:1px solid #222; padding-top:12px; font-size:11px; color:#aaa;">
      <span style="font-family:var(--font-mono); color:#888;">FIT GUIDE:</span> ${product.sizingInfo}
    </div>
  ` : '');

  modalBody.innerHTML = `
    <div class="modal-grid">
      <div class="modal-visual-box" style="flex-direction:column;">
        <div id="modalVisualHolder" style="width:100%; display:flex; align-items:center; justify-content:center;">
          ${product.primaryImage || (images[0]) ? `<img id="modalMainImg" src="${product.primaryImage || images[0]}" style="max-height:320px; max-width:100%; object-fit:contain;" alt="${product.name}" />` : getProductSvg(product.svgType)}
        </div>
        ${galleryHtml}
      </div>
      <div class="modal-details-col">
        <div class="modal-code">${product.code} &bull; ${product.gender} &bull; ${product.category || 'APPAREL'} ${isSoldOut ? '&bull; [SOLD OUT]' : ''}</div>
        <h2 class="modal-title">${product.name}</h2>
        <div class="modal-price">${product.currency}${activePrice} USD ${product.salePrice ? `<span style="text-decoration:line-through; color:#777; font-size:14px;">${product.currency}${product.price}</span>` : ''}</div>
        <p class="modal-desc">${product.description}</p>
        
        <div class="modal-specs-list">
          ${(product.details || []).map(d => `<div>• ${d}</div>`).join('')}
        </div>

        ${(product.colors && product.colors.length > 1) ? `
          <div class="size-selector-group" style="margin-bottom:12px;">
            <div class="selector-label">SELECT COLOUR:</div>
            <div class="size-buttons">
              ${product.colors.map(c => `
                <button 
                  class="size-btn ${c === color ? 'active' : ''}"
                  onclick="selectProductColor('${product.id}', '${c}')"
                >
                  ${c}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="size-selector-group">
          <div class="selector-label">AVAILABLE SIZES:</div>
          <div class="size-buttons">
            ${(product.sizes || []).map(s => `
              <button 
                class="size-btn ${s === size ? 'active' : ''}"
                onclick="selectProductSize('${product.id}', '${s}'); openProductModal('${product.id}')"
              >
                ${s}
              </button>
            `).join('')}
          </div>
        </div>

        ${sizingChartHtml}

        <button 
          class="yzy-buy-btn" 
          style="margin-top: 20px; ${isSoldOut ? 'opacity:0.4; cursor:not-allowed;' : ''}" 
          onclick="${isSoldOut ? '' : `addToCart('${product.id}'); closeModal();`}"
          ${isSoldOut ? 'disabled' : ''}
        >
          ${isSoldOut ? 'OUT OF STOCK' : `ADD TO BAG — ${product.currency}${activePrice}`}
        </button>
      </div>
    </div>
  `;

  document.getElementById('modalBackdrop').classList.add('open');
};

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
}

// Live Clock
function updateClock() {
  const clockEl = document.getElementById('liveClock');
  if (clockEl) {
    const now = new Date();
    clockEl.textContent = now.toTimeString().split(' ')[0] + ' UTC';
  }
}

// Init Event Listeners
document.addEventListener('DOMContentLoaded', async () => {
  loadCartFromStorage();
  setupGenderSwitch();
  updateGenderBadges();
  await syncCatalogFromStore();
  setInterval(updateClock, 1000);
  updateClock();

  // Hero click
  const heroBuyBtn = document.getElementById('heroBuyBtn');
  if (heroBuyBtn) heroBuyBtn.addEventListener('click', buyHeroProduct);
  
  const heroInspectBtn = document.getElementById('heroInspectBtn');
  if (heroInspectBtn) heroInspectBtn.addEventListener('click', () => {
    if (window.currentHeroId) openProductModal(window.currentHeroId);
  });
  
  const heroVisualCard = document.getElementById('heroVisualCard');
  if (heroVisualCard) heroVisualCard.addEventListener('click', () => {
    if (window.currentHeroId) openProductModal(window.currentHeroId);
  });

  // Cart open/close
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  if (cartToggleBtn) cartToggleBtn.addEventListener('click', openCart);
  
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  
  const cartBackdrop = document.getElementById('cartBackdrop');
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

  // Checkout modal
  const chkClose = document.getElementById('checkoutCloseBtn');
  if (chkClose) chkClose.addEventListener('click', closeCheckout);
  
  const chkBackdrop = document.getElementById('checkoutBackdrop');
  if (chkBackdrop) {
    chkBackdrop.addEventListener('click', (e) => {
      if (e.target.id === 'checkoutBackdrop') closeCheckout();
    });
  }

  // Modal close
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  
  const modalBackdrop = document.getElementById('modalBackdrop');
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
  }

  // Cross-tab inventory update sync
  window.addEventListener('strct:inventory-updated', () => {
    syncCatalogFromStore();
  });

  // ESC key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeModal();
      closeCheckout();
    }
  });
});

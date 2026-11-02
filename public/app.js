// =========================================================================
// STRCT STOREFRONT
//
// The catalogue is owned by storeService (public/storeService.js) and comes
// either from Supabase or, in demo mode, from its seeded local copy. There is
// deliberately no second hard-coded catalogue in this file: two copies drifting
// apart was how the site ended up advertising products nobody had entered.
// =========================================================================

const CART_STORAGE_KEY = 'STRCT_CART_V1';

// Product data is untrusted (it is editable from the admin panel), and every
// value below is interpolated into innerHTML. Everything textual goes through
// this; anything used as an event argument goes through data-* attributes
// instead of an inline handler.
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(amount, currency) {
  const value = Number(amount) || 0;
  const text = Number.isInteger(value) ? String(value) : value.toFixed(2);
  return `${currency || '$'}${text}`;
}

function effectivePrice(product) {
  return product.salePrice != null ? product.salePrice : product.price;
}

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
          <text x="200" y="215" text-anchor="middle" fill="#666" font-size="12" letter-spacing="4" font-family="monospace">NXZR ARCHIVE</text>
        </svg>`;
  }
}

// -------------------------------------------------------------------------
// State
// -------------------------------------------------------------------------
let cart = [];
let activeGender = 'MALE';
let liveProducts = [];
let catalogError = null;
const selectedSizes = {};
const selectedColors = {};
let cartItemSequence = 0;
let currentHeroId = null;

function productById(productId) {
  return liveProducts.find(p => p.id === productId) || null;
}

// -------------------------------------------------------------------------
// Visual rendering
// -------------------------------------------------------------------------
function renderProductVisual(product) {
  const image = product && (product.primaryImage || (product.images && product.images[0]));
  if (image) {
    return `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" class="product-visual-svg" loading="lazy" style="width:100%; height:100%; object-fit:contain;" />`;
  }
  return getProductSvg(product ? product.svgType : 'tee');
}

// -------------------------------------------------------------------------
// Cart persistence
// -------------------------------------------------------------------------
function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return;
    const parsed = JSON.parse(saved);
    cart = Array.isArray(parsed) ? parsed.filter(item => item && item.id) : [];
  } catch {
    cart = [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.warn('[STRCT] Could not save bag:', err);
  }
}

// -------------------------------------------------------------------------
// Catalogue loading
// -------------------------------------------------------------------------
async function syncCatalogFromStore() {
  const service = window.storeService;

  if (!service) {
    liveProducts = [];
    catalogError = 'Store service failed to load. Check that storeService.js is being served.';
    renderHeroForCurrentGender();
    renderGrid();
    updateCartUI();
    return;
  }

  await service.ready;

  try {
    // No fallback to a seed catalogue here: if the database returns nothing,
    // the shop is empty and says so.
    liveProducts = await service.getProducts();
    catalogError = null;
  } catch (err) {
    console.error('[STRCT] Catalogue failed to load:', err);
    liveProducts = [];
    catalogError = 'The catalogue is temporarily unavailable. Please refresh in a moment.';
  }

  renderHeroForCurrentGender();
  renderGrid();
  updateCartUI();
}

// -------------------------------------------------------------------------
// Hero
// -------------------------------------------------------------------------
function renderHeroForCurrentGender() {
  const filtered = liveProducts.filter(p => p.gender === activeGender);
  const featured = filtered[0] || null;

  const heroTag = document.getElementById('heroTag');
  const heroTitle = document.getElementById('heroTitle');
  const heroCode = document.getElementById('heroCode');
  const heroDesc = document.getElementById('heroDesc');
  const heroVisualContainer = document.getElementById('heroVisualContainer');
  const heroSizeButtons = document.getElementById('heroSizeButtons');
  const heroBuyBtn = document.getElementById('heroBuyBtn');
  const heroInspectBtn = document.getElementById('heroInspectBtn');
  const heroSpecs = document.getElementById('heroSpecs');

  if (!featured) {
    currentHeroId = null;
    if (heroTag) heroTag.textContent = `${activeGender} // NO RELEASE`;
    if (heroTitle) heroTitle.textContent = 'NOTHING IN THIS DIVISION YET';
    if (heroCode) heroCode.textContent = '—';
    if (heroDesc) heroDesc.textContent = 'New pieces are added before each drop.';
    if (heroVisualContainer) heroVisualContainer.innerHTML = getProductSvg('archive');
    if (heroSpecs) heroSpecs.innerHTML = '';
    if (heroSizeButtons) heroSizeButtons.innerHTML = '';
    if (heroBuyBtn) {
      heroBuyBtn.textContent = 'COMING SOON';
      heroBuyBtn.disabled = true;
      heroBuyBtn.style.opacity = '0.4';
      heroBuyBtn.style.cursor = 'not-allowed';
    }
    if (heroInspectBtn) heroInspectBtn.disabled = true;
    return;
  }

  const soldOut = !featured.inStock || featured.stock <= 0;
  const price = effectivePrice(featured);

  if (heroTag) heroTag.textContent = `${activeGender} // ${featured.category || 'RELEASE 01'}`;
  if (heroTitle) heroTitle.textContent = featured.name;
  if (heroCode) {
    const saleNote = featured.salePrice != null ? ` (WAS ${formatMoney(featured.price, featured.currency)})` : '';
    heroCode.textContent = `${featured.code} • ${formatMoney(price, featured.currency)} USD${saleNote}${soldOut ? ' [SOLD OUT]' : ''}`;
  }
  if (heroDesc) heroDesc.textContent = featured.description || '';
  if (heroVisualContainer) heroVisualContainer.innerHTML = renderProductVisual(featured);

  if (heroBuyBtn) {
    if (soldOut) {
      heroBuyBtn.textContent = 'OUT OF STOCK';
      heroBuyBtn.disabled = true;
      heroBuyBtn.style.opacity = '0.4';
      heroBuyBtn.style.cursor = 'not-allowed';
    } else {
      heroBuyBtn.textContent = `ADD TO BAG — ${formatMoney(price, featured.currency)}`;
      heroBuyBtn.disabled = false;
      heroBuyBtn.style.opacity = '1';
      heroBuyBtn.style.cursor = 'pointer';
    }
  }

  if (heroInspectBtn) heroInspectBtn.disabled = false;

  if (heroSpecs) {
    heroSpecs.innerHTML = (featured.details || [])
      .slice(0, 3)
      .map(detail => `<div>• ${escapeHtml(detail)}</div>`)
      .join('');
  }

  if (heroSizeButtons) {
    heroSizeButtons.innerHTML = (featured.sizes || []).map(size => {
      const isActive = selectedSizes[featured.id] === size ? 'active' : '';
      return `<button class="size-btn ${isActive}" data-action="select-size" data-id="${escapeHtml(featured.id)}" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`;
    }).join('');
  }

  currentHeroId = featured.id;
}

// -------------------------------------------------------------------------
// Grid
// -------------------------------------------------------------------------
function renderGrid() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  if (catalogError) {
    grid.innerHTML = `<div class="grid-message">WE COULD NOT LOAD THE CATALOGUE.<br><br>${escapeHtml(catalogError)}</div>`;
    return;
  }

  const filtered = liveProducts.filter(p => p.gender === activeGender);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="grid-message">NO ACTIVE PRODUCTS IN THE ${escapeHtml(activeGender)} DIVISION YET.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(product => {
    const soldOut = !product.inStock || product.stock <= 0;
    const price = effectivePrice(product);
    const wasPrice = product.salePrice != null
      ? `<span class="card-price-was">${formatMoney(product.price, product.currency)}</span>`
      : '';

    return `
      <article class="product-card ${soldOut ? 'sold-out-card' : ''}" id="card-${escapeHtml(product.id)}">
        <div class="card-top">
          <span>${escapeHtml(product.code)}</span>
          <span>${soldOut ? '<span class="sold-out-label">SOLD OUT</span>' : escapeHtml(product.gender)}</span>
        </div>
        <div class="card-visual-area" data-action="open-modal" data-id="${escapeHtml(product.id)}" role="button" tabindex="0">
          ${renderProductVisual(product)}
        </div>
        <div class="card-info">
          <div class="card-header-line">
            <h3 class="card-title">${escapeHtml(product.name)}</h3>
            <span class="card-price">${wasPrice}${formatMoney(price, product.currency)}</span>
          </div>
          <div class="card-colorway">${escapeHtml(product.colorway || 'MONO')} • ${escapeHtml(product.season || 'NXZR 01')}</div>

          <div class="card-sizes-row">
            ${(product.sizes || []).map(size => `
              <button
                class="card-size-chip ${selectedSizes[product.id] === size ? 'selected' : ''}"
                data-action="select-size"
                data-id="${escapeHtml(product.id)}"
                data-size="${escapeHtml(size)}"
              >${escapeHtml(size)}</button>
            `).join('')}
          </div>

          <div class="card-actions">
            <button
              class="card-buy-btn"
              data-action="add-to-bag"
              data-id="${escapeHtml(product.id)}"
              ${soldOut ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''}
            >${soldOut ? 'SOLD OUT' : 'ADD TO BAG'}</button>
            <button class="card-info-btn" data-action="open-modal" data-id="${escapeHtml(product.id)}">INFO +</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// -------------------------------------------------------------------------
// Selection
// -------------------------------------------------------------------------
function selectSize(productId, size) {
  selectedSizes[productId] = size;
  renderHeroForCurrentGender();
  renderGrid();
  const modalBackdrop = document.getElementById('modalBackdrop');
  if (modalBackdrop && modalBackdrop.classList.contains('open')) openProductModal(productId);
}

function selectColor(productId, color) {
  selectedColors[productId] = color;
  openProductModal(productId);
}

// -------------------------------------------------------------------------
// Gender switch
// -------------------------------------------------------------------------
function updateGenderBadges() {
  const male = document.getElementById('filterMale');
  const female = document.getElementById('filterFemale');
  if (male) male.classList.toggle('active', activeGender === 'MALE');
  if (female) female.classList.toggle('active', activeGender === 'FEMALE');
  const label = document.getElementById('gridSectionLabel');
  if (label) label.textContent = `CATALOG / ${activeGender} DIVISION`;
  renderHeroForCurrentGender();
}

function setupGenderSwitch() {
  const male = document.getElementById('filterMale');
  const female = document.getElementById('filterFemale');

  if (male) {
    male.addEventListener('click', () => {
      activeGender = 'MALE';
      updateGenderBadges();
      renderGrid();
    });
  }
  if (female) {
    female.addEventListener('click', () => {
      activeGender = 'FEMALE';
      updateGenderBadges();
      renderGrid();
    });
  }
}

// -------------------------------------------------------------------------
// Cart
// -------------------------------------------------------------------------
function addToCart(productId, chosenSize, chosenColor) {
  const product = productById(productId);
  if (!product) {
    alert('That item is no longer available.');
    return;
  }

  if (!product.inStock || product.stock <= 0) {
    alert('That item is out of stock.');
    return;
  }

  const sizes = product.sizes || [];
  const size = chosenSize || selectedSizes[productId] || '';

  // A size must be chosen explicitly. Previously this silently fell back to
  // the first size in the list, which is how wrong sizes get shipped.
  if (sizes.length > 0 && !size) {
    alert('Choose a size first.');
    openProductModal(productId);
    return;
  }

  const finalSize = size || 'ONE SIZE';
  const color = chosenColor
    || selectedColors[productId]
    || product.colors?.[0]
    || product.colorway
    || 'MONO';

  const existing = cart.find(item => item.id === productId && item.size === finalSize && item.color === color);
  if (existing) {
    if (existing.quantity >= product.stock) {
      alert(`Only ${product.stock} left in that size.`);
      return;
    }
    existing.quantity += 1;
  } else {
    cartItemSequence += 1;
    cart.push({
      id: product.id,
      code: product.code,
      name: product.name,
      currency: product.currency,
      price: effectivePrice(product),
      gender: product.gender,
      svgType: product.svgType,
      images: product.images || [],
      primaryImage: product.primaryImage || '',
      size: finalSize,
      color,
      quantity: 1,
      cartItemId: `${productId}-${finalSize}-${color}-${Date.now()}-${cartItemSequence}`
    });
  }

  saveCartToStorage();
  updateCartUI();
  openCart();
}

function updateCartQuantity(cartItemId, delta) {
  const index = cart.findIndex(item => item.cartItemId === cartItemId);
  if (index === -1) return;

  const next = cart[index].quantity + delta;
  if (next <= 0) {
    cart.splice(index, 1);
  } else {
    const product = productById(cart[index].id);
    if (product && next > product.stock) {
      alert(`Only ${product.stock} left of ${product.name}.`);
      return;
    }
    cart[index].quantity = next;
  }

  saveCartToStorage();
  updateCartUI();
}

function removeFromCart(cartItemId) {
  cart = cart.filter(item => item.cartItemId !== cartItemId);
  saveCartToStorage();
  updateCartUI();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const badge = document.getElementById('cartCount');
  if (badge) badge.textContent = totalCount;

  const drawerCount = document.getElementById('cartDrawerCount');
  if (drawerCount) drawerCount.textContent = totalCount;

  const subtotal = document.getElementById('cartSubtotalPrice');
  if (subtotal) subtotal.textContent = `$${totalPrice.toFixed(2)}`;

  const container = document.getElementById('cartItemsContainer');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<div class="empty-cart-msg">YOUR BAG IS EMPTY.</div>';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-visual">${renderProductVisual(item)}</div>
      <div class="cart-item-details">
        <div class="cart-item-title">${escapeHtml(item.name)}</div>
        <div class="cart-item-meta">${escapeHtml(item.gender)} • SIZE: ${escapeHtml(item.size)}${item.color ? ` • COLOUR: ${escapeHtml(item.color)}` : ''}</div>
        <div class="cart-item-controls">
          <button data-action="cart-qty" data-cart-item="${escapeHtml(item.cartItemId)}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
          <span class="cart-item-qty">${item.quantity}</span>
          <button data-action="cart-qty" data-cart-item="${escapeHtml(item.cartItemId)}" data-delta="1" aria-label="Increase quantity">&plus;</button>
          <div class="cart-item-price">${escapeHtml(item.currency)}${item.price * item.quantity}</div>
        </div>
      </div>
      <button class="cart-item-remove" data-action="cart-remove" data-cart-item="${escapeHtml(item.cartItemId)}" title="Remove" aria-label="Remove item">&times;</button>
    </div>
  `).join('');
}

// The bag, product modal and checkout are fixed overlays. Without locking the
// page underneath, a finger drag that starts on the backdrop scrolls the
// catalogue behind it.
function syncPageLock() {
  const open = ['cartDrawer', 'modalBackdrop', 'checkoutBackdrop'].some((id) => {
    const el = document.getElementById(id);
    return el && el.classList.contains('open');
  });
  document.documentElement.classList.toggle('no-scroll', open);
}

function openCart() {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  if (drawer) drawer.classList.add('open');
  if (backdrop) backdrop.classList.add('open');
  syncPageLock();
}

function closeCart() {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  if (drawer) drawer.classList.remove('open');
  if (backdrop) backdrop.classList.remove('open');
  syncPageLock();
}

// -------------------------------------------------------------------------
// Product modal
// -------------------------------------------------------------------------
function openProductModal(productId) {
  const product = productById(productId);
  if (!product) return;

  const modalBody = document.getElementById('modalContent');
  if (!modalBody) return;

  const size = selectedSizes[productId] || '';
  const color = selectedColors[productId] || (product.colors && product.colors[0]) || product.colorway || '';
  const soldOut = !product.inStock || product.stock <= 0;
  const price = effectivePrice(product);
  const images = product.images || [];

  const gallery = images.length > 1
    ? `<div class="modal-gallery">
        ${images.map((src, index) => `
          <img src="${escapeHtml(src)}" alt="${escapeHtml(product.name)} image ${index + 1}"
               class="modal-gallery-thumb" data-action="swap-image" data-src="${escapeHtml(src)}" />
        `).join('')}
      </div>`
    : '';

  const sizingChart = product.sizingChartImage
    ? `<div class="modal-sizing">
        <div class="selector-label">SIZING MATRIX:</div>
        <img src="${escapeHtml(product.sizingChartImage)}" alt="Sizing chart for ${escapeHtml(product.name)}" />
        ${product.sizingInfo ? `<div class="modal-sizing-note">${escapeHtml(product.sizingInfo)}</div>` : ''}
      </div>`
    : (product.sizingInfo
      ? `<div class="modal-sizing"><span class="selector-label">FIT GUIDE:</span> ${escapeHtml(product.sizingInfo)}</div>`
      : '');

  const mainVisual = (product.primaryImage || images[0])
    ? `<img id="modalMainImg" src="${escapeHtml(product.primaryImage || images[0])}" alt="${escapeHtml(product.name)}" class="modal-main-img" />`
    : getProductSvg(product.svgType);

  modalBody.innerHTML = `
    <div class="modal-grid">
      <div class="modal-visual-box">
        <div class="modal-visual-holder">${mainVisual}</div>
        ${gallery}
      </div>
      <div class="modal-details-col">
        <div class="modal-code">${escapeHtml(product.code)} • ${escapeHtml(product.gender)} • ${escapeHtml(product.category || 'APPAREL')}${soldOut ? ' • [SOLD OUT]' : ''}</div>
        <h2 class="modal-title">${escapeHtml(product.name)}</h2>
        <div class="modal-price">
          ${formatMoney(price, product.currency)} USD
          ${product.salePrice != null ? `<span class="modal-price-was">${formatMoney(product.price, product.currency)}</span>` : ''}
        </div>
        <p class="modal-desc">${escapeHtml(product.description)}</p>

        <div class="modal-specs-list">
          ${(product.details || []).map(detail => `<div>• ${escapeHtml(detail)}</div>`).join('')}
        </div>

        ${(product.colors && product.colors.length > 1) ? `
          <div class="size-selector-group">
            <div class="selector-label">SELECT COLOUR:</div>
            <div class="size-buttons">
              ${product.colors.map(option => `
                <button class="size-btn ${option === color ? 'active' : ''}"
                        data-action="select-colour" data-id="${escapeHtml(product.id)}" data-color="${escapeHtml(option)}">
                  ${escapeHtml(option)}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="size-selector-group">
          <div class="selector-label">AVAILABLE SIZES:${(product.sizes || []).length > 0 ? ' (REQUIRED)' : ''}</div>
          <div class="size-buttons">
            ${(product.sizes || []).map(option => `
              <button class="size-btn ${option === size ? 'active' : ''}"
                      data-action="select-size" data-id="${escapeHtml(product.id)}" data-size="${escapeHtml(option)}">
                ${escapeHtml(option)}
              </button>
            `).join('')}
          </div>
        </div>

        ${sizingChart}

        <button class="yzy-buy-btn modal-buy-btn"
                data-action="modal-add" data-id="${escapeHtml(product.id)}"
                ${soldOut ? 'disabled' : ''}>
          ${soldOut ? 'OUT OF STOCK' : `ADD TO BAG — ${formatMoney(price, product.currency)}`}
        </button>
      </div>
    </div>
  `;

  const backdrop = document.getElementById('modalBackdrop');
  if (backdrop) backdrop.classList.add('open');
  syncPageLock();
}

function closeModal() {
  const backdrop = document.getElementById('modalBackdrop');
  if (backdrop) backdrop.classList.remove('open');
  syncPageLock();
}

// -------------------------------------------------------------------------
// Checkout
// -------------------------------------------------------------------------
// --- Captcha -----------------------------------------------------------------
// Loaded lazily at checkout so it costs nothing on a normal page view. If no
// site key is configured the shop works exactly as before.
let storeConfigPromise = null;

function loadStoreConfig() {
  if (!storeConfigPromise) {
    storeConfigPromise = fetch('/api/config')
      .then(response => (response.ok ? response.json() : {}))
      .catch(() => ({}));
  }
  return storeConfigPromise;
}

function ensureCaptcha() {
  return loadStoreConfig().then(config => {
    if (!config || !config.turnstileSiteKey) return null;
    const slot = document.getElementById('turnstileSlot');
    if (!slot) return null;

    if (!window.turnstile) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve(window.turnstile);
        script.onerror = () => reject(new Error('Captcha failed to load.'));
        document.head.appendChild(script);
      }).then(turnstile => {
        window.__turnstileWidgetId = turnstile.render(slot, { sitekey: config.turnstileSiteKey });
        return turnstile;
      });
    }

    if (window.__turnstileWidgetId == null) {
      window.__turnstileWidgetId = window.turnstile.render(slot, { sitekey: config.turnstileSiteKey });
    }
    return window.turnstile;
  }).catch(err => {
    console.warn('[STRCT] Captcha unavailable:', err.message);
    return null;
  });
}

function handleCheckout() {
  if (cart.length === 0) {
    alert('Your bag is empty.');
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalEl = document.getElementById('checkoutTotalVal');
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)} USD`;
  closeCart();
  const backdrop = document.getElementById('checkoutBackdrop');
  if (backdrop) backdrop.classList.add('open');
  syncPageLock();
  ensureCaptcha();
}

function closeCheckout() {
  const backdrop = document.getElementById('checkoutBackdrop');
  if (backdrop) backdrop.classList.remove('open');
  syncPageLock();
}

let checkoutInFlight = false;

async function submitCustomerOrder(event) {
  event.preventDefault();

  // Belt and braces: the button is disabled below, but a scripted or
  // double-clicked submit must not create two orders.
  if (checkoutInFlight) return;

  const form = document.getElementById('checkoutForm');
  const submitBtn = form ? form.querySelector('button[type="submit"]') : null;

  const customer = {
    name: (document.getElementById('custName')?.value || '').trim(),
    email: (document.getElementById('custEmail')?.value || '').trim(),
    address: (document.getElementById('custAddress')?.value || '').trim()
  };

  const items = cart.map(item => ({
    id: item.id,
    code: item.code,
    name: item.name,
    size: item.size,
    color: item.color,
    price: item.price,
    qty: item.quantity
  }));

  const service = window.storeService;
  if (!service) {
    alert('The store is not available right now. Please try again later.');
    return;
  }

  checkoutInFlight = true;

  const originalLabel = submitBtn ? submitBtn.textContent : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'PLACING ORDER...';
  }

  try {
    // The server re-prices and re-checks stock; the client total is only a hint.
    const captchaToken = window.turnstile && window.__turnstileWidgetId != null
      ? window.turnstile.getResponse(window.__turnstileWidgetId)
      : null;

    const order = await service.createOrder({ customer, items, captchaToken });

    cart = [];
    saveCartToStorage();
    updateCartUI();
    closeCheckout();
    if (form) form.reset();

    alert(`ORDER ${order.id} CONFIRMED\nTotal: $${Number(order.total).toFixed(2)} USD\n\nA confirmation will be sent to ${customer.email}.`);
    await syncCatalogFromStore();
  } catch (err) {
    console.error('[STRCT] Checkout failed:', err);
    if (window.turnstile && window.__turnstileWidgetId != null) {
      window.turnstile.reset(window.__turnstileWidgetId);
    }
    alert(`We could not place your order.\n\n${err.message}`);
  } finally {
    checkoutInFlight = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel || 'CONFIRM & PLACE ORDER';
    }
  }
}

// -------------------------------------------------------------------------
// Clock
// -------------------------------------------------------------------------
function updateClock() {
  const el = document.getElementById('liveClock');
  if (!el) return;
  // toTimeString() is local time. Label it UTC only if it actually is UTC.
  el.textContent = `${new Date().toISOString().slice(11, 19)} UTC`;
}

// -------------------------------------------------------------------------
// Delegated click handling for all dynamic elements
// -------------------------------------------------------------------------
function setupDelegatedEvents() {
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    if (!target) return;

    const action = target.dataset.action;

    switch (action) {
      case 'open-modal':
        openProductModal(target.dataset.id);
        break;
      case 'select-size':
        selectSize(target.dataset.id, target.dataset.size);
        break;
      case 'select-colour':
        selectColor(target.dataset.id, target.dataset.color);
        break;
      case 'add-to-bag':
        addToCart(target.dataset.id);
        break;
      case 'modal-add': {
        const id = target.dataset.id;
        addToCart(id);
        const product = productById(id);
        if (product && (selectedSizes[id] || !(product.sizes || []).length)) closeModal();
        break;
      }
      case 'cart-qty':
        updateCartQuantity(target.dataset.cartItem, Number(target.dataset.delta));
        break;
      case 'cart-remove':
        removeFromCart(target.dataset.cartItem);
        break;
      case 'swap-image': {
        const main = document.getElementById('modalMainImg');
        if (main) main.src = target.dataset.src;
        break;
      }
      default:
        break;
    }
  });

  // Keyboard access for the product visual tile.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target.closest('[data-action="open-modal"]');
    if (!target) return;
    event.preventDefault();
    openProductModal(target.dataset.id);
  });
}

// -------------------------------------------------------------------------
// Init
// -------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
  loadCartFromStorage();
  setupGenderSwitch();
  updateGenderBadges();
  setupDelegatedEvents();

  await syncCatalogFromStore();

  setInterval(updateClock, 1000);
  updateClock();

  document.getElementById('heroBuyBtn')?.addEventListener('click', () => {
    if (currentHeroId) addToCart(currentHeroId);
  });

  document.getElementById('heroInspectBtn')?.addEventListener('click', () => {
    if (currentHeroId) openProductModal(currentHeroId);
  });

  document.getElementById('heroVisualCard')?.addEventListener('click', () => {
    if (currentHeroId) openProductModal(currentHeroId);
  });

  document.getElementById('cartToggleBtn')?.addEventListener('click', openCart);
  document.getElementById('cartCloseBtn')?.addEventListener('click', closeCart);
  document.getElementById('cartBackdrop')?.addEventListener('click', closeCart);
  document.getElementById('checkoutBtn')?.addEventListener('click', handleCheckout);
  document.getElementById('checkoutCloseBtn')?.addEventListener('click', closeCheckout);
  document.getElementById('checkoutForm')?.addEventListener('submit', submitCustomerOrder);

  const checkoutBackdrop = document.getElementById('checkoutBackdrop');
  if (checkoutBackdrop) {
    checkoutBackdrop.addEventListener('click', event => {
      if (event.target.id === 'checkoutBackdrop') closeCheckout();
    });
  }

  document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);

  const modalBackdrop = document.getElementById('modalBackdrop');
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', event => {
      if (event.target.id === 'modalBackdrop') closeModal();
    });
  }

  window.addEventListener('strct:inventory-updated', () => {
    syncCatalogFromStore();
  });

  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeCart();
    closeModal();
    closeCheckout();
  });
});
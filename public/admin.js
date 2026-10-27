// =========================================================================
// STRCT // ADMIN CONTROLLER
//
// Authentication is Supabase Auth (email + password). The old 4-digit PIN was
// a constant in this file, which meant the dashboard was open to anyone who
// viewed source. Every write now depends on a real session, and every database
// error is surfaced instead of being swallowed.
// =========================================================================

let currentProducts = [];
let currentOrders = [];
let activeGenderFilter = 'ALL';
let activeEditingProductId = null;
let uploadedImagesList = [];
let currentVariantMatrix = [];
let dashboardInitialised = false;
let alertTimer = null;

// -------------------------------------------------------------------------
// Small helpers
// -------------------------------------------------------------------------
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showAlert(message, kind) {
  const el = document.getElementById('adminAlert');
  if (!el) return;
  el.textContent = message;
  el.className = `admin-alert ${kind || 'info'} visible`;
  clearTimeout(alertTimer);
  if (kind !== 'error') {
    alertTimer = setTimeout(() => { el.className = 'admin-alert'; }, 6000);
  }
}

function clearAlert() {
  const el = document.getElementById('adminAlert');
  if (el) el.className = 'admin-alert';
}

function describeError(err) {
  if (!err) return 'Unknown error.';
  return err.message || String(err);
}

// -------------------------------------------------------------------------
// Auth
// -------------------------------------------------------------------------
async function handleAuthSubmit(event) {
  if (event) event.preventDefault();

  const emailInput = document.getElementById('adminEmailInput');
  const passwordInput = document.getElementById('adminPasswordInput');
  const errorEl = document.getElementById('authError');
  const submitBtn = document.getElementById('authSubmitBtn');

  const email = (emailInput ? emailInput.value : '').trim();
  const password = (passwordInput ? passwordInput.value : '');

  if (errorEl) errorEl.style.display = 'none';

  if (submitBtn) {
    submitBtn.textContent = 'SIGNING IN...';
    submitBtn.disabled = true;
  }

  try {
    await window.storeService.signIn(email, password);
    if (passwordInput) passwordInput.value = '';
    unlockDashboard();
  } catch (err) {
    if (errorEl) {
      errorEl.textContent = describeError(err).toUpperCase();
      errorEl.style.display = 'block';
    }
    if (passwordInput) {
      passwordInput.value = '';
      passwordInput.focus();
    }
  } finally {
    if (submitBtn) {
      submitBtn.textContent = 'SIGN IN →';
      submitBtn.disabled = false;
    }
  }
}

function unlockDashboard() {
  const overlay = document.getElementById('authOverlay');
  const app = document.getElementById('adminApp');
  if (overlay) overlay.classList.add('hidden');
  if (app) app.classList.remove('hidden');
  initDashboard();
}

async function lockAdmin() {
  try {
    await window.storeService.signOut();
  } catch (err) {
    console.warn('[STRCT] Sign out failed:', err);
  }

  const overlay = document.getElementById('authOverlay');
  const app = document.getElementById('adminApp');
  if (overlay) overlay.classList.remove('hidden');
  if (app) app.classList.add('hidden');

  const passwordInput = document.getElementById('adminPasswordInput');
  if (passwordInput) passwordInput.value = '';
}

// -------------------------------------------------------------------------
// Clock
// -------------------------------------------------------------------------
function updateAdminClock() {
  const el = document.getElementById('adminClock');
  if (el) el.textContent = `${new Date().toISOString().slice(11, 19)} UTC`;
}

// -------------------------------------------------------------------------
// Tabs
// -------------------------------------------------------------------------
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));

  const map = {
    inventory: ['tabInventoryBtn', 'inventoryTab'],
    orders: ['tabOrdersBtn', 'ordersTab'],
    sql: ['tabSqlBtn', 'sqlTab']
  };

  const pair = map[tabName];
  if (!pair) return;

  const button = document.getElementById(pair[0]);
  const panel = document.getElementById(pair[1]);
  if (button) button.classList.add('active');
  if (panel) panel.classList.add('active');
}

// -------------------------------------------------------------------------
// Data refresh
// -------------------------------------------------------------------------
async function refreshDashboard() {
  const service = window.storeService;

  if (!service.isCloudConnected()) {
    const statusText = document.getElementById('dbStatusText');
    if (statusText) statusText.textContent = 'LOCAL DEMO MODE — DATA STAYS IN THIS BROWSER';
  } else {
    const statusText = document.getElementById('dbStatusText');
    if (statusText) {
      const who = service.currentUserEmail();
      statusText.textContent = who ? `SUPABASE LIVE — ${who}` : 'SUPABASE LIVE — NOT SIGNED IN';
    }
  }

  try {
    currentProducts = await service.getProducts({ includeInactive: true });
    currentOrders = await service.getOrders();
    const metrics = await service.getMetrics();

    clearAlert();

    const revenueEl = document.getElementById('kpiRevenue');
    if (revenueEl) {
      revenueEl.textContent = `$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    const unitsEl = document.getElementById('kpiUnits');
    if (unitsEl) unitsEl.textContent = metrics.totalUnitsSold;
    const ordersEl = document.getElementById('kpiOrdersCount');
    if (ordersEl) ordersEl.textContent = `${metrics.totalOrders} ORDERS PROCESSED`;
    const aovEl = document.getElementById('kpiAov');
    if (aovEl) aovEl.textContent = `$${metrics.aov}`;
    const invEl = document.getElementById('kpiInventory');
    if (invEl) invEl.textContent = metrics.totalInventoryUnits;
    const alertsEl = document.getElementById('kpiAlerts');
    if (alertsEl) alertsEl.textContent = `${metrics.lowStockCount} LOW STOCK / ${metrics.outOfStockCount} SOLD OUT`;

    const invTab = document.getElementById('invCountTab');
    if (invTab) invTab.textContent = currentProducts.length;
    const ordTab = document.getElementById('ordersCountTab');
    if (ordTab) ordTab.textContent = currentOrders.length;

    renderInventoryTable();
    renderOrdersTable();
  } catch (err) {
    console.error('[STRCT] refreshDashboard failed:', err);
    showAlert(describeError(err), 'error');
    currentProducts = [];
    currentOrders = [];
    renderInventoryTable();
    renderOrdersTable();
  }
}

// -------------------------------------------------------------------------
// Inventory table
// -------------------------------------------------------------------------
function getProductThumbnail(product) {
  const image = product.primaryImage || (product.images && product.images[0]);
  if (image) {
    return `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" style="width:40px; height:40px; object-fit:cover; border:1px solid #333;" />`;
  }
  return `<div style="width:40px; height:40px; background:#181818; border:1px solid #333; display:flex; align-items:center; justify-content:center; font-family:var(--font-mono); font-size:9px; color:#666;">STR</div>`;
}

function renderInventoryTable() {
  const tbody = document.getElementById('inventoryTableBody');
  if (!tbody) return;

  const searchInput = document.getElementById('invSearchInput');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

  const filtered = currentProducts.filter(product => {
    const haystack = [product.name, product.code, product.gender, product.category]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (query && !haystack.includes(query)) return false;

    if (activeGenderFilter === 'MALE') return product.gender === 'MALE';
    if (activeGenderFilter === 'FEMALE') return product.gender === 'FEMALE';
    if (activeGenderFilter === 'LOW_STOCK') return product.stock <= 10;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 32px; color: #666; font-family:var(--font-mono); font-size:12px;">NO PRODUCTS${query ? ' MATCHING THAT SEARCH' : ' IN THE CATALOGUE YET'}</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(product => {
    const stock = product.stock || 0;
    const status = product.status || 'Active';
    let badge;

    if (status === 'Draft') {
      badge = '<span class="badge-draft">DRAFT</span>';
    } else if (status === 'Archived') {
      badge = '<span class="badge-soldout">ARCHIVED</span>';
    } else if (stock <= 0) {
      badge = '<span class="badge-soldout">SOLD OUT</span>';
    } else if (stock <= 10) {
      badge = `<span class="badge-lowstock">LOW (${stock})</span>`;
    } else {
      badge = `<span class="badge-instock">ACTIVE (${stock})</span>`;
    }

    const price = product.salePrice != null
      ? `<span style="text-decoration:line-through; color:#777; font-size:11px;">$${product.price}</span> $${product.salePrice}`
      : `$${product.price}`;

    return `
      <tr>
        <td style="width: 50px;">${getProductThumbnail(product)}</td>
        <td><span class="product-code-badge">${escapeHtml(product.code)}</span></td>
        <td>
          <div style="font-weight: 700; color: #fff;">${escapeHtml(product.name)}</div>
          <div style="font-size: 11px; color: #777;">${escapeHtml(product.category)} • ${escapeHtml(product.colorway || 'MONO')}</div>
        </td>
        <td><span class="gender-tag">${escapeHtml(product.gender)}</span></td>
        <td style="font-family: var(--font-mono); font-weight: 700;">${price}</td>
        <td>
          <div class="stock-counter">
            <button class="stock-step-btn" data-stock-id="${escapeHtml(product.id)}" data-stock-delta="-1" title="Decrement Stock">&minus;</button>
            <span class="stock-val">${stock}</span>
            <button class="stock-step-btn" data-stock-id="${escapeHtml(product.id)}" data-stock-delta="1" title="Increment Stock">&plus;</button>
          </div>
        </td>
        <td>${badge}</td>
        <td style="white-space:nowrap;">
          <button class="admin-btn-sm" data-edit-id="${escapeHtml(product.id)}">EDIT</button>
          <button class="admin-btn-sm" data-toggle-id="${escapeHtml(product.id)}">${product.inStock && stock > 0 ? 'ZERO' : 'RESTOCK 25'}</button>
          <button class="admin-btn-danger" data-delete-id="${escapeHtml(product.id)}">DEL</button>
        </td>
      </tr>
    `;
  }).join('');
}

// -------------------------------------------------------------------------
// Orders table
// -------------------------------------------------------------------------
function renderOrdersTable() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  const searchInput = document.getElementById('orderSearchInput');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

  const filtered = currentOrders.filter(order => {
    const haystack = [
      order.id,
      order.customer && order.customer.name,
      order.customer && order.customer.email
    ].filter(Boolean).join(' ').toLowerCase();
    return !query || haystack.includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 32px; color: #666; font-family:var(--font-mono); font-size:12px;">${currentOrders.length === 0 ? 'NO ORDERS YET' : 'NO ORDERS MATCHING THAT SEARCH'}</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(order => {
    const created = order.createdAt ? new Date(order.createdAt) : new Date();
    const formattedDate = created.toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const itemsSummary = (order.items || [])
      .map(item => `${item.qty || 1}x ${escapeHtml(item.name)} [${escapeHtml(item.size || 'STD')}${item.color ? ` / ${escapeHtml(item.color)}` : ''}]`)
      .join('<br>');

    let statusBadge = `<span class="badge-instock">${escapeHtml(order.status)}</span>`;
    if (order.status === 'PROCESSING') statusBadge = '<span class="badge-lowstock">PROCESSING</span>';
    if (order.status === 'CANCELLED') statusBadge = '<span class="badge-soldout">CANCELLED</span>';

    const customer = order.customer || {};
    const allItems = (order.items || []).map(item => `${item.name} x${item.qty || 1}`).join(', ');

    return `
      <tr>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #fff;">${escapeHtml(order.id)}</td>
        <td style="font-family: var(--font-mono); font-size: 11px; color: #888;">${escapeHtml(formattedDate)}</td>
        <td>
          <div style="font-weight: 600; color: #fff;">${escapeHtml(customer.name || 'GUEST')}</div>
          <div style="font-size: 11px; color: #777;">${escapeHtml(customer.email || '')}</div>
          <div style="font-size: 11px; color: #555;">${escapeHtml(customer.address || '')}</div>
        </td>
        <td style="font-size: 12px; color: #bbb; line-height: 1.4;">${itemsSummary}</td>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #00e676;">$${Number(order.total || 0).toFixed(2)}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="admin-btn-sm" data-order-id="${escapeHtml(order.id)}" data-order-items="${escapeHtml(allItems)}">${order.status === 'FULFILLED' ? 'MARK PENDING' : 'FULFILL'}</button>
        </td>
      </tr>
    `;
  }).join('');
}

// -------------------------------------------------------------------------
// Row actions (delegated — no product data inside onclick attributes)
// -------------------------------------------------------------------------
function setupTableDelegation() {
  const tbody = document.getElementById('inventoryTableBody');
  if (tbody) {
    tbody.addEventListener('click', async event => {
      const stockBtn = event.target.closest('[data-stock-id]');
      if (stockBtn) {
        await adjustProductStock(stockBtn.dataset.stockId, Number(stockBtn.dataset.stockDelta));
        return;
      }
      const editBtn = event.target.closest('[data-edit-id]');
      if (editBtn) {
        await openEditProductModal(editBtn.dataset.editId);
        return;
      }
      const toggleBtn = event.target.closest('[data-toggle-id]');
      if (toggleBtn) {
        await toggleStockStatus(toggleBtn.dataset.toggleId);
        return;
      }
      const deleteBtn = event.target.closest('[data-delete-id]');
      if (deleteBtn) {
        await deleteProductConfirm(deleteBtn.dataset.deleteId);
      }
    });
  }

  const ordersBody = document.getElementById('ordersTableBody');
  if (ordersBody) {
    ordersBody.addEventListener('click', async event => {
      const button = event.target.closest('[data-order-id]');
      if (!button) return;
      await toggleOrderStatus(button.dataset.orderId);
    });
  }
}

async function adjustProductStock(id, delta) {
  try {
    await window.storeService.updateStock(id, delta);
    await refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

async function toggleStockStatus(id) {
  try {
    const product = await window.storeService.getProductById(id);
    if (!product) {
      showAlert('That product no longer exists.', 'error');
      return;
    }
    if (product.stock > 0) {
      await window.storeService.updateProduct(id, { stock: 0 });
    } else {
      await window.storeService.updateProduct(id, { stock: 25 });
    }
    await refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

async function deleteProductConfirm(id) {
  const product = currentProducts.find(p => p.id === id);
  const label = product ? `${product.name} (${product.code})` : id;
  if (!confirm(`Permanently delete ${label}?\n\nThis removes it from the database and cannot be undone.`)) return;

  try {
    await window.storeService.deleteProduct(id);
    showAlert(`Deleted ${label}.`, 'success');
    await refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

async function toggleOrderStatus(orderId) {
  try {
    const order = currentOrders.find(o => o.id === orderId);
    if (!order) return;
    const next = order.status === 'FULFILLED' ? 'PROCESSING' : 'FULFILLED';
    await window.storeService.updateOrderStatus(orderId, next);
    await refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

function filterInventory() {
  renderInventoryTable();
}

function filterGender(gender) {
  activeGenderFilter = gender;
  document.querySelectorAll('.pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === gender);
  });
  renderInventoryTable();
}

function filterOrders() {
  renderOrdersTable();
}

// -------------------------------------------------------------------------
// Product form
// -------------------------------------------------------------------------
const SVG_BY_CATEGORY = {
  FOOTWEAR: 'slide',
  BOTTOMS: 'cargo',
  ACCESSORIES: 'shades',
  TOPS: 'tee',
  APPAREL: 'tee'
};

function defaultSvgType(category, gender) {
  if (category === 'TOPS' && gender === 'FEMALE') return 'crop-hoodie';
  return SVG_BY_CATEGORY[category] || 'tee';
}

function openCreateProductModal() {
  activeEditingProductId = null;
  uploadedImagesList = [];
  currentVariantMatrix = [];

  document.getElementById('productModalTitle').textContent = 'CREATE NEW PRODUCT';
  document.getElementById('prodFormId').value = '';
  document.getElementById('prodFormName').value = '';
  document.getElementById('prodFormCode').value = `STR-${Date.now().toString().slice(-4)}`;
  document.getElementById('prodFormGender').value = 'MALE';
  document.getElementById('prodFormCategory').value = 'APPAREL';
  document.getElementById('prodFormStatus').value = 'Active';
  document.getElementById('prodFormPrice').value = '20.00';
  document.getElementById('prodFormSalePrice').value = '';
  document.getElementById('prodFormDisplayOrder').value = String(currentProducts.length + 1);
  document.getElementById('prodFormDescription').value = '';
  document.getElementById('prodFormSpecs').value = '';
  document.getElementById('prodFormColors').value = 'CARBON BLACK';
  document.getElementById('prodFormSizes').value = '1 (S), 2 (M), 3 (L)';
  document.getElementById('prodSizingChartUrl').value = '';
  document.getElementById('prodFormSizingInfo').value = '';

  renderImagesPreview();
  previewSizingChart();
  regenerateVariantMatrix();

  document.getElementById('productFormModal').classList.add('open');
}

async function openEditProductModal(id) {
  try {
    const product = await window.storeService.getProductById(id);
    if (!product) {
      showAlert('That product no longer exists.', 'error');
      return;
    }

    activeEditingProductId = id;
    uploadedImagesList = Array.isArray(product.images) ? [...product.images] : [];
    if (product.primaryImage && !uploadedImagesList.includes(product.primaryImage)) {
      uploadedImagesList.unshift(product.primaryImage);
    }
    currentVariantMatrix = JSON.parse(JSON.stringify(product.variantMatrix || []));

    document.getElementById('productModalTitle').textContent = `EDIT PRODUCT // ${product.code}`;
    document.getElementById('prodFormId').value = product.id;
    document.getElementById('prodFormName').value = product.name || '';
    document.getElementById('prodFormCode').value = product.code || '';
    document.getElementById('prodFormGender').value = product.gender || 'MALE';
    document.getElementById('prodFormCategory').value = product.category || 'APPAREL';
    document.getElementById('prodFormStatus').value = product.status || 'Active';
    document.getElementById('prodFormPrice').value = product.price;
    document.getElementById('prodFormSalePrice').value = product.salePrice != null ? product.salePrice : '';
    document.getElementById('prodFormDisplayOrder').value = product.displayOrder;
    document.getElementById('prodFormDescription').value = product.description || '';
    document.getElementById('prodFormSpecs').value = (product.details || []).join('\n');
    document.getElementById('prodFormColors').value = (product.colors || []).join(', ');
    document.getElementById('prodFormSizes').value = (product.sizes || []).join(', ');
    document.getElementById('prodSizingChartUrl').value = product.sizingChartImage || '';
    document.getElementById('prodFormSizingInfo').value = product.sizingInfo || '';

    renderImagesPreview();
    previewSizingChart();
    renderVariantMatrixUI();

    document.getElementById('productFormModal').classList.add('open');
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

function closeProductModal() {
  document.getElementById('productFormModal').classList.remove('open');
  activeEditingProductId = null;
}

// -------------------------------------------------------------------------
// Images — uploaded to Supabase Storage, never stored as base64
// -------------------------------------------------------------------------
async function handleImageFileUpload(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (files.length === 0) return;

  for (const file of files) {
    try {
      showAlert(`Uploading ${file.name}...`, 'info');
      const url = await window.storeService.uploadProductImage(file);
      uploadedImagesList.push(url);
      renderImagesPreview();
      showAlert(`Uploaded ${file.name}.`, 'success');
    } catch (err) {
      showAlert(`${file.name}: ${describeError(err)}`, 'error');
    }
  }
}

function addUrlImage() {
  const input = document.getElementById('prodImageUrlInput');
  const url = (input.value || '').trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url) && !url.startsWith('/')) {
    showAlert('Image URLs must start with http:// or https://.', 'error');
    return;
  }
  uploadedImagesList.push(url);
  input.value = '';
  renderImagesPreview();
}

function removeUploadedImage(index) {
  uploadedImagesList.splice(index, 1);
  renderImagesPreview();
}

function setAsPrimaryImage(index) {
  const [item] = uploadedImagesList.splice(index, 1);
  if (item) uploadedImagesList.unshift(item);
  renderImagesPreview();
}

function renderImagesPreview() {
  const container = document.getElementById('productImagesPreview');
  if (!container) return;

  if (uploadedImagesList.length === 0) {
    container.innerHTML = '<span style="font-size:11px; color:#666; font-family:var(--font-mono);">No images yet. Upload a file or paste a URL; without one the product renders as a line illustration.</span>';
    return;
  }

  container.innerHTML = uploadedImagesList.map((src, index) => `
    <div class="img-preview-thumb ${index === 0 ? 'is-primary' : ''}">
      <img src="${escapeHtml(src)}" alt="Product image ${index + 1}" data-primary-index="${index}" title="Click to make primary image" />
      <button type="button" class="remove-img-btn" data-remove-image="${index}" title="Remove">&times;</button>
      ${index === 0 ? '<span class="primary-badge">PRIMARY</span>' : ''}
    </div>
  `).join('');
}

async function handleSizingChartUpload(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;

  try {
    showAlert(`Uploading ${file.name}...`, 'info');
    const url = await window.storeService.uploadProductImage(file);
    document.getElementById('prodSizingChartUrl').value = url;
    previewSizingChart();
    showAlert('Sizing chart uploaded.', 'success');
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

function previewSizingChart() {
  const container = document.getElementById('sizingChartPreview');
  const input = document.getElementById('prodSizingChartUrl');
  if (!container || !input) return;

  const url = (input.value || '').trim();
  if (!url) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = `<img src="${escapeHtml(url)}" style="max-width:120px; max-height:80px; object-fit:contain; border:1px solid #444;" alt="Sizing chart preview" />`;
}

// -------------------------------------------------------------------------
// Variant matrix
// -------------------------------------------------------------------------
function regenerateVariantMatrix() {
  const colors = (document.getElementById('prodFormColors').value || '')
    .split(',').map(c => c.trim()).filter(Boolean);

  const sizes = (document.getElementById('prodFormSizes').value || '')
    .split(',').map(s => s.trim()).filter(Boolean);

  const next = [];
  colors.forEach(color => {
    sizes.forEach(size => {
      const existing = currentVariantMatrix.find(v => v.color === color && v.size === size);
      next.push({
        color,
        size,
        // New combinations start at zero. The old default of 20 invented
        // inventory that did not exist.
        stock: existing ? existing.stock : 0,
        available: existing ? existing.available : false
      });
    });
  });

  currentVariantMatrix = next;
  renderVariantMatrixUI();
}

function renderVariantMatrixUI() {
  const container = document.getElementById('variantMatrixContainer');
  if (!container) return;

  if (currentVariantMatrix.length === 0) {
    container.innerHTML = '<span style="font-size:11px; color:#666; font-family:var(--font-mono);">Add at least one colour and one size above to build a stock matrix.</span>';
    return;
  }

  const total = currentVariantMatrix.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0);

  container.innerHTML = `
    <table class="variant-matrix-table">
      <thead>
        <tr><th>COLOUR</th><th>SIZE</th><th>STOCK QTY</th><th>STATUS</th></tr>
      </thead>
      <tbody>
        ${currentVariantMatrix.map((variant, index) => `
          <tr>
            <td style="color:#fff; font-weight:600;">${escapeHtml(variant.color)}</td>
            <td style="font-family:var(--font-mono);">${escapeHtml(variant.size)}</td>
            <td><input type="number" class="variant-stock-input" value="${variant.stock}" min="0" data-variant-index="${index}" /></td>
            <td>
              <label style="display:flex; align-items:center; gap:4px; font-size:11px; cursor:pointer;">
                <input type="checkbox" ${variant.available && variant.stock > 0 ? 'checked' : ''} data-variant-toggle="${index}" />
                <span>${variant.available && variant.stock > 0 ? 'AVAILABLE' : 'OUT'}</span>
              </label>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div style="font-family:var(--font-mono); font-size:11px; color:#888; margin-top:8px;">TOTAL UNITS: ${total}</div>
  `;

  container.querySelectorAll('[data-variant-index]').forEach(input => {
    input.addEventListener('change', event => {
      const index = Number(event.target.dataset.variantIndex);
      const parsed = Math.max(0, parseInt(event.target.value, 10) || 0);
      if (currentVariantMatrix[index]) {
        currentVariantMatrix[index].stock = parsed;
        currentVariantMatrix[index].available = parsed > 0;
      }
      renderVariantMatrixUI();
    });
  });

  container.querySelectorAll('[data-variant-toggle]').forEach(box => {
    box.addEventListener('change', event => {
      const index = Number(event.target.dataset.variantToggle);
      if (currentVariantMatrix[index]) {
        currentVariantMatrix[index].available = event.target.checked;
      }
      renderVariantMatrixUI();
    });
  });
}

// -------------------------------------------------------------------------
// Product save
// -------------------------------------------------------------------------
async function handleProductFormSubmit(event) {
  event.preventDefault();

  const saveBtn = document.getElementById('saveProductBtn');
  const isEditing = Boolean(activeEditingProductId);

  const id = isEditing
    ? activeEditingProductId
    : (document.getElementById('prodFormId').value.trim() || `str-${Date.now()}`);

  const name = document.getElementById('prodFormName').value.trim();
  if (!name) {
    showAlert('A product needs a name.', 'error');
    return;
  }

  const code = document.getElementById('prodFormCode').value.trim();
  const gender = document.getElementById('prodFormGender').value;
  const category = document.getElementById('prodFormCategory').value.trim() || 'APPAREL';
  const status = document.getElementById('prodFormStatus').value;
  const price = parseFloat(document.getElementById('prodFormPrice').value);
  if (!Number.isFinite(price) || price < 0) {
    showAlert('Enter a valid price.', 'error');
    return;
  }

  const salePriceRaw = document.getElementById('prodFormSalePrice').value.trim();
  const salePrice = salePriceRaw === '' ? null : parseFloat(salePriceRaw);

  const sizes = document.getElementById('prodFormSizes').value
    .split(',').map(s => s.trim()).filter(Boolean);
  const colors = document.getElementById('prodFormColors').value
    .split(',').map(c => c.trim()).filter(Boolean);

  const payload = {
    name,
    code: code || name.slice(0, 12).toUpperCase().replace(/\s+/g, '-'),
    gender,
    category,
    status,
    price,
    salePrice,
    displayOrder: parseInt(document.getElementById('prodFormDisplayOrder').value, 10) || 0,
    currency: '$',
    season: 'STRCT 01',
    colorway: colors[0] || 'MONO',
    colors,
    sizes,
    defaultSize: sizes[0] || '',
    description: document.getElementById('prodFormDescription').value.trim(),
    details: document.getElementById('prodFormSpecs').value.split('\n').map(s => s.trim()).filter(Boolean),
    images: [...uploadedImagesList],
    primaryImage: uploadedImagesList[0] || '',
    sizingChartImage: document.getElementById('prodSizingChartUrl').value.trim(),
    sizingInfo: document.getElementById('prodFormSizingInfo').value.trim(),
    variantMatrix: currentVariantMatrix
  };

  // Derived from the matrix, but never invented: an existing product with no
  // matrix keeps the stock it already had.
  if (currentVariantMatrix.length > 0) {
    payload.stock = currentVariantMatrix.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0);
  } else if (!isEditing) {
    payload.stock = 0;
  }

  if (!isEditing) {
    payload.id = id;
    payload.svgType = defaultSvgType(category, gender);
  }

  if (saveBtn) {
    saveBtn.textContent = 'SAVING...';
    saveBtn.disabled = true;
  }

  try {
    if (isEditing) {
      await window.storeService.updateProduct(id, payload);
      showAlert(`Saved ${name}.`, 'success');
    } else {
      await window.storeService.createProduct(payload);
      showAlert(`Created ${name}.`, 'success');
    }
    closeProductModal();
    await refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  } finally {
    if (saveBtn) {
      saveBtn.textContent = 'SAVE PRODUCT';
      saveBtn.disabled = false;
    }
  }
}

// -------------------------------------------------------------------------
// Demo utilities — local mode only
// -------------------------------------------------------------------------
async function generateSimulatedOrder() {
  if (window.storeService.isCloudConnected()) {
    showAlert('Simulated orders are disabled while the live database is connected, so test data never mixes with real sales.', 'error');
    return;
  }

  const customers = [
    { name: 'Julian Thorne', email: 'j.thorne@archive.co', address: '14 Wardour St, Soho, London' },
    { name: 'Avery Sterling', email: 'avery@design-lab.io', address: '401 Richmond St, Toronto, ON' },
    { name: 'Mateo Silva', email: 'mateo@silva-atelier.es', address: 'Carrer de Mallorca 240, Barcelona' }
  ];

  const available = currentProducts.filter(p => p.stock > 0 && p.status === 'Active');
  if (available.length === 0) {
    showAlert('No active products with stock — nothing to simulate.', 'error');
    return;
  }

  const product = available[Math.floor(Math.random() * available.length)];
  const customer = customers[Math.floor(Math.random() * customers.length)];
  const qty = Math.floor(Math.random() * 2) + 1;

  try {
    await window.storeService.createOrder({
      customer,
      items: [{
        id: product.id,
        code: product.code,
        name: product.name,
        size: (product.sizes && product.sizes[0]) || 'STD',
        color: (product.colors && product.colors[0]) || 'MONO',
        qty
      }]
    });
    await refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

function resetInventoryDefaults() {
  try {
    if (!confirm('Reset the local demo catalogue and orders to their defaults?')) return;
    window.storeService.resetToDefault();
    refreshDashboard();
  } catch (err) {
    showAlert(describeError(err), 'error');
  }
}

// -------------------------------------------------------------------------
// Database config modal
// -------------------------------------------------------------------------
function openDbConfigModal() {
  const cfg = window.storeService.getSupabaseConfig();
  const urlInput = document.getElementById('modalSupabaseUrl');
  const keyInput = document.getElementById('modalSupabaseKey');
  if (urlInput) urlInput.value = cfg.url || '';
  if (keyInput) keyInput.value = cfg.anonKey || '';
  document.getElementById('dbConfigModal').classList.add('open');
}

function closeDbConfigModal() {
  document.getElementById('dbConfigModal').classList.remove('open');
}

function saveModalDbConfig() {
  saveCloudDbConfig();
  closeDbConfigModal();
}

function saveCloudDbConfig() {
  const url = document.getElementById('cfgSupabaseUrl').value.trim();
  const key = document.getElementById('cfgSupabaseKey').value.trim();

  if (!url || !key) {
    showAlert('Provide both the project URL and the public anon key.', 'error');
    return;
  }
  if (!confirm('Save these database credentials and reload? The page will restart.')) return;

  window.storeService.saveSupabaseConfig(url, key);
}

// -------------------------------------------------------------------------
// Init
// -------------------------------------------------------------------------
function initDashboard() {
  if (dashboardInitialised) {
    refreshDashboard();
    return;
  }
  dashboardInitialised = true;

  setInterval(updateAdminClock, 1000);
  updateAdminClock();

  const cfg = window.storeService.getSupabaseConfig();
  const urlInput = document.getElementById('cfgSupabaseUrl');
  const keyInput = document.getElementById('cfgSupabaseKey');
  if (urlInput && cfg.url) urlInput.value = cfg.url;
  if (keyInput && cfg.anonKey) keyInput.value = cfg.anonKey;

  setupTableDelegation();
  refreshDashboard();
}

// Expose the handlers referenced by inline attributes in admin.html.
Object.assign(window, {
  handleAuthSubmit,
  unlockDashboard,
  lockAdmin,
  switchTab,
  refreshDashboard,
  filterInventory,
  filterGender,
  filterOrders,
  openCreateProductModal,
  openEditProductModal,
  closeProductModal,
  handleImageFileUpload,
  addUrlImage,
  removeUploadedImage,
  setAsPrimaryImage,
  handleSizingChartUpload,
  previewSizingChart,
  regenerateVariantMatrix,
  handleProductFormSubmit,
  generateSimulatedOrder,
  resetInventoryDefaults,
  openDbConfigModal,
  closeDbConfigModal,
  saveModalDbConfig,
  saveCloudDbConfig
});

document.addEventListener('DOMContentLoaded', async () => {
  const service = window.storeService;
  await service.ready;

  const errorEl = document.getElementById('authError');

  if (!service.isCloudConnected()) {
    if (errorEl) {
      errorEl.textContent = 'NO DATABASE CONNECTED — RUN supabase/schema.sql, THEN RELOAD';
      errorEl.style.display = 'block';
    }
    document.getElementById('adminEmailInput')?.setAttribute('disabled', 'disabled');
    document.getElementById('adminPasswordInput')?.setAttribute('disabled', 'disabled');
    document.getElementById('authSubmitBtn')?.setAttribute('disabled', 'disabled');
    return;
  }

  if (service.isAuthenticated()) {
    unlockDashboard();
  } else {
    document.getElementById('adminEmailInput')?.focus();
  }

  service.onAuthChange(session => {
    if (session) {
      unlockDashboard();
    } else {
      const overlay = document.getElementById('authOverlay');
      const app = document.getElementById('adminApp');
      if (overlay) overlay.classList.remove('hidden');
      if (app) app.classList.add('hidden');
    }
  });
});

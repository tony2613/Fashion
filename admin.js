// =========================================================================
// STRCT // ADMIN DASHBOARD INTERACTION CONTROLLER
// Real-time metrics, dynamic stock adjustment, simulated orders, and DB sync
// =========================================================================

const ADMIN_PIN = "1234";
let currentProducts = [];
let currentOrders = [];
let activeGenderFilter = 'ALL';
let activeEditingProductId = null;
let uploadedImagesList = [];
let currentVariantMatrix = [];

// --- AUTHENTICATION GATE ---
function handleAuthSubmit(e) {
  if (e) e.preventDefault();
  const pinInput = document.getElementById('adminPinInput');
  const errorEl = document.getElementById('authError');
  const submitBtn = document.getElementById('authSubmitBtn');

  const enteredPin = (pinInput ? pinInput.value : '').trim();

  if (submitBtn) {
    submitBtn.textContent = 'VERIFYING...';
    submitBtn.disabled = true;
  }

  setTimeout(() => {
    if (enteredPin === ADMIN_PIN) {
      sessionStorage.setItem('STRCT_ADMIN_AUTH', 'true');
      if (errorEl) errorEl.style.display = 'none';
      unlockDashboard();
    } else {
      if (errorEl) {
        errorEl.textContent = 'INVALID CREDENTIALS // ACCESS DENIED';
        errorEl.style.display = 'block';
      }
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
    }
    if (submitBtn) {
      submitBtn.textContent = 'AUTHENTICATE →';
      submitBtn.disabled = false;
    }
  }, 100);
}

function unlockDashboard() {
  const overlay = document.getElementById('authOverlay');
  const app = document.getElementById('adminApp');
  if (overlay) overlay.classList.add('hidden');
  if (app) app.classList.remove('hidden');
  initDashboard();
}

function lockAdmin() {
  sessionStorage.removeItem('STRCT_ADMIN_AUTH');
  const overlay = document.getElementById('authOverlay');
  const app = document.getElementById('adminApp');
  if (overlay) overlay.classList.remove('hidden');
  if (app) app.classList.add('hidden');
  const pinInput = document.getElementById('adminPinInput');
  if (pinInput) pinInput.value = '';
}

// --- CLOCK ---
function updateAdminClock() {
  const clockEl = document.getElementById('adminClock');
  if (clockEl) {
    const now = new Date();
    clockEl.textContent = now.toTimeString().split(' ')[0] + ' UTC';
  }
}

// --- TAB SWITCHING ---
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));

  if (tabName === 'inventory') {
    const b = document.getElementById('tabInventoryBtn');
    const p = document.getElementById('inventoryTab');
    if (b) b.classList.add('active');
    if (p) p.classList.add('active');
  } else if (tabName === 'orders') {
    const b = document.getElementById('tabOrdersBtn');
    const p = document.getElementById('ordersTab');
    if (b) b.classList.add('active');
    if (p) p.classList.add('active');
  } else if (tabName === 'sql') {
    const b = document.getElementById('tabSqlBtn');
    const p = document.getElementById('sqlTab');
    if (b) b.classList.add('active');
    if (p) p.classList.add('active');
  }
}

// --- DATA FETCH & METRICS REFRESH ---
async function refreshDashboard() {
  try {
    currentProducts = await window.storeService.getProducts();
    currentOrders = await window.storeService.getOrders();
    const metrics = await window.storeService.getMetrics();

    // Render KPI Metrics
    const revEl = document.getElementById('kpiRevenue');
    if (revEl) revEl.textContent = `$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    const unitsEl = document.getElementById('kpiUnits');
    if (unitsEl) unitsEl.textContent = metrics.totalUnitsSold;
    
    const ordCountEl = document.getElementById('kpiOrdersCount');
    if (ordCountEl) ordCountEl.textContent = `${metrics.totalOrders} ORDERS PROCESSED`;
    
    const aovEl = document.getElementById('kpiAov');
    if (aovEl) aovEl.textContent = `$${metrics.aov}`;
    
    const invEl = document.getElementById('kpiInventory');
    if (invEl) invEl.textContent = metrics.totalInventoryUnits;
    
    const alertsEl = document.getElementById('kpiAlerts');
    if (alertsEl) alertsEl.textContent = `${metrics.lowStockCount} LOW STOCK / ${metrics.outOfStockCount} SOLD OUT`;

    // Update Tab Badges
    const invTab = document.getElementById('invCountTab');
    if (invTab) invTab.textContent = currentProducts.length;
    
    const ordTab = document.getElementById('ordersCountTab');
    if (ordTab) ordTab.textContent = currentOrders.length;

    // Connection Indicator
    const isCloud = window.storeService.isCloudConnected();
    const dbStatusText = document.getElementById('dbStatusText');
    const dbBadge = document.getElementById('dbStatusBadge');
    if (dbStatusText) {
      if (isCloud) {
        dbStatusText.textContent = "SUPABASE CLOUD LIVE";
        if (dbBadge && dbBadge.querySelector('.status-indicator')) {
          dbBadge.querySelector('.status-indicator').classList.add('live');
        }
      } else {
        dbStatusText.textContent = "LOCAL STORAGE PERSISTED";
      }
    }

    renderInventoryTable();
    renderOrdersTable();
  } catch (err) {
    console.error('[STRCT] refreshDashboard error:', err);
  }
}

// Helper to render product visual thumbnail
function getProductThumbnail(p) {
  if (p.primaryImage || (p.images && p.images[0])) {
    const src = p.primaryImage || p.images[0];
    return `<img src="${src}" alt="${p.name}" style="width:40px; height:40px; object-fit:cover; border:1px solid #333;" />`;
  }
  return `<div style="width:40px; height:40px; background:#181818; border:1px solid #333; display:flex; align-items:center; justify-content:center; font-family:var(--font-mono); font-size:9px; color:#666;">STR</div>`;
}

// --- RENDER INVENTORY TABLE ---
function renderInventoryTable() {
  const tbody = document.getElementById('inventoryTableBody');
  if (!tbody) return;

  const searchInput = document.getElementById('invSearchInput');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

  let filtered = currentProducts.filter(p => {
    const matchSearch = (p.name && p.name.toLowerCase().includes(query)) ||
                        (p.code && p.code.toLowerCase().includes(query)) ||
                        (p.gender && p.gender.toLowerCase().includes(query)) ||
                        (p.category && p.category.toLowerCase().includes(query));
    if (!matchSearch) return false;

    if (activeGenderFilter === 'MALE') return p.gender === 'MALE';
    if (activeGenderFilter === 'FEMALE') return p.gender === 'FEMALE';
    if (activeGenderFilter === 'LOW_STOCK') return (p.stock || 0) <= 10;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 32px; color: #666; font-family:var(--font-mono); font-size:12px;">NO MATCHING PRODUCTS FOUND</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    const stock = p.stock || 0;
    let badgeHtml = '';
    const status = p.status || (p.inStock ? 'Active' : 'Draft');

    if (status === 'Draft') {
      badgeHtml = `<span class="badge-draft">DRAFT</span>`;
    } else if (status === 'Archived') {
      badgeHtml = `<span class="badge-soldout">ARCHIVED</span>`;
    } else if (stock <= 0) {
      badgeHtml = `<span class="badge-soldout">SOLD OUT</span>`;
    } else if (stock <= 10) {
      badgeHtml = `<span class="badge-lowstock">LOW (${stock})</span>`;
    } else {
      badgeHtml = `<span class="badge-instock">ACTIVE (${stock})</span>`;
    }

    const priceDisplay = p.salePrice ? `<span style="text-decoration:line-through; color:#777; font-size:11px;">$${p.price}</span> $${p.salePrice}` : `$${p.price}`;

    return `
      <tr>
        <td style="width: 50px;">${getProductThumbnail(p)}</td>
        <td><span class="product-code-badge">${p.code}</span></td>
        <td>
          <div style="font-weight: 700; color: #fff;">${p.name}</div>
          <div style="font-size: 11px; color: #777;">${p.category || 'APPAREL'} &bull; ${p.colorway || (p.colors && p.colors.join(', ')) || 'MONO'}</div>
        </td>
        <td><span class="gender-tag">${p.gender}</span></td>
        <td style="font-family: var(--font-mono); font-weight: 700;">${priceDisplay}</td>
        <td>
          <div class="stock-counter">
            <button class="stock-step-btn" onclick="adjustProductStock('${p.id}', -1)" title="Decrement Stock">&minus;</button>
            <span class="stock-val">${stock}</span>
            <button class="stock-step-btn" onclick="adjustProductStock('${p.id}', 1)" title="Increment Stock">&plus;</button>
          </div>
        </td>
        <td>${badgeHtml}</td>
        <td style="white-space:nowrap;">
          <button class="admin-btn-sm" onclick="openEditProductModal('${p.id}')">EDIT</button>
          <button class="admin-btn-sm" onclick="toggleStockStatus('${p.id}')">${p.inStock && stock > 0 ? 'ZERO' : 'RESTOCK 25'}</button>
          <button class="admin-btn-danger" onclick="deleteProductConfirm('${p.id}', '${p.name.replace(/'/g, "\\'")}')">DEL</button>
        </td>
      </tr>
    `;
  }).join('');
}

// --- RENDER ORDERS TABLE ---
function renderOrdersTable() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  const searchInput = document.getElementById('orderSearchInput');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

  let filtered = currentOrders.filter(o => {
    const matchId = o.id && o.id.toLowerCase().includes(query);
    const matchName = o.customer && o.customer.name && o.customer.name.toLowerCase().includes(query);
    const matchEmail = o.customer && o.customer.email && o.customer.email.toLowerCase().includes(query);
    return matchId || matchName || matchEmail;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 32px; color: #666; font-family:var(--font-mono); font-size:12px;">NO ORDERS RECORDED YET</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(o => {
    const dateVal = o.createdAt ? new Date(o.createdAt) : new Date();
    const formattedDate = dateVal.toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const itemsSummary = (o.items || []).map(i => `${i.qty || 1}x ${i.name} [${i.size || 'STD'}${i.color ? ` / ${i.color}` : ''}]`).join('<br>');

    let statusBadge = `<span class="badge-instock">${o.status}</span>`;
    if (o.status === 'PROCESSING') statusBadge = `<span class="badge-lowstock">PROCESSING</span>`;
    if (o.status === 'CANCELLED') statusBadge = `<span class="badge-soldout">CANCELLED</span>`;

    return `
      <tr>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #fff;">${o.id}</td>
        <td style="font-family: var(--font-mono); font-size: 11px; color: #888;">${formattedDate}</td>
        <td>
          <div style="font-weight: 600; color: #fff;">${o.customer ? o.customer.name : 'GUEST'}</div>
          <div style="font-size: 11px; color: #777;">${o.customer ? (o.customer.email || o.customer.address || '') : ''}</div>
        </td>
        <td style="font-size: 12px; color: #bbb; line-height: 1.4;">${itemsSummary}</td>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #00e676;">$${Number(o.total || 0).toFixed(2)}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="admin-btn-sm" onclick="toggleOrderStatus('${o.id}')">${o.status === 'FULFILLED' ? 'MARK PENDING' : 'FULFILL'}</button>
        </td>
      </tr>
    `;
  }).join('');
}

// --- PRODUCT QUICK ACTIONS ---
async function adjustProductStock(id, delta) {
  await window.storeService.updateStock(id, delta);
  await refreshDashboard();
}

async function toggleStockStatus(id) {
  const p = await window.storeService.getProductById(id);
  if (!p) return;
  if ((p.stock || 0) > 0) {
    await window.storeService.updateProduct(id, { stock: 0, inStock: false });
  } else {
    await window.storeService.updateProduct(id, { stock: 25, inStock: true });
  }
  await refreshDashboard();
}

async function deleteProductConfirm(id, name) {
  if (confirm(`Are you sure you want to permanently delete "${name}" (${id})?`)) {
    await window.storeService.deleteProduct(id);
    await refreshDashboard();
  }
}

async function toggleOrderStatus(orderId) {
  const orders = await window.storeService.getOrders();
  const ord = orders.find(o => o.id === orderId);
  if (!ord) return;
  const newStatus = ord.status === 'FULFILLED' ? 'PROCESSING' : 'FULFILLED';
  await window.storeService.updateOrderStatus(orderId, newStatus);
  await refreshDashboard();
}

function filterInventory() {
  renderInventoryTable();
}

function filterGender(gender) {
  activeGenderFilter = gender;
  document.querySelectorAll('.pill-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-filter') === gender);
  });
  renderInventoryTable();
}

function filterOrders() {
  renderOrdersTable();
}

// --- CREATE / EDIT PRODUCT MODAL ---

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
  document.getElementById('prodFormDisplayOrder').value = (currentProducts.length + 1).toString();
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
  const p = await window.storeService.getProductById(id);
  if (!p) return;

  activeEditingProductId = id;
  uploadedImagesList = Array.isArray(p.images) ? [...p.images] : [];
  if (p.primaryImage && !uploadedImagesList.includes(p.primaryImage)) {
    uploadedImagesList.unshift(p.primaryImage);
  }

  currentVariantMatrix = Array.isArray(p.variantMatrix) ? JSON.parse(JSON.stringify(p.variantMatrix)) : [];

  document.getElementById('productModalTitle').textContent = `EDIT PRODUCT // ${p.code}`;
  document.getElementById('prodFormId').value = p.id;
  document.getElementById('prodFormName').value = p.name || '';
  document.getElementById('prodFormCode').value = p.code || '';
  document.getElementById('prodFormGender').value = p.gender || 'MALE';
  document.getElementById('prodFormCategory').value = p.category || 'APPAREL';
  document.getElementById('prodFormStatus').value = p.status || (p.inStock ? 'Active' : 'Draft');
  document.getElementById('prodFormPrice').value = p.price || 20;
  document.getElementById('prodFormSalePrice').value = p.salePrice || '';
  document.getElementById('prodFormDisplayOrder').value = p.displayOrder !== undefined ? p.displayOrder : 0;
  document.getElementById('prodFormDescription').value = p.description || '';
  document.getElementById('prodFormSpecs').value = Array.isArray(p.details) ? p.details.join('\n') : '';
  document.getElementById('prodFormColors').value = Array.isArray(p.colors) ? p.colors.join(', ') : (p.colorway || '');
  document.getElementById('prodFormSizes').value = Array.isArray(p.sizes) ? p.sizes.join(', ') : '';
  document.getElementById('prodSizingChartUrl').value = p.sizingChartImage || '';
  document.getElementById('prodFormSizingInfo').value = p.sizingInfo || '';

  renderImagesPreview();
  previewSizingChart();
  renderVariantMatrixUI();

  document.getElementById('productFormModal').classList.add('open');
}

function closeProductModal() {
  document.getElementById('productFormModal').classList.remove('open');
  activeEditingProductId = null;
}

// Image handling
function handleImageFileUpload(e) {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  Array.from(files).forEach(file => {
    if (!file.type.startsWith('image/')) {
      alert(`File "${file.name}" is not an image.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      uploadedImagesList.push(event.target.result);
      renderImagesPreview();
    };
    reader.readAsDataURL(file);
  });
  e.target.value = '';
}

function addUrlImage() {
  const input = document.getElementById('prodImageUrlInput');
  const url = (input.value || '').trim();
  if (!url) return;
  uploadedImagesList.push(url);
  input.value = '';
  renderImagesPreview();
}

function removeUploadedImage(index) {
  uploadedImagesList.splice(index, 1);
  renderImagesPreview();
}

function setAsPrimaryImage(index) {
  const item = uploadedImagesList.splice(index, 1)[0];
  uploadedImagesList.unshift(item);
  renderImagesPreview();
}

function renderImagesPreview() {
  const container = document.getElementById('productImagesPreview');
  if (!container) return;

  if (uploadedImagesList.length === 0) {
    container.innerHTML = `<span style="font-size:11px; color:#666; font-family:var(--font-mono);">No images uploaded yet. SVG fallback will be used if left empty.</span>`;
    return;
  }

  container.innerHTML = uploadedImagesList.map((src, idx) => `
    <div class="img-preview-thumb ${idx === 0 ? 'is-primary' : ''}">
      <img src="${src}" alt="Preview" onclick="setAsPrimaryImage(${idx})" title="Click to make primary image" />
      <button type="button" class="remove-img-btn" onclick="removeUploadedImage(${idx})" title="Remove">&times;</button>
      ${idx === 0 ? '<span class="primary-badge">PRIMARY</span>' : ''}
    </div>
  `).join('');
}

function handleSizingChartUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    document.getElementById('prodSizingChartUrl').value = ev.target.result;
    previewSizingChart();
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function previewSizingChart() {
  const container = document.getElementById('sizingChartPreview');
  const url = (document.getElementById('prodSizingChartUrl').value || '').trim();
  if (!container) return;
  if (!url) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = `<img src="${url}" style="max-width:120px; max-height:80px; object-fit:contain; border:1px solid #444;" alt="Sizing Chart Preview" />`;
}

// Dynamic Variant Matrix Generation
function regenerateVariantMatrix() {
  const colors = (document.getElementById('prodFormColors').value || '')
    .split(',')
    .map(c => c.trim())
    .filter(Boolean);

  const sizes = (document.getElementById('prodFormSizes').value || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const newMatrix = [];
  colors.forEach(col => {
    sizes.forEach(sz => {
      // Preserve existing stock if user previously set it
      const existing = currentVariantMatrix.find(vm => vm.color === col && vm.size === sz);
      newMatrix.push({
        color: col,
        size: sz,
        stock: existing ? existing.stock : 20,
        available: existing ? existing.available : true
      });
    });
  });

  currentVariantMatrix = newMatrix;
  renderVariantMatrixUI();
}

function renderVariantMatrixUI() {
  const container = document.getElementById('variantMatrixContainer');
  if (!container) return;

  if (currentVariantMatrix.length === 0) {
    container.innerHTML = `<span style="font-size:11px; color:#666; font-family:var(--font-mono);">Enter at least 1 colour and 1 size above to build stock matrix.</span>`;
    return;
  }

  container.innerHTML = `
    <table class="variant-matrix-table">
      <thead>
        <tr>
          <th>COLOUR</th>
          <th>SIZE</th>
          <th>STOCK QTY</th>
          <th>STATUS</th>
        </tr>
      </thead>
      <tbody>
        ${currentVariantMatrix.map((v, i) => `
          <tr>
            <td style="color:#fff; font-weight:600;">${v.color}</td>
            <td style="font-family:var(--font-mono);">${v.size}</td>
            <td>
              <input type="number" class="variant-stock-input" value="${v.stock}" min="0" onchange="updateVariantStock(${i}, this.value)" />
            </td>
            <td>
              <label style="display:flex; align-items:center; gap:4px; font-size:11px; cursor:pointer;">
                <input type="checkbox" ${v.available && v.stock > 0 ? 'checked' : ''} onchange="toggleVariantAvailable(${i}, this.checked)" />
                <span>${v.available && v.stock > 0 ? 'AVAILABLE' : 'OUT'}</span>
              </label>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function updateVariantStock(index, val) {
  const parsed = Math.max(0, parseInt(val) || 0);
  if (currentVariantMatrix[index]) {
    currentVariantMatrix[index].stock = parsed;
    currentVariantMatrix[index].available = parsed > 0;
  }
}

function toggleVariantAvailable(index, checked) {
  if (currentVariantMatrix[index]) {
    currentVariantMatrix[index].available = checked;
  }
}

// Product Form Submit Handler
async function handleProductFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('prodFormId').value || `str-${Date.now()}`;
  const name = document.getElementById('prodFormName').value.trim();
  const code = document.getElementById('prodFormCode').value.trim();
  const gender = document.getElementById('prodFormGender').value;
  const category = document.getElementById('prodFormCategory').value.trim() || 'APPAREL';
  const status = document.getElementById('prodFormStatus').value;
  const price = parseFloat(document.getElementById('prodFormPrice').value) || 20;
  const salePriceVal = document.getElementById('prodFormSalePrice').value.trim();
  const salePrice = salePriceVal ? parseFloat(salePriceVal) : null;
  const displayOrder = parseInt(document.getElementById('prodFormDisplayOrder').value) || 0;
  const description = document.getElementById('prodFormDescription').value.trim();
  const specs = document.getElementById('prodFormSpecs').value
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  const colors = document.getElementById('prodFormColors').value
    .split(',')
    .map(c => c.trim())
    .filter(Boolean);

  const sizes = document.getElementById('prodFormSizes').value
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const sizingChartImage = document.getElementById('prodSizingChartUrl').value.trim();
  const sizingInfo = document.getElementById('prodFormSizingInfo').value.trim();

  // Total stock calculated from variant matrix
  const totalStock = currentVariantMatrix.length > 0
    ? currentVariantMatrix.reduce((sum, v) => sum + (parseInt(v.stock) || 0), 0)
    : 20;

  const productData = {
    id,
    name,
    code,
    gender,
    category,
    status,
    price,
    salePrice,
    displayOrder,
    currency: '$',
    season: 'STRCT 01',
    colorway: colors[0] || 'MONO',
    colors,
    sizes,
    defaultSize: sizes[0] || '',
    stock: totalStock,
    inStock: totalStock > 0 && status === 'Active',
    description,
    details: specs,
    images: uploadedImagesList,
    primaryImage: uploadedImagesList[0] || '',
    sizingChartImage,
    sizingInfo,
    variantMatrix: currentVariantMatrix,
    svgType: gender === 'FEMALE' ? 'crop-hoodie' : 'tee'
  };

  const saveBtn = document.getElementById('saveProductBtn');
  if (saveBtn) {
    saveBtn.textContent = 'SAVING...';
    saveBtn.disabled = true;
  }

  try {
    if (activeEditingProductId) {
      await window.storeService.updateProduct(activeEditingProductId, productData);
    } else {
      await window.storeService.createProduct(productData);
    }

    closeProductModal();
    await refreshDashboard();
  } catch (err) {
    alert("Error saving product: " + err.message);
  } finally {
    if (saveBtn) {
      saveBtn.textContent = 'SAVE PRODUCT';
      saveBtn.disabled = false;
    }
  }
}

// --- SIMULATE TEST SALE ---
async function generateSimulatedOrder() {
  const sampleCustomers = [
    { name: "Julian Thorne", email: "j.thorne@archive.co", country: "United Kingdom", address: "14 Wardour St, Soho, London" },
    { name: "Avery Sterling", email: "avery@design-lab.io", country: "Canada", address: "401 Richmond St, Toronto, ON" },
    { name: "Mateo Silva", email: "mateo@silva-atelier.es", country: "Spain", address: "Carrer de Mallorca 240, Barcelona" },
    { name: "Chloe Dupont", email: "dupont.chloe@paris-studio.fr", country: "France", address: "18 Rue Vieille du Temple, Paris" }
  ];

  const available = currentProducts.filter(p => (p.stock || 0) > 0 && p.status !== 'Draft');
  if (available.length === 0) {
    alert("Cannot simulate sale: All products are out of stock or in Draft!");
    return;
  }

  const prod1 = available[Math.floor(Math.random() * available.length)];
  const cust = sampleCustomers[Math.floor(Math.random() * sampleCustomers.length)];
  const qty = Math.floor(Math.random() * 2) + 1;
  const sizeChosen = (prod1.sizes && prod1.sizes[0]) || prod1.defaultSize || 'STD';
  const colorChosen = (prod1.colors && prod1.colors[0]) || prod1.colorway || 'MONO';

  await window.storeService.createOrder({
    customer: cust,
    items: [
      { id: prod1.id, code: prod1.code, name: prod1.name, size: sizeChosen, color: colorChosen, price: prod1.price, qty }
    ],
    total: prod1.price * qty
  });

  await refreshDashboard();
}

// --- RESET TO DEFAULTS ---
async function resetInventoryDefaults() {
  if (confirm("Reset catalog and orders to default factory state?")) {
    window.storeService.resetToDefault();
    await refreshDashboard();
  }
}

// --- SUPABASE CONFIG MODAL ---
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
  const url = document.getElementById('modalSupabaseUrl').value.trim();
  const key = document.getElementById('modalSupabaseKey').value.trim();
  if (!url || !key) {
    alert("Please provide both Supabase URL and public anon key.");
    return;
  }
  window.storeService.saveSupabaseConfig(url, key, true);
  closeDbConfigModal();
  alert("Supabase credentials saved and reconnected.");
  refreshDashboard();
}

function copySchemaSql() {
  const sql = document.getElementById('schemaSqlCode').textContent;
  navigator.clipboard.writeText(sql).then(() => {
    alert("SQL Schema copied to clipboard! Paste it into your Supabase SQL Editor.");
  });
}

function saveCloudDbConfig() {
  const url = document.getElementById('cfgSupabaseUrl').value.trim();
  const key = document.getElementById('cfgSupabaseKey').value.trim();

  if (!url || !key) {
    alert("Please provide both Supabase Project URL and public anon key.");
    return;
  }

  window.storeService.saveSupabaseConfig(url, key, true);
  alert("Supabase credentials saved. Reconnecting...");
  refreshDashboard();
}

// --- INIT ---
function initDashboard() {
  setInterval(updateAdminClock, 1000);
  updateAdminClock();

  const cfg = window.storeService.getSupabaseConfig();
  const u = document.getElementById('cfgSupabaseUrl');
  const k = document.getElementById('cfgSupabaseKey');
  if (u && cfg.url) u.value = cfg.url;
  if (k && cfg.anonKey) k.value = cfg.anonKey;

  refreshDashboard();

  window.addEventListener('strct:inventory-updated', refreshDashboard);
  window.addEventListener('strct:order-created', refreshDashboard);
}

// Expose globals for inline HTML event handlers
window.handleAuthSubmit = handleAuthSubmit;
window.unlockDashboard = unlockDashboard;
window.lockAdmin = lockAdmin;
window.switchTab = switchTab;
window.refreshDashboard = refreshDashboard;
window.filterInventory = filterInventory;
window.filterGender = filterGender;
window.filterOrders = filterOrders;
window.openCreateProductModal = openCreateProductModal;
window.openEditProductModal = openEditProductModal;
window.closeProductModal = closeProductModal;
window.handleImageFileUpload = handleImageFileUpload;
window.addUrlImage = addUrlImage;
window.removeUploadedImage = removeUploadedImage;
window.setAsPrimaryImage = setAsPrimaryImage;
window.handleSizingChartUpload = handleSizingChartUpload;
window.previewSizingChart = previewSizingChart;
window.regenerateVariantMatrix = regenerateVariantMatrix;
window.updateVariantStock = updateVariantStock;
window.toggleVariantAvailable = toggleVariantAvailable;
window.handleProductFormSubmit = handleProductFormSubmit;
window.adjustProductStock = adjustProductStock;
window.toggleStockStatus = toggleStockStatus;
window.deleteProductConfirm = deleteProductConfirm;
window.toggleOrderStatus = toggleOrderStatus;
window.generateSimulatedOrder = generateSimulatedOrder;
window.resetInventoryDefaults = resetInventoryDefaults;
window.openDbConfigModal = openDbConfigModal;
window.closeDbConfigModal = closeDbConfigModal;
window.saveModalDbConfig = saveModalDbConfig;
window.copySchemaSql = copySchemaSql;
window.saveCloudDbConfig = saveCloudDbConfig;

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('STRCT_ADMIN_AUTH') === 'true') {
    unlockDashboard();
  }
});

// =========================================================================
// STRCT // ADMIN DASHBOARD INTERACTION CONTROLLER
// Real-time metrics, dynamic stock adjustment, simulated orders, and DB sync
// =========================================================================

const ADMIN_PIN = "1234";
let currentProducts = [];
let currentOrders = [];
let activeGenderFilter = 'ALL';

// --- AUTHENTICATION GATE ---
function handleAuthSubmit(e) {
  e.preventDefault();
  const pinInput = document.getElementById('adminPinInput');
  const errorEl = document.getElementById('authError');

  if (pinInput.value === ADMIN_PIN) {
    sessionStorage.setItem('STRCT_ADMIN_AUTH', 'true');
    unlockDashboard();
  } else {
    errorEl.style.display = 'block';
    pinInput.value = '';
    pinInput.focus();
  }
}

function unlockDashboard() {
  document.getElementById('authOverlay').classList.add('hidden');
  document.getElementById('adminApp').classList.remove('hidden');
  initDashboard();
}

function lockAdmin() {
  sessionStorage.removeItem('STRCT_ADMIN_AUTH');
  document.getElementById('authOverlay').classList.remove('hidden');
  document.getElementById('adminApp').classList.add('hidden');
  document.getElementById('adminPinInput').value = '';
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
    document.getElementById('tabInventoryBtn').classList.add('active');
    document.getElementById('inventoryTab').classList.add('active');
  } else if (tabName === 'orders') {
    document.getElementById('tabOrdersBtn').classList.add('active');
    document.getElementById('ordersTab').classList.add('active');
  } else if (tabName === 'sql') {
    document.getElementById('tabSqlBtn').classList.add('active');
    document.getElementById('sqlTab').classList.add('active');
  }
}

// --- DATA FETCH & METRICS REFRESH ---
async function refreshDashboard() {
  currentProducts = await window.storeService.getProducts();
  currentOrders = await window.storeService.getOrders();
  const metrics = await window.storeService.getMetrics();

  // Render KPI Metrics
  document.getElementById('kpiRevenue').textContent = `$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById('kpiUnits').textContent = metrics.totalUnitsSold;
  document.getElementById('kpiOrdersCount').textContent = `${metrics.totalOrders} ORDERS PROCESSED`;
  document.getElementById('kpiAov').textContent = `$${metrics.aov}`;
  document.getElementById('kpiInventory').textContent = metrics.totalInventoryUnits;
  document.getElementById('kpiAlerts').textContent = `${metrics.lowStockCount} LOW STOCK / ${metrics.outOfStockCount} SOLD OUT`;

  // Update Tab Badges
  document.getElementById('invCountTab').textContent = currentProducts.length;
  document.getElementById('ordersCountTab').textContent = currentOrders.length;

  // Connection Indicator
  const isCloud = window.storeService.isCloudConnected();
  const dbStatusText = document.getElementById('dbStatusText');
  const dbBadge = document.getElementById('dbStatusBadge');
  if (isCloud) {
    dbStatusText.textContent = "SUPABASE CLOUD LIVE";
    dbBadge.querySelector('.status-indicator').classList.add('live');
  } else {
    dbStatusText.textContent = "LOCAL STORAGE PERSISTED";
  }

  renderInventoryTable();
  renderOrdersTable();
}

// --- RENDER INVENTORY TABLE ---
function renderInventoryTable() {
  const tbody = document.getElementById('inventoryTableBody');
  const query = (document.getElementById('invSearchInput').value || '').toLowerCase();

  let filtered = currentProducts.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(query) || p.code.toLowerCase().includes(query) || p.gender.toLowerCase().includes(query);
    if (!matchSearch) return false;

    if (activeGenderFilter === 'MALE') return p.gender === 'MALE';
    if (activeGenderFilter === 'FEMALE') return p.gender === 'FEMALE';
    if (activeGenderFilter === 'LOW_STOCK') return (p.stock || 0) <= 10;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 32px; color: #666;">NO MATCHING PRODUCTS FOUND</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    const stock = p.stock || 0;
    let badgeHtml = '';
    if (stock <= 0) {
      badgeHtml = `<span class="badge-soldout">SOLD OUT</span>`;
    } else if (stock <= 10) {
      badgeHtml = `<span class="badge-lowstock">LOW (${stock})</span>`;
    } else {
      badgeHtml = `<span class="badge-instock">IN STOCK</span>`;
    }

    return `
      <tr>
        <td><span class="product-code-badge">${p.code}</span></td>
        <td>
          <div style="font-weight: 700; color: #fff;">${p.name}</div>
          <div style="font-size: 11px; color: #777;">${p.colorway} &bull; ${p.season}</div>
        </td>
        <td><span class="gender-tag">${p.gender}</span></td>
        <td style="font-family: var(--font-mono); font-weight: 700;">$${p.price}</td>
        <td>
          <div class="stock-counter">
            <button class="stock-step-btn" onclick="adjustProductStock('${p.id}', -1)" title="Decrement Stock">&minus;</button>
            <span class="stock-val">${stock}</span>
            <button class="stock-step-btn" onclick="adjustProductStock('${p.id}', 1)" title="Increment Stock">&plus;</button>
          </div>
        </td>
        <td>${badgeHtml}</td>
        <td>
          <button class="admin-btn-sm" onclick="openEditModal('${p.id}')">EDIT</button>
          <button class="admin-btn-sm" onclick="toggleStockStatus('${p.id}')">${p.inStock && stock > 0 ? 'ZERO OUT' : 'RESTOCK 25'}</button>
        </td>
      </tr>
    `;
  }).join('');
}

// --- RENDER ORDERS TABLE ---
function renderOrdersTable() {
  const tbody = document.getElementById('ordersTableBody');
  const query = (document.getElementById('orderSearchInput').value || '').toLowerCase();

  let filtered = currentOrders.filter(o => {
    const matchId = o.id.toLowerCase().includes(query);
    const matchName = o.customer && o.customer.name.toLowerCase().includes(query);
    const matchEmail = o.customer && o.customer.email.toLowerCase().includes(query);
    return matchId || matchName || matchEmail;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 32px; color: #666;">NO ORDERS RECORDED YET</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(o => {
    const formattedDate = new Date(o.createdAt).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const itemsSummary = (o.items || []).map(i => `${i.qty}x ${i.name} [${i.size}]`).join('<br>');

    let statusBadge = `<span class="badge-instock">${o.status}</span>`;
    if (o.status === 'PROCESSING') statusBadge = `<span class="badge-lowstock">PROCESSING</span>`;
    if (o.status === 'CANCELLED') statusBadge = `<span class="badge-soldout">CANCELLED</span>`;

    return `
      <tr>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #fff;">${o.id}</td>
        <td style="font-family: var(--font-mono); font-size: 11px; color: #888;">${formattedDate}</td>
        <td>
          <div style="font-weight: 600; color: #fff;">${o.customer ? o.customer.name : 'GUEST'}</div>
          <div style="font-size: 11px; color: #777;">${o.customer ? o.customer.email : ''}</div>
        </td>
        <td style="font-size: 12px; color: #bbb; line-height: 1.4;">${itemsSummary}</td>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #00e676;">$${Number(o.total).toFixed(2)}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="admin-btn-sm" onclick="toggleOrderStatus('${o.id}')">${o.status === 'FULFILLED' ? 'MARK PENDING' : 'FULFILL'}</button>
        </td>
      </tr>
    `;
  }).join('');
}

// --- PRODUCT ACTIONS ---
async function adjustProductStock(id, delta) {
  await window.storeService.updateStock(id, delta);
  await refreshDashboard();
}

async function toggleStockStatus(id) {
  const p = await window.storeService.getProductById(id);
  if (!p) return;
  if (p.stock > 0) {
    await window.storeService.updateProduct(id, { stock: 0 });
  } else {
    await window.storeService.updateProduct(id, { stock: 25 });
  }
  await refreshDashboard();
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

// --- MODAL EDIT ---
let activeEditId = null;
function openEditModal(id) {
  const p = currentProducts.find(item => item.id === id);
  if (!p) return;
  activeEditId = id;
  document.getElementById('editProdId').value = p.id;
  document.getElementById('editProdName').value = p.name;
  document.getElementById('editProdPrice').value = p.price;
  document.getElementById('editProdStock').value = p.stock || 0;
  document.getElementById('editProdInStock').value = p.inStock ? 'true' : 'false';
  document.getElementById('editModalTitle').textContent = `EDIT // ${p.code}`;
  document.getElementById('editProductModal').classList.add('open');
}

function closeEditModal() {
  document.getElementById('editProductModal').classList.remove('open');
  activeEditId = null;
}

async function saveProductEdit() {
  if (!activeEditId) return;
  const newName = document.getElementById('editProdName').value;
  const newPrice = parseFloat(document.getElementById('editProdPrice').value) || 20;
  const newStock = parseInt(document.getElementById('editProdStock').value) || 0;
  const newInStock = document.getElementById('editProdInStock').value === 'true';

  await window.storeService.updateProduct(activeEditId, {
    name: newName,
    price: newPrice,
    stock: newStock,
    inStock: newInStock && newStock > 0
  });

  closeEditModal();
  await refreshDashboard();
}

// --- SIMULATE TEST SALE ---
async function generateSimulatedOrder() {
  const sampleCustomers = [
    { name: "Julian Thorne", email: "j.thorne@archive.co", country: "United Kingdom", address: "14 Wardour St, Soho, London" },
    { name: "Avery Sterling", email: "avery@design-lab.io", country: "Canada", address: "401 Richmond St, Toronto, ON" },
    { name: "Mateo Silva", email: "mateo@silva-atelier.es", country: "Spain", address: "Carrer de Mallorca 240, Barcelona" },
    { name: "Chloe Dupont", email: "dupont.chloe@paris-studio.fr", country: "France", address: "18 Rue Vieille du Temple, Paris" }
  ];

  // Pick random in-stock product
  const available = currentProducts.filter(p => (p.stock || 0) > 0);
  if (available.length === 0) {
    alert("Cannot simulate sale: All products are out of stock!");
    return;
  }

  const prod1 = available[Math.floor(Math.random() * available.length)];
  const cust = sampleCustomers[Math.floor(Math.random() * sampleCustomers.length)];
  const qty = Math.floor(Math.random() * 2) + 1;

  await window.storeService.createOrder({
    customer: cust,
    items: [
      { id: prod1.id, code: prod1.code, name: prod1.name, size: prod1.defaultSize, price: prod1.price, qty: qty }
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

// --- SUPABASE CONFIG ---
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

  // Load existing config if any
  const cfg = window.storeService.getSupabaseConfig();
  if (cfg.url) document.getElementById('cfgSupabaseUrl').value = cfg.url;
  if (cfg.anonKey) document.getElementById('cfgSupabaseKey').value = cfg.anonKey;

  refreshDashboard();

  // Listen to cross-window or local updates
  window.addEventListener('strct:inventory-updated', refreshDashboard);
  window.addEventListener('strct:order-created', refreshDashboard);
}

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('STRCT_ADMIN_AUTH') === 'true') {
    unlockDashboard();
  }
});

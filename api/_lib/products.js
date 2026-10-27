// Shared product shape: database row <-> API object.
// Both the Neon repo and the in-memory repo use these, so the wire format the
// browser sees is identical whichever backend is running.

export function asArray(value) {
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

export function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function slugId(value) {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '');
}

export function rowToProduct(row) {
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

export function normaliseProduct(input, existing) {
  const p = Object.assign({}, existing || {}, input || {});

  p.id = slugId(p.id) || `str-${Date.now()}`;
  p.price = Math.max(0, toNumber(p.price, 0));
  p.salePrice = (p.salePrice === null || p.salePrice === '' || p.salePrice === undefined)
    ? null
    : Math.max(0, toNumber(p.salePrice, 0));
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
  p.sizingChartImage = p.sizingChartImage || '';
  p.sizingInfo = p.sizingInfo || '';
  p.displayOrder = toNumber(p.displayOrder, 0);
  p.svgType = p.svgType || 'tee';
  p.description = p.description || '';
  p.code = p.code || '';
  p.name = p.name || '';

  // Derived, never trusted from the caller.
  p.inStock = p.status === 'Active' && p.stock > 0;

  return p;
}

export function sortProducts(list) {
  return [...list].sort(
    (a, b) => (a.displayOrder - b.displayOrder) || String(a.id).localeCompare(String(b.id))
  );
}

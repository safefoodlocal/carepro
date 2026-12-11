(() => {
  const page = document.body.dataset.page || 'landing';
  const catalogGrid = document.querySelector('#hc-product-grid');
  const featuredGrid = document.querySelector('#hc-featured-grid');
  const categoryGrid = document.querySelector('#hc-category-grid');
  const chips = document.querySelector('#hc-filter-chips');
  const countLabel = document.querySelector('#hc-results-count');
  const searchInput = document.querySelector('#hc-search');
  const sortSelect = document.querySelector('#hc-sort');
  const emptyState = document.querySelector('#hc-empty');
  const policyDialog = document.querySelector('#hc-policy-dialog');
  const policyContent = document.querySelector('#hc-policy-content');
  const menuToggle = document.querySelector('.hc-menu-toggle');
  const nav = document.querySelector('#hc-navigation');
  const catalogHref = page === 'catalog' ? 'catalog.html' : 'home-care/catalog.html';
  const productHref = page === 'catalog' ? 'product.html' : 'home-care/product.html';
  let catalogData = window.CAREPRO_HOME_CATALOG;
  let policies = window.CAREPRO_HOME_POLICIES || [];
  let products = [];
  let categories = [];
  let activeCategory = new URLSearchParams(location.search).get('category') || 'all';

  document.querySelectorAll('.hc-year').forEach((item) => item.textContent = new Date().getFullYear());
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const assetUrl = (path) => !path || /^(https?:|data:|\/)/i.test(path) ? path : (page === 'catalog' ? `../${path}` : path);
  const formatPrice = (value) => Number.isFinite(Number(value)) ? `${Number(value).toLocaleString('en-US', { maximumFractionDigits:2 })} ج.م.` : 'السعر عند التواصل';
  const categoryFor = (product) => categories.find((category) => product.categoryIds?.includes(category.id));
  const defaultVariant = (product) => product.variants?.[0] || {};

  function renderCategories() {
    const counts = new Map(categories.map((category) => [category.id, products.filter((product) => product.categoryIds?.includes(category.id)).length]));
    if (categoryGrid) {
      categoryGrid.innerHTML = categories.map((category) => {
        const firstProduct = products.find((product) => product.categoryIds?.includes(category.id));
        const image = category.visual ? `images/home-care/category-${category.visual}.webp` : firstProduct?.images?.[0]?.src || '';
        return `<a class="hc-category-card" href="${catalogHref}?category=${encodeURIComponent(category.id)}"><img src="${escapeHtml(image)}" alt="" loading="lazy"><span class="hc-category-copy"><strong>${escapeHtml(category.name)}</strong><span class="hc-category-description">${escapeHtml(category.description)}</span><span class="hc-category-action">استعرض المنتجات (${counts.get(category.id) || 0})</span></span></a>`;
      }).join('');
    }
    if (chips) {
      chips.innerHTML = `<button class="hc-filter-chip" type="button" data-category="all" aria-pressed="false">كل المنتجات <span>${products.length}</span></button>` + categories.map((category) => `<button class="hc-filter-chip" type="button" data-category="${escapeHtml(category.id)}" aria-pressed="false">${escapeHtml(category.name)} <span>${counts.get(category.id) || 0}</span></button>`).join('');
    }
    const footerCategories = document.querySelector('#hc-footer-categories');
    if (footerCategories) footerCategories.innerHTML = categories.slice(0,6).map((category) => `<a href="${catalogHref}?category=${encodeURIComponent(category.id)}">${escapeHtml(category.name)}</a>`).join('');
  }

  function productCard(product) {
    const image = product.images?.[0];
    const category = categoryFor(product);
    const variant = defaultVariant(product);
    const available = product.variants?.some((item) => item.available) ?? true;
    return `<article class="hc-product-card"><a class="hc-product-image" href="${productHref}?handle=${encodeURIComponent(product.handle)}" aria-label="عرض ${escapeHtml(product.title)}">${image ? `<img src="${escapeHtml(assetUrl(image.src))}" alt="${escapeHtml(image.alt || product.title)}" loading="lazy" decoding="async">` : ''}<span class="hc-product-tag">${escapeHtml(category?.name || 'الرعاية المنزلية')}</span></a><div class="hc-product-info"><h3><a href="${productHref}?handle=${encodeURIComponent(product.handle)}">${escapeHtml(product.title)}</a></h3><p class="hc-product-price">${formatPrice(variant.price)}</p><a class="hc-product-open" href="${productHref}?handle=${encodeURIComponent(product.handle)}"><span>${available ? 'عرض التفاصيل' : 'غير متوفر حاليًا'}</span><b aria-hidden="true">←</b></a></div></article>`;
  }

  function renderCatalog() {
    if (!catalogGrid) return;
    const query = (searchInput?.value || '').trim().toLocaleLowerCase('ar');
    let visible = products.filter((product) => {
      const categoryMatch = activeCategory === 'all' || product.categoryIds?.includes(activeCategory);
      const names = (product.categoryIds || []).map((id) => categories.find((category) => category.id === id)?.name || '').join(' ');
      const searchable = `${product.title} ${product.vendor} ${product.productType} ${names} ${product.description}`.toLocaleLowerCase('ar');
      return categoryMatch && (!query || searchable.includes(query));
    });
    if (sortSelect?.value === 'price-asc') visible.sort((a,b) => Number(defaultVariant(a).price) - Number(defaultVariant(b).price));
    if (sortSelect?.value === 'price-desc') visible.sort((a,b) => Number(defaultVariant(b).price) - Number(defaultVariant(a).price));
    if (sortSelect?.value === 'name') visible.sort((a,b) => a.title.localeCompare(b.title,'ar'));
    catalogGrid.innerHTML = visible.map(productCard).join('');
    if (countLabel) countLabel.textContent = `عرض ${visible.length} من ${products.length} منتج`;
    if (emptyState) { emptyState.hidden = visible.length > 0; catalogGrid.hidden = visible.length === 0; }
    if (chips) chips.querySelectorAll('[data-category]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.category === activeCategory)));
  }

  function openPolicy(id) {
    if (!policyDialog || !policyContent) return;
    const policy = policies.find((item) => item.id === id);
    if (!policy) return;
    let items = [];
    const blocks = [];
    const flush = () => { if (items.length) blocks.push(`<ul>${items.join('')}</ul>`); items = []; };
    policy.blocks.forEach((block) => {
      if (block.type === 'item') items.push(`<li>${escapeHtml(block.text)}</li>`);
      else { flush(); blocks.push(block.type === 'heading' ? `<h3>${escapeHtml(block.text)}</h3>` : `<p>${escapeHtml(block.text)}</p>`); }
    });
    flush();
    policyContent.innerHTML = `<p class="hc-eyebrow">Care Pro</p><h2 id="hc-policy-title">${escapeHtml(policy.title)}</h2><div class="hc-policy-body">${blocks.join('')}</div>`;
    policyDialog.showModal();
  }

  function activateCategory(id) {
    activeCategory = categories.some((category) => category.id === id) ? id : 'all';
    renderCatalog();
    const params = new URLSearchParams(location.search);
    if (activeCategory === 'all') params.delete('category'); else params.set('category', activeCategory);
    history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  }

  async function loadCatalog() {
    try {
      if (!catalogData) {
        const response = await fetch(page === 'catalog' ? '../home-care-products.json' : 'home-care-products.json');
        if (!response.ok) throw new Error('Unable to load catalog');
        catalogData = await response.json();
      }
      if (!policies.length) {
        const response = await fetch(page === 'catalog' ? '../home-care-policies.json' : 'home-care-policies.json');
        if (response.ok) policies = await response.json();
      }
      products = catalogData.products || [];
      categories = catalogData.categories || [];
      renderCategories();
      const selected = categories.some((category) => category.id === activeCategory) ? activeCategory : 'all';
      activeCategory = selected;
      if (featuredGrid) {
        const picks = ['monitoring','respiratory','elderly','supports','mattresses','massage'].map((id) => products.find((item) => item.categoryIds?.includes(id))).filter(Boolean);
        featuredGrid.innerHTML = picks.map(productCard).join('');
      }
      renderCatalog();
    } catch (error) {
      if (countLabel) countLabel.textContent = 'تعذر تحميل المنتجات. أعيدي تحميل الصفحة للمحاولة مرة أخرى.';
      if (catalogGrid) catalogGrid.hidden = true;
      if (emptyState) { emptyState.hidden = false; emptyState.querySelector('h3').textContent = 'تعذر تحميل الكتالوج'; }
      console.error(error);
    }
  }

  menuToggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
    menuToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open'); menuToggle?.setAttribute('aria-expanded','false');
  }));
  searchInput?.addEventListener('input', renderCatalog);
  sortSelect?.addEventListener('change', renderCatalog);
  chips?.addEventListener('click', (event) => { const button = event.target.closest('[data-category]'); if (button) activateCategory(button.dataset.category); });
  document.querySelector('#hc-reset')?.addEventListener('click', () => { if (searchInput) searchInput.value=''; if (sortSelect) sortSelect.value='featured'; activateCategory('all'); });
  document.addEventListener('click', (event) => { const button = event.target.closest('[data-open-policy]'); if (button) openPolicy(button.dataset.openPolicy); });
  policyDialog?.querySelector('.hc-dialog-close')?.addEventListener('click', () => policyDialog.close());
  policyDialog?.addEventListener('click', (event) => { if (event.target === policyDialog) policyDialog.close(); });
  loadCatalog();
})();

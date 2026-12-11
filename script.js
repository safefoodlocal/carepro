const icons = ['✚', '◷', '⌁', '♡'];
const whatsappUrl = 'https://wa.me/201007600461';

if (!document.querySelector('link[href="/overrides.css"]')) {
  const overrides = document.createElement('link');
  overrides.rel = 'stylesheet';
  overrides.href = '/overrides.css';
  document.head.append(overrides);
}
if (!document.querySelector('link[href="/task17.css"]')) {
  const productStyles = document.createElement('link');
  productStyles.rel = 'stylesheet';
  productStyles.href = '/task17.css';
  document.head.append(productStyles);
}
if (!document.querySelector('link[href="/polish.css"]')) {
  const polishStyles = document.createElement('link');
  polishStyles.rel = 'stylesheet';
  polishStyles.href = '/polish.css';
  document.head.append(polishStyles);
}
if (!document.querySelector('link[href="/product-card-polish.css"]')) {
  const cardStyles = document.createElement('link');
  cardStyles.rel = 'stylesheet';
  cardStyles.href = '/product-card-polish.css';
  document.head.append(cardStyles);
}
if (!document.querySelector('link[href="/final-touches.css"]')) {
  const finalStyles = document.createElement('link');
  finalStyles.rel = 'stylesheet';
  finalStyles.href = '/final-touches.css';
  document.head.append(finalStyles);
}
if (!document.querySelector('link[href="/mobile-optimized.css"]')) {
  const mobileStyles = document.createElement('link');
  mobileStyles.rel = 'stylesheet';
  mobileStyles.href = '/mobile-optimized.css';
  document.head.append(mobileStyles);
}
if (!document.querySelector('link[href="/emergency-fix.css"]')) {
  const emergencyStyles = document.createElement('link');
  emergencyStyles.rel = 'stylesheet';
  emergencyStyles.href = '/emergency-fix.css';
  document.head.append(emergencyStyles);
}
if (!document.querySelector('link[href="/gateway.css"]')) {
  const gatewayStyles = document.createElement('link');
  gatewayStyles.rel = 'stylesheet';
  gatewayStyles.href = '/gateway.css';
  document.head.append(gatewayStyles);
}
if (!document.querySelector('link[href="/motion.css"]')) {
  const motionStyles = document.createElement('link');
  motionStyles.rel = 'stylesheet';
  motionStyles.href = '/motion.css';
  document.head.append(motionStyles);
}
if (!document.querySelector('link[href="/brand-polish.css"]')) {
  const brandStyles = document.createElement('link');
  brandStyles.rel = 'stylesheet';
  brandStyles.href = '/brand-polish.css';
  document.head.append(brandStyles);
}
if (!document.querySelector('link[rel~="icon"]')) {
  const favicon = document.createElement('link');
  favicon.rel = 'icon';
  favicon.type = 'image/webp';
  favicon.href = '/images/site/carepro-mark.webp';
  document.head.append(favicon);
}
document.documentElement.dir = 'rtl';
document.querySelectorAll('.year').forEach((year) => { year.textContent = new Date().getFullYear(); });

const resetToTop = () => {
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
};
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
resetToTop();
window.addEventListener('pageshow', resetToTop);
document.querySelectorAll('a.logo').forEach((logo) => logo.addEventListener('click', resetToTop));

const motionObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      motionObserver.unobserve(entry.target);
    }
  }), { threshold: 0.12 })
  : null;
const applyMotion = (scope = document) => {
  const selector = 'main > section, footer, .feature-card, .category-card, .offer-card, .assurance-card, .product-link, .direct-card, .faq-item, .reach-step, .hype-stat, .story-step, .difference-card, .role-card';
  scope.querySelectorAll(selector).forEach((element, index) => {
    if (element.classList.contains('motion-reveal')) return;
    element.classList.add('motion-reveal');
    element.style.setProperty('--motion-delay', `${Math.min(index % 8, 6) * 55}ms`);
    if (motionObserver) motionObserver.observe(element);
    else element.classList.add('is-visible');
  });
};
applyMotion();

document.addEventListener('click', (event) => {
  const wishlistButton = event.target.closest('[data-wishlist]');
  if (!wishlistButton) return;
  const isActive = wishlistButton.classList.toggle('active');
  wishlistButton.setAttribute('aria-pressed', String(isActive));
});

const additionalPhone = '+20 10 07600461';
document.querySelectorAll('.footer-details').forEach((details) => {
  if (details.querySelector('[href="tel:+201007600461"]')) return;
  const phoneLink = document.createElement('a');
  phoneLink.className = 'contact-row';
  phoneLink.href = 'tel:+201007600461';
  phoneLink.innerHTML = `<span aria-hidden="true">&#9742;</span><b dir="ltr">${additionalPhone}</b>`;
  details.append(phoneLink);
});
const contactCards = document.querySelector('.contact-cards');
if (contactCards && !contactCards.querySelector('[href="tel:+201007600461"]')) {
  const phoneCard = document.createElement('a');
  phoneCard.className = 'direct-card';
  phoneCard.href = 'tel:+201007600461';
  phoneCard.innerHTML = `<span class="direct-icon" aria-hidden="true">&#9742;</span><small></small><strong dir="ltr">${additionalPhone}</strong>`;
  phoneCard.querySelector('small').textContent = '\u0627\u062a\u0635\u0644 \u0628\u0646\u0627 \u2014 \u0631\u0642\u0645 \u0625\u0636\u0627\u0641\u064a';
  contactCards.append(phoneCard);
  applyMotion(contactCards);
}

const entryGate = document.querySelector('.entry-gate');
entryGate?.querySelector('[data-enter-hospital]')?.addEventListener('click', () => {
  resetToTop();
  entryGate.classList.add('is-leaving');
  setTimeout(() => {
    entryGate.remove();
    resetToTop();
  }, 400);
});
const menu = document.querySelector('.menu-btn');
const links = document.querySelector('.nav-links');
if (menu && links) {
  const closeDrawer = () => {
    document.querySelector('.mobile-menu-layer')?.remove();
    document.body.classList.remove('mobile-menu-active');
    menu.setAttribute('aria-expanded', 'false');
  };
  menu.addEventListener('click', () => {
    if (window.innerWidth > 768) return;
    if (document.querySelector('.mobile-menu-layer')) return closeDrawer();
    const drawer = '<div class="mobile-menu-layer"><aside class="mobile-drawer" role="dialog" aria-modal="true" aria-label="قائمة التنقل"><div class="drawer-head"><strong class="drawer-brand">Care Pro</strong><button class="drawer-close" type="button" aria-label="إغلاق القائمة">×</button></div><nav class="drawer-links">' + [...links.children].map((item) => item.outerHTML).join('') + '</nav><p class="drawer-footer">حلول وتجهيزات طبية موثوقة</p></aside></div>';
    document.body.insertAdjacentHTML('beforeend', drawer);
    document.body.classList.add('mobile-menu-active');
    menu.setAttribute('aria-expanded', 'true');
    const layer = document.querySelector('.mobile-menu-layer');
    const drawerPanel = layer.querySelector('.mobile-drawer');
    drawerPanel.setAttribute('aria-label', '\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u062a\u0646\u0642\u0644');
    layer.querySelector('.drawer-close').setAttribute('aria-label', '\u0625\u063a\u0644\u0627\u0642 \u0627\u0644\u0642\u0627\u0626\u0645\u0629');
    layer.querySelector('.drawer-close').innerHTML = '&times;';
    layer.querySelector('.drawer-footer').textContent = '\u062d\u0644\u0648\u0644 \u0648\u062a\u062c\u0647\u064a\u0632\u0627\u062a \u0637\u0628\u064a\u0629 \u0645\u0648\u062b\u0648\u0642\u0629';
    layer.querySelector('.drawer-close').addEventListener('click', closeDrawer);
    layer.addEventListener('click', (event) => { if (event.target === layer) closeDrawer(); });
    layer.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeDrawer));
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeDrawer(); });
}

function formatPrice(price) {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return '';
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function productCard(product, index) {
  const visual = product.image
    ? `<img loading="lazy" src="/${encodeURI(product.image)}" alt="${product.name}" class="product-photo">`
    : `<span class="product-photo-fallback" aria-hidden="true">${icons[(index || 0) % icons.length]}</span>`;
  const subcategoryDisplay = product.subcategoryInfo?.name || product.subcategory || 'معدات طبية';
  const whatsappContactUrl = 'https://api.whatsapp.com/send/?phone=201007600461&text&type=phone_number&app_absent=0';

  return `
    <article class="ecom-card" data-slug="${product.slug}">
      <div class="card-media">
        <a class="card-media__link" href="/products/${product.slug}/" aria-label="عرض تفاصيل ${product.name}">
          ${visual}
        </a>
        <span class="card-tag">${subcategoryDisplay}</span>
        <button class="wishlist-btn" type="button" aria-label="إضافة ${product.name} إلى المفضلة" aria-pressed="false" data-wishlist>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="heart-icon" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <h3 class="card-title"><a href="/products/${product.slug}/">${product.name}</a></h3>
        <p class="card-desc">${product.description}</p>
        <div class="card-action-bar">
          <a class="btn order-btn" href="${whatsappContactUrl}" target="_blank" rel="noopener" aria-label="تواصل معنا للاستفسار عن ${product.name}">
            <span>تواصل للاستفسار</span>
            <b aria-hidden="true">←</b>
          </a>
        </div>
      </div>
    </article>
  `;
}

async function getProducts() {
  const response = await fetch('/products.json?v=4', { cache: 'no-store' });
  if (!response.ok) throw new Error('Unable to load products');
  return response.json();
}

async function getCategories() {
  const response = await fetch('/categories.json?v=1', { cache: 'no-store' });
  if (!response.ok) throw new Error('Unable to load categories');
  return response.json();
}

async function loadProducts() {
  const grid = document.querySelector('.product-grid');
  const featured = document.querySelector('.featured-grid');
  if (!grid && !featured) return;
  try {
    const [productsData, categoriesData] = await Promise.all([getProducts(), getCategories()]);

    // Map subcategory IDs to display info from categories.json
    const subcategoryMap = new Map();
    categoriesData.categories.forEach(cat => {
      cat.subcategories.forEach(sub => {
        subcategoryMap.set(sub.id, {
          name: sub.name,
          description: sub.description,
          categoryId: cat.id,
          categoryName: cat.name,
          categoryTagline: cat.tagline,
          categoryDesc: cat.description,
          order: sub.order
        });
      });
    });

    // Normalize products: ensure subcategory is present and categories array exists
    const products = productsData.map((product, idx) => ({
      ...product,
      categories: Array.isArray(product.categories) ? product.categories : (product.category ? [product.category] : []),
      subcategory: product.subcategory || 'general',
      subcategoryInfo: subcategoryMap.get(product.subcategory) || {
        name: product.subcategory || 'أجهزة ومعدات تخصصية',
        description: '',
        order: 999
      }
    }));

    if (grid) {
      // Iterate over categories from categories.json (ordered by order field)
      const sortedCategories = [...categoriesData.categories].sort((a, b) => (a.order || 0) - (b.order || 0));

      let html = '';
      for (const cat of sortedCategories) {
        // Filter products that belong to this category
        const catProducts = products.filter(p => p.categories.includes(cat.id));
        if (catProducts.length === 0) continue;

        html += `
          <section class="product-category-section" id="${cat.id}" data-product-count="${catProducts.length}">
            <div class="category-section-header">
              <div class="category-heading-row">
                <h2>${cat.name}</h2>
                <span class="category-product-count">${catProducts.length} ${catProducts.length === 1 ? 'منتج' : 'منتجات'}</span>
              </div>
              <p class="category-section-desc">${cat.description}</p>
            </div>
            <div class="ecom-grid category-products">
              ${catProducts.map((prod, idx) => productCard(prod, idx)).join('')}
            </div>
          </section>
        `;
      }

      grid.innerHTML = html;
      applyMotion(grid);
      if (location.hash) {
        const targetId = decodeURIComponent(location.hash.slice(1));
        requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
    if (featured) {
      featured.innerHTML = products.slice(0, 4).map((p, idx) => productCard(p, idx)).join('');
      applyMotion(featured);
    }
  } catch (err) {
    console.error(err);
    [grid, featured].filter(Boolean).forEach((element) => {
      element.innerHTML = '<p class="load-error">تعذّر تحميل المنتجات حالياً.</p>';
    });
  }
}

async function loadProductDetail() {
  const detailPage = document.querySelector('[data-product-detail]');
  if (!detailPage) return;
  const slug = detailPage.dataset.productDetail;
  const main = document.querySelector('.detail-page');
  try {
    const [products, categoriesData] = await Promise.all([getProducts(), getCategories()]);
    const product = products.find((item) => item.slug === slug);
    if (!product) throw new Error('Product not found');

    // Build subcategory map for breadcrumb
    const subcategoryMap = new Map();
    categoriesData.categories.forEach(cat => {
      cat.subcategories.forEach(sub => {
        subcategoryMap.set(sub.id, { name: sub.name, categoryName: cat.name, categoryId: cat.id });
      });
    });

    const subcatInfo = subcategoryMap.get(product.subcategory) || { name: product.subcategory, categoryName: 'منتجات', categoryId: '' };
    const breadcrumb = `<nav class="product-breadcrumb" aria-label="مسار التنقل">
      <a href="/products/"><span aria-hidden="true">← </span> العودة إلى المنتجات</a>
      <span aria-hidden="true"> / </span>
      <a href="/products/#${subcatInfo.categoryId}">${subcatInfo.categoryName}</a>
      <span aria-hidden="true"> / </span>
      <span>${subcatInfo.name}</span>
    </nav>`;

    const specs = product.specs.split('|').map((spec) => `<li>${spec.trim()}</li>`).join('');
    const whatsappContactUrl = 'https://api.whatsapp.com/send/?phone=201007600461&text&type=phone_number&app_absent=0';

    main.innerHTML = `${breadcrumb}<article class="product-detail"><div class="detail-image"><img src="/${encodeURI(product.image)}" alt="${product.name}"></div><div class="detail-copy"><span class="category">${subcatInfo.categoryName} / ${subcatInfo.name}</span><h1>${product.name}</h1><p>${product.description}</p><ul class="spec-list">${specs}</ul><a class="btn order-btn" href="${whatsappContactUrl}" target="_blank" rel="noopener" aria-label="تواصل معنا للاستفسار عن ${product.name}"><span>تواصل للاستفسار</span><b aria-hidden="true">←</b></a></div></article>`;
    document.title = `Care Pro | ${product.name}`;
  } catch {
    main.innerHTML = '<p class="load-error">تعذّر العثور على هذا المنتج. <a href="/products/">العودة إلى المنتجات</a></p>';
  }
}

loadProducts();
loadProductDetail();

// Trust slider marquee is now CSS-only - no JS needed

if (!document.querySelector('[data-contact-fab]')) {
  document.body.insertAdjacentHTML('beforeend', '<div class="contact-fab" data-contact-fab><button class="fab-main" type="button" aria-expanded="false" aria-controls="fab-actions"><span>تواصل معنا</span><b aria-hidden="true">＋</b></button><div class="fab-actions" id="fab-actions"><a class="fab-action fab-call" href="tel:01050861901"><span>01050861901</span><b aria-hidden="true">☎</b></a><a class="fab-action fab-whatsapp" href="https://wa.me/201007600461" target="_blank" rel="noopener"><span>01050861901</span><b aria-hidden="true">◔</b></a><a class="fab-action fab-email" href="mailto:careproco@gmail.com"><span>careproco@gmail.com</span><b aria-hidden="true">✉</b></a></div></div>');
}
const contactFab = document.querySelector('[data-contact-fab]');
if (contactFab) {
  const whatsapp = contactFab.querySelector('.fab-whatsapp');
  whatsapp.href = whatsappUrl;
  const trigger = contactFab.querySelector('.fab-main');
  const setFabState = (open) => {
    contactFab.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  };
  trigger.addEventListener('click', () => setFabState(!contactFab.classList.contains('is-open')));
  contactFab.addEventListener('mouseenter', () => setFabState(true));
  contactFab.addEventListener('mouseleave', () => setFabState(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setFabState(false);
  });
  const footer = document.querySelector('footer');
  if (footer) {
    const updateFooterFab = () => {
      const bounds = footer.getBoundingClientRect();
      contactFab.classList.toggle('is-footer-visible', bounds.top < window.innerHeight && bounds.bottom > 0);
    };
    updateFooterFab();
    window.addEventListener('scroll', updateFooterFab, { passive: true });
    window.addEventListener('resize', updateFooterFab);
    const productGrid = document.querySelector('.product-grid');
    if (productGrid && 'MutationObserver' in window) {
      new MutationObserver(() => requestAnimationFrame(updateFooterFab)).observe(productGrid, { childList: true });
    }
  }
}

document.querySelectorAll('[data-counter]').forEach((counter) => {
  const target = Number(counter.dataset.counter);
  const renderCount = () => {
    const startedAt = performance.now();
    const draw = (now) => {
      const progress = Math.min((now - startedAt) / 1200, 1);
      counter.textContent = `+${Math.round(target * (1 - (1 - progress) ** 3))}`;
      if (progress < 1) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      renderCount();
      observer.disconnect();
    }
  }, { threshold: 0.35 });
  observer.observe(counter);
});

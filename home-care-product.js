(() => {
  const root = document.querySelector('#hc-product-detail');
  const relatedGrid = document.querySelector('#hc-related-grid');
  const catalog = window.CAREPRO_HOME_CATALOG;
  document.querySelectorAll('.hc-year').forEach((item) => item.textContent = new Date().getFullYear());
  const menuToggle = document.querySelector('.hc-menu-toggle');
  const nav = document.querySelector('#hc-navigation');
  menuToggle?.addEventListener('click', () => { const open = nav?.classList.toggle('is-open'); menuToggle.setAttribute('aria-expanded', String(Boolean(open))); });
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => { nav.classList.remove('is-open'); menuToggle?.setAttribute('aria-expanded','false'); }));
  if (!root || !catalog) return;
  const products = catalog.products || [];
  const categories = catalog.categories || [];
  const params = new URLSearchParams(location.search);
  const handle = params.get('handle');
  const product = products.find((item) => item.handle === handle);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const assetUrl = (path) => !path || /^(https?:|data:|\/)/i.test(path) ? path : `../${path}`;
  const formatPrice = (value) => Number.isFinite(Number(value)) ? `${Number(value).toLocaleString('en-US', { maximumFractionDigits:2 })} ج.م.` : 'السعر عند التواصل';
  const variant = (item) => item.variants?.[0] || {};
  const categoryFor = (item) => categories.find((category) => item.categoryIds?.includes(category.id));
  const card = (item) => {
    const image = item.images?.[0];
    return `<article class="hc-product-card"><a class="hc-product-image" href="product.html?handle=${encodeURIComponent(item.handle)}"><img src="${escapeHtml(assetUrl(image?.src))}" alt="${escapeHtml(image?.alt || item.title)}" loading="lazy"><span class="hc-product-tag">${escapeHtml(categoryFor(item)?.name || 'الرعاية المنزلية')}</span></a><div class="hc-product-info"><h3><a href="product.html?handle=${encodeURIComponent(item.handle)}">${escapeHtml(item.title)}</a></h3><p class="hc-product-price">${formatPrice(variant(item).price)}</p><a class="hc-product-open" href="product.html?handle=${encodeURIComponent(item.handle)}"><span>عرض التفاصيل</span><b aria-hidden="true">←</b></a></div></article>`;
  };

  if (!product) {
    document.title = 'المنتج غير متاح | Care Pro';
    root.innerHTML = '<div class="hc-product-not-found"><p class="hc-eyebrow">Care Pro</p><h1>لم نعثر على هذا المنتج</h1><p>قد يكون الرابط غير صحيح أو أن المنتج لم يعد متاحًا في الكتالوج.</p><a class="hc-button hc-button-primary" href="catalog.html">العودة إلى المنتجات <span aria-hidden="true">←</span></a></div>';
    if (relatedGrid) relatedGrid.innerHTML = products.slice(0,4).map(card).join('');
    return;
  }

  const category = categoryFor(product);
  const variants = product.variants || [];
  const firstAvailable = Math.max(0, variants.findIndex((item) => item.available));
  const images = product.images || [];
  const defaultImage = images[0];
  const description = String(product.description || '').split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const variantSelect = variants.length > 1 ? `<label class="hc-detail-select-label">اختيار المنتج<select id="hc-product-variant">${variants.map((item,index) => `<option value="${index}" ${index === firstAvailable ? 'selected' : ''}>${escapeHtml(item.title || `اختيار ${index + 1}`)}${item.available ? '' : ' — غير متوفر'}</option>`).join('')}</select></label>` : '';
  root.innerHTML = `<div class="hc-product-detail-grid"><div class="hc-product-gallery"><div class="hc-product-main-image"><img id="hc-product-main" src="${escapeHtml(assetUrl(defaultImage?.src))}" alt="${escapeHtml(defaultImage?.alt || product.title)}"></div><div class="hc-product-thumbnails" role="group" aria-label="صور المنتج">${images.map((image,index) => `<button type="button" data-image-index="${index}" aria-pressed="${index === 0}" aria-label="عرض الصورة ${index+1}"><img src="${escapeHtml(assetUrl(image.src))}" alt="" loading="lazy"></button>`).join('')}</div></div><article class="hc-product-info-panel"><p class="hc-product-category">${escapeHtml(category?.name || product.productType || 'الرعاية المنزلية')}</p><h1>${escapeHtml(product.title)}</h1><p class="hc-detail-price" id="hc-product-price"></p>${variantSelect}<div class="hc-detail-description">${description.length ? description.map((line) => `<p>${escapeHtml(line)}</p>`).join('') : '<p>تواصل مع فريق Care Pro لمعرفة المزيد عن هذا المنتج.</p>'}</div><div class="hc-product-actions"><button class="hc-detail-buy" id="hc-product-buy" type="button">أضف إلى السلة <span aria-hidden="true">＋</span></button><a class="hc-detail-contact" id="hc-product-whatsapp" href="#" target="_blank" rel="noopener">استفسر عبر واتساب</a></div><p class="hc-product-note">أكمل طلبك بأمان من خلال متجر الرعاية المنزلية. سيتواصل فريقنا لتأكيد التوصيل.</p></article></div>`;
  document.title = `${product.title} | Care Pro`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${product.title} من Care Pro. شاهد الصور والتفاصيل والسعر وخيارات الشراء.`);
  const crumb = document.querySelector('#hc-breadcrumb b');
  if (crumb) crumb.textContent = product.title;
  const mainImage = root.querySelector('#hc-product-main');
  root.querySelectorAll('[data-image-index]').forEach((button) => button.addEventListener('click', () => {
    const image = images[Number(button.dataset.imageIndex)];
    mainImage.src = assetUrl(image.src);
    mainImage.alt = image.alt || product.title;
    root.querySelectorAll('[data-image-index]').forEach((thumb) => thumb.setAttribute('aria-pressed', String(thumb === button)));
  }));
  const buy = root.querySelector('#hc-product-buy');
  const updateVariant = () => {
    const index = Number(root.querySelector('#hc-product-variant')?.value || firstAvailable || 0);
    const selected = variants[index] || variant(product);
    selectedVariant = selected;
    const price = root.querySelector('#hc-product-price');
    price.textContent = formatPrice(selected.price);
    if (Number(selected.compareAtPrice) > Number(selected.price)) {
      const crossed = document.createElement('s'); crossed.textContent = formatPrice(selected.compareAtPrice); price.append(crossed);
    }
    
    buy.disabled = selected.available === false;
    buy.setAttribute('aria-disabled', String(selected.available === false));
    buy.classList.toggle('is-unavailable', selected.available === false);
    buy.innerHTML = selected.available === false ? 'غير متوفر حاليًا' : 'أضف إلى السلة <span aria-hidden="true">＋</span>';
    const inquiry = `مرحبًا Care Pro، أريد الاستفسار عن ${product.title}${selected.title && selected.title !== 'Default Title' ? ` - ${selected.title}` : ''} بسعر ${formatPrice(selected.price)}.`;
    root.querySelector('#hc-product-whatsapp').href = `https://wa.me/201050861901?text=${encodeURIComponent(inquiry)}`;
  };
  let selectedVariant = variants[firstAvailable] || variant(product);
  buy.addEventListener('click', () => { if (!window.CareProCart || selectedVariant?.available === false) return; window.CareProCart.add({handle: product.handle, variantId: selectedVariant.id, quantity: 1}); const old=buy.innerHTML; buy.innerHTML='تمت الإضافة ✓'; setTimeout(()=>buy.innerHTML=old,1400); });
  root.querySelector('#hc-product-variant')?.addEventListener('change', updateVariant);
  updateVariant();
  if (relatedGrid) {
    const related = products.filter((item) => item.handle !== product.handle && item.categoryIds?.some((id) => product.categoryIds?.includes(id))).slice(0,4);
    relatedGrid.innerHTML = related.map(card).join('');
    if (!related.length) document.querySelector('#related')?.setAttribute('hidden','');
  }
})();

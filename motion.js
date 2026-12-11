(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-year], .year, .hc-year').forEach((item) => item.textContent = new Date().getFullYear());
  const progress = document.querySelector('.scroll-progress');
  if (progress && !reduced) {
    let queued = false;
    const update = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
        queued = false;
      });
    };
    addEventListener('scroll', update, { passive:true });
    addEventListener('resize', update, { passive:true });
    update();
  }
  const revealSelector = '[data-reveal], .hc-section-heading, .hc-value, .hc-why-grid article, .hc-service-list article, .hc-about-copy, .hc-category-card, .hc-product-card';
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-motion');
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); currentObserver.unobserve(entry.target); }
      });
    }, { threshold:.12, rootMargin:'0px 0px -5% 0px' });
    const seen = new WeakSet();
    const attachReveal = (scope = document) => scope.querySelectorAll(revealSelector).forEach((item, index) => {
      if (seen.has(item)) return;
      seen.add(item);
      item.classList.add('reveal-on-scroll');
      item.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 65}ms`);
      observer.observe(item);
    });
    attachReveal();
    new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches?.(revealSelector)) attachReveal(node.parentElement || document);
      else attachReveal(node);
    }))).observe(document.body, { childList:true, subtree:true });
  }
  const morphs = [...document.querySelectorAll('[data-morph]')];
  if (!reduced && morphs.length) {
    let frame = 0;
    const updateMorphs = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        morphs.forEach((shape) => {
          const section = shape.closest('section') || shape.parentElement;
          const rect = section.getBoundingClientRect();
          const span = innerHeight + rect.height;
          const p = Math.max(0, Math.min(1, (innerHeight - rect.top) / span));
          const wave = Math.sin(p * Math.PI * 2);
          const n = (a,b,t) => (a + (b-a)*t).toFixed(1);
          shape.style.borderRadius = `${n(44,64,(wave+1)/2)}% ${n(56,36,(wave+1)/2)}% ${n(38,67,p)}% ${n(62,33,p)}% / ${n(56,41,p)}% ${n(40,62,p)}% ${n(60,39,p)}% ${n(44,56,p)}%`;
          shape.style.transform = `rotate(${n(-8,12,p)}deg) scale(${n(.92,1.08,(wave+1)/2)}) translate3d(0,${n(16,-16,p)}px,0)`;
        });
        frame = 0;
      });
    };
    addEventListener('scroll', updateMorphs, { passive:true });
    addEventListener('resize', updateMorphs, { passive:true });
    updateMorphs();
  }
})();

(() => {
  const toggle = document.querySelector('.hc-menu-toggle');
  const navigation = document.querySelector('#hc-navigation');
  if (!toggle || !navigation) return;

  const setOpen = (open) => {
    navigation.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  };

  toggle.addEventListener('click', () => setOpen(!navigation.classList.contains('is-open')));
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.hc-header')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia('(max-width: 1000px)').addEventListener('change', () => setOpen(false));
})();

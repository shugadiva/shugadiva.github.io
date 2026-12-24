// Карточка комплекта (akcii-offer.css): товары один раз сходятся к «+», когда карточка на экране; отклик «В корзину».
(function () {
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  [].slice.call(document.querySelectorAll('.of-kit')).forEach(function (kit) {
    if ((rm && rm.matches) || !('IntersectionObserver' in window)) return;
    kit.classList.add('of-wait');
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      // 250 мс: сначала появляется сама карточка (inner-motion.js), потом сходятся товары
      setTimeout(function () { kit.classList.add('of-go'); setTimeout(function () { kit.classList.remove('of-wait', 'of-go'); }, 1000); }, 250);
    }, { threshold: .25 });
    io.observe(kit);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.of-btn--cart'); if (!b) return;
    var l = b.querySelector('.of-btn__l');
    b.classList.add('is-added'); l.textContent = 'В\u00a0корзине';
    clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('is-added'); l.textContent = 'В\u00a0корзину'; }, 1600);
  });
})();

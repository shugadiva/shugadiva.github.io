// Акции / Страница акции / 1440 (Figma 2901:4592): «В корзину», карусель «Другие акции», шапка.
// Модалку заявки (.js-lead-open, «Консультация» в шапке) открывает proto.js.
(function () {
  // «В корзину»: только отклик в прототипе, настоящей корзины нет
  document.querySelector('.ap-top').addEventListener('click', function (e) {
    var c = e.target.closest('.js-cart'); if (!c) return;
    var l = c.querySelector('.js-cart__l');
    c.style.minWidth = c.offsetWidth + 'px'; c.classList.add('is-added'); l.textContent = 'В\u00a0корзине';
    clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove('is-added'); l.textContent = 'В\u00a0корзину'; c.style.minWidth = ''; }, 1600);
  });

  // «Другие акции»: общая карусель, перетаскивание и стрелки
  if (window.Carousel) Carousel({ viewport: '.ap-other-vp', track: '.ap-other', prev: '.js-prev', next: '.js-next' });

  // шапка тёмнеет после тёмной полосы 200, как на «Акциях» (proto.js считает по герою главной, переопределяем после него)
  var nav = document.querySelector('.nav-layer .gh');
  function navSolid() { if (nav) nav.classList.toggle('is-solid', scrollY > 92); }
  addEventListener('scroll', navSolid, { passive: true }); addEventListener('resize', navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);

  // высоту .page пересчитывает proto.js по resize; после загрузки шрифтов и картинок пересчитать ещё раз
  var relayout = function () { window.dispatchEvent(new Event('resize')); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  addEventListener('load', relayout);
})();

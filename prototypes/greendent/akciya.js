// Акции / Страница акции / 1440 (Figma 2901:4592): «В корзину» в карточках «Товары по акции», шапка.
// Модалку заявки (.js-lead-open, «Консультация» в шапке) открывает proto.js.
(function () {
  // «В корзину»: только отклик в прототипе, настоящей корзины нет; «Подробнее» никуда не ведёт, как на «Акциях»
  var cards = document.querySelector('.ap-cards');
  if (cards) cards.addEventListener('click', function (e) {
    if (e.target.closest('.js-details')) { e.preventDefault(); return; }
    var c = e.target.closest('.js-cart');
    if (!c) return;
    c.classList.add('is-added'); c.textContent = 'В корзине';
    clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove('is-added'); c.textContent = 'В корзину'; }, 1600);
  });

  // «Смотреть 4 товара»: плавно к секции товаров через Lenis, если он есть
  var go = document.querySelector('a[href="#products"]');
  if (go) go.addEventListener('click', function (e) {
    var t = document.getElementById('products');
    if (!t || !window.lenis) return;
    e.preventDefault(); window.lenis.scrollTo(t, { offset: -80 });
  });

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

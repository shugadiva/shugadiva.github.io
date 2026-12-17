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

  // «Другие акции»: стрелки двигают ряд на карточку, в конце ряд встаёт по правому полю
  (function () {
    var vp = document.querySelector('.ap-other-vp'), track = document.querySelector('.ap-other'), prev = document.querySelector('.js-prev'), next = document.querySelector('.js-next');
    if (!vp || !track || !prev || !next) return;
    var i = 0;
    function set() {
      var cs = getComputedStyle(vp), inner = vp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var max = Math.max(0, track.scrollWidth - inner), step = track.children[0].offsetWidth + 16, last = Math.ceil(max / step);
      i = Math.max(0, Math.min(i, last));
      track.style.transform = i ? 'translateX(' + -Math.min(max, i * step) + 'px)' : '';
      prev.disabled = i === 0; next.disabled = i === last;
    }
    prev.addEventListener('click', function () { i--; set(); });
    next.addEventListener('click', function () { i++; set(); });
    addEventListener('resize', set); set();
  })();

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

// Акции / Список / 1440, вариант E (Figma 2931:6040): главный баннер CAD/CAM, фильтры, группы «баннер акции + товары по акции», пагинация.
// Разметка статичная в akcii.html. Здесь только отклик: чип подсвечивается (данных под перестройку списка нет), «Ещё 1» и сортировка раскрываются,
// «В корзину» на секунду показывает «В корзине», номера пагинации переключаются.
(function () {
  // чипы: подсветка выбранного, «Ещё» показывает выбранную категорию в себе
  var moreBtn = document.querySelector('.ak-chip--more'), moreLabel = 'Ещё\u00a01';
  function setCat(c, b) {
    [].slice.call(document.querySelectorAll('[data-cat]')).forEach(function (x) {
      var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on);
    });
    var inMore = !!b && b.classList.contains('ak-menu__item');
    moreBtn.classList.toggle('is-on', inMore);
    moreBtn.querySelector('.ak-chip__label').textContent = inMore ? c : moreLabel;
    var n = moreBtn.querySelector('.ak-chip__n'); n.hidden = !inMore; n.textContent = inMore ? b.querySelector('.ak-chip__n').textContent : '';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    closeAll(); setCat(b.dataset.cat, b);
  });

  // выпадашки «Ещё» и сортировка
  function closeAll(except) {
    [].slice.call(document.querySelectorAll('.ak-dd.is-open')).forEach(function (d) {
      if (d === except) return; d.classList.remove('is-open'); d.querySelector('[aria-expanded]').setAttribute('aria-expanded', 'false');
    });
  }
  [].slice.call(document.querySelectorAll('.ak-dd')).forEach(function (d) {
    var t = d.querySelector('[aria-expanded]');
    t.addEventListener('click', function (e) {
      e.stopPropagation(); var open = !d.classList.contains('is-open'); closeAll(d);
      d.classList.toggle('is-open', open); t.setAttribute('aria-expanded', open);
      if (open) { var f = d.querySelector('.ak-menu__item.is-on') || d.querySelector('.ak-menu__item'); f.focus({ preventScroll: true }); }
    });
    d.addEventListener('keydown', function (e) {
      var its = [].slice.call(d.querySelectorAll('.ak-menu__item')), i = its.indexOf(document.activeElement);
      if (e.key === 'Escape') { closeAll(); t.focus(); }
      else if (e.key === 'ArrowDown' && i >= 0) { e.preventDefault(); its[(i + 1) % its.length].focus(); }
      else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.ak-dd')) closeAll(); });

  var sortBtn = document.querySelector('.ak-sort');
  document.querySelector('.ak-sort-menu').addEventListener('click', function (e) {
    var b = e.target.closest('.ak-menu__item'); if (!b) return;
    [].slice.call(this.children).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
    sortBtn.querySelector('.ak-sort__label').textContent = b.textContent;
    closeAll(); sortBtn.focus({ preventScroll: true });
  });

  // «В корзину»: отклик в прототипе, настоящей корзины нет
  document.querySelector('.ak-list').addEventListener('click', function (e) {
    var c = e.target.closest('.ak-tocart'); if (!c) return;
    c.classList.add('is-added'); c.setAttribute('aria-label', 'Добавлено в корзину');
    clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove('is-added'); c.removeAttribute('aria-label'); }, 1600);
  });

  // пагинация: номер и стрелки переключают активную страницу и прокручивают к фильтрам; других страниц в прототипе нет, группы те же
  var pages = [].slice.call(document.querySelectorAll('.ak-page')), prev = document.querySelector('.ak-prev'), next = document.querySelector('.ak-next');
  var groups = document.querySelector('.ak-groups'), cur = 1;
  function go(p) {
    if (p < 1 || p > pages.length || p === cur) return; cur = p;
    pages.forEach(function (b, i) { var on = i + 1 === p; b.classList.toggle('is-on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    prev.disabled = p === 1; next.disabled = p === pages.length;
    groups.classList.remove('is-anim'); void groups.offsetWidth; groups.classList.add('is-anim');
    var t = document.querySelector('.ak-filters'), y = (window.pageYOf ? window.pageYOf(t) : t.getBoundingClientRect().top + scrollY) - 120;
    if (window.lenis) window.lenis.scrollTo(y, { duration: .8 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  pages.forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.page); }); });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });

  // шапка: на главной она тёмнеет после героя, здесь после тёмной полосы 200 (proto.js считает по герою, переопределяем после него)
  var nav = document.querySelector('.nav-layer .gh');
  function navSolid() { if (nav) nav.classList.toggle('is-solid', scrollY > 92); }
  addEventListener('scroll', navSolid, { passive: true }); addEventListener('resize', navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { window.dispatchEvent(new Event('resize')); });
})();

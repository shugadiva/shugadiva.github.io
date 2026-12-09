// Акции / 1440 (Figma 2762:15073): чипы-фильтры со счётчиками, «Ещё 5», сортировка, пагинация по 12 и «Показать ещё 12».
// Данные AK_ITEMS в akcii-data.js (36 акций: первая страница из кадра, страницы 2–3 с прода mos.greendent.ru/shares/).
(function () {
  var items = AK_ITEMS, PER = 12, A = 'assets/akcii/';
  var CHIPS = ['Стерилизация', 'Установки', 'Наконечники', 'CAD/CAM', 'Томографы', 'Компрессоры'];
  var MORE = ['Диагностика', 'Эндодонтия', 'Оптика', 'Хирургия', 'Оборудование'];
  var SORTS = [['new', 'Сначала новые'], ['end', 'Скоро закончатся'], ['disc', 'Сначала с большей скидкой']];
  var MONTHS = { 'января': 0, 'февраля': 1, 'марта': 2, 'апреля': 3, 'мая': 4, 'июня': 5, 'июля': 6, 'августа': 7, 'сентября': 8, 'октября': 9, 'ноября': 10, 'декабря': 11 };
  var state = { cat: null, sort: 'new', pages: 1 };
  var grid = document.querySelector('.ak-grid'), pag = document.querySelector('.ak-pag');
  var prev = document.querySelector('.ak-prev'), next = document.querySelector('.ak-next'), pagesRow = document.querySelector('.ak-pages');
  var reqTpl = document.getElementById('tpl-ak-req');

  // висячие короткие слова: пробел после русского слова до трёх букв, между разрядами и перед ₽ неразрывный (латиницу и цифры вроде «23L», «W&H» не клеим)
  var nb = function (s) { return String(s).replace(/(^|[\s\u00a0])([А-Яа-яЁё]{1,3}) /g, '$1$2\u00a0').replace(/(^|[\s\u00a0])([А-Яа-яЁё]{1,3}) /g, '$1$2\u00a0').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/ ₽/g, '\u00a0₽'); };
  var esc = function (s) { return nb(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var endOf = function (it) { // «До 31 декабря» → дата; постоянная акция в конец
    var m = /До[\s\u00a0]+(\d+)[\s\u00a0]+([а-я]+)/.exec(it.dl); if (!m) return Infinity;
    var mo = MONTHS[m[2]]; return new Date(mo >= 11 ? 2026 : 2027, mo, +m[1]).getTime();
  };
  var disc = function (it) { return it.benefit ? parseInt(it.benefit.replace(/\D/g, ''), 10) : 0; };
  items.forEach(function (it, i) { it.n = i; });

  function card(it) {
    // карточка N (Figma 2806:6380): срок стеклянным чипом на фото под размытием, без тега категории, цена в две строки
    var price = '<b class="h-m">' + esc(it.price) + '</b>' + (it.old ? '<span class="ak-price__old"><s class="t-s">' + esc(it.old) + '</s>' + (it.benefit ? '<span class="ak-benefit l-s">' + it.benefit + '</span>' : '') + '</span>' : '');
    var dl = it.dl ? '<i class="ak-card__blur" aria-hidden="true"></i><span class="ak-dlchip t-s" data-name="badge / Deadline"><img src="' + A + 'akcii-stopwatch-on.svg" alt="" width="16" height="16">' + esc(it.dl) + '</span>' : '';
    return '<article class="ak-card" data-name="card / Promo vertical"' + (it.featured ? '' : ' data-node-id="' + it.id + '"') + '>' +
      '<div class="ak-card__photo"><img src="' + A + it.img + '.webp" alt="' + esc(it.title).replace(/"/g, '&quot;') + '" width="304" height="240" loading="lazy" style="object-fit: cover">' + dl + '</div>' +
      '<div class="ak-card__text"><div class="ak-card__title-st">' +
      '<h3 class="ak-card__title h-xs">' + esc(it.title) + '</h3><p class="ak-card__desc t-s">' + esc(it.desc) + '</p></div>' +
      '<div class="ak-card__offer"><div class="ak-price">' + price + '</div>' + actions(it) + '</div></div></article>';
  }
  // строка покупки: товар с точной ценой в корзину, «от …» и «по запросу» на «Подробнее» (в кадре так же SilverFOX)
  var DETAILS = { '2768:6322': 1 };
  function actions(it) {
    if (DETAILS[it.id] || !/^\d/.test(it.price)) return '<div class="ak-act"><a class="ak-btn ak-btn--dark ak-details l-m" href="#" data-name="Button / Details">Подробнее</a></div>';
    return '<div class="ak-act" data-name="row / Actions"><div class="ak-qty" data-name="stepper / Quantity"><button type="button" class="ak-qty__btn" data-d="-1" aria-label="Меньше"><img src="' + A + 'akcii-minus.svg" alt="" width="16" height="16"></button><span class="ak-qty__n l-m" aria-live="polite">1</span><button type="button" class="ak-qty__btn" data-d="1" aria-label="Больше"><img src="' + A + 'akcii-plus.svg" alt="" width="16" height="16"></button></div>' +
      '<button type="button" class="ak-cart" data-name="Icon button / Cart" aria-label="В корзину"><img class="ak-cart__i" src="' + A + 'akcii-cart.svg" alt="" width="18" height="18"><svg class="ak-cart__ok" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="#00373C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
  }

  function list() {
    var l = items.filter(function (it) { return state.cat ? it.cat === state.cat : !it.featured; });
    var by = { new: function (a, b) { return a.n - b.n; }, end: function (a, b) { return endOf(a) - endOf(b) || a.n - b.n; }, disc: function (a, b) { return disc(b) - disc(a) || a.n - b.n; } }[state.sort];
    return l.slice().sort(by);
  }
  // окно страницы: на первой странице «Всех» 11 акций и заявка, дальше по 12; в категории все акции и заявка в конце
  function slices(l) {
    if (state.cat) return [l];
    var s = [l.slice(0, PER - 1)];
    for (var i = PER - 1; i < l.length; i += PER) s.push(l.slice(i, i + PER));
    return s;
  }

  function render(anim) {
    var l = list(), sl = slices(l), total = sl.length;
    state.pages = Math.min(state.pages, total);
    var html = '';
    var first = state.from || 0;
    for (var p = first; p < state.pages; p++) {
      sl[p].forEach(function (it) { html += card(it); });
      if (p === 0) html += reqTpl.innerHTML;
    }
    if (!l.length) html = '<p class="ak-empty t-m">В&nbsp;этой категории сейчас нет акций</p>';
    grid.innerHTML = html;
    if (anim) { grid.classList.remove('is-anim'); void grid.offsetWidth; grid.classList.add('is-anim'); }
    // пагинация: только у «Всех», в категории до 12 акций
    pag.hidden = total < 2;
    prev.disabled = first < 1;
    next.disabled = state.pages >= total;
    pagesRow.innerHTML = sl.map(function (_, i) {
      var on = i >= first && i < state.pages;
      return '<button type="button" class="ak-page l-s' + (on ? ' is-on' : '') + '"' + (on ? ' aria-current="page"' : '') + ' data-page="' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    relayout();
  }
  // высоту .page и тела документа пересчитывает proto.js по resize
  function relayout() { window.dispatchEvent(new Event('resize')); }
  function toList() {
    var t = document.querySelector('.ak-filters'), y = (window.pageYOf ? window.pageYOf(t) : t.getBoundingClientRect().top + scrollY) - 120;
    if (window.lenis) window.lenis.scrollTo(y, { duration: .8 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  // чипы
  var chipsRow = document.querySelector('.ak-chips');
  var count = function (c) { return items.filter(function (it) { return !c || it.cat === c; }).length; };
  function chipsSync() {
    [].slice.call(document.querySelectorAll('[data-cat]')).forEach(function (b) {
      var on = (b.dataset.cat || null) === state.cat;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
    var moreBtn = document.querySelector('.ak-chip--more'), inMore = MORE.indexOf(state.cat) >= 0;
    moreBtn.classList.toggle('is-on', inMore);
    moreBtn.querySelector('.ak-chip__label').textContent = inMore ? state.cat : 'Ещё ' + MORE.length;
    var n = moreBtn.querySelector('.ak-chip__n'); n.hidden = !inMore; n.textContent = inMore ? count(state.cat) : '';
  }
  function setCat(c) { state.cat = c; state.pages = 1; state.from = 0; chipsSync(); render(true); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    closeAll(); setCat(b.dataset.cat || null);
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
    var b = e.target.closest('[data-sort]'); if (!b) return;
    state.sort = b.dataset.sort; state.pages = 1; state.from = 0;
    [].slice.call(this.children).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
    sortBtn.querySelector('.ak-sort__label').textContent = b.textContent;
    closeAll(); sortBtn.focus({ preventScroll: true }); render(true);
  });

  // пагинация A: номера и стрелки, на странице одна порция акций
  function go(p) { state.from = p - 1; state.pages = p; render(true); toList(); }
  prev.addEventListener('click', function () { if (state.from > 0) go(state.from); });
  next.addEventListener('click', function () { if (!next.disabled) go(state.pages + 1); });
  pagesRow.addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]'); if (!b || b.classList.contains('is-on') && state.from === +b.dataset.page - 1 && state.pages === +b.dataset.page) return;
    go(+b.dataset.page);
  });

  // шапка: на главной она тёмнеет после героя, здесь после тёмной полосы 200 (proto.js считает по герою, переопределяем после него)
  var nav = document.querySelector('.nav-layer .gh');
  function navSolid() { if (nav) nav.classList.toggle("is-solid", scrollY > 92); }
  addEventListener("scroll", navSolid, { passive: true }); addEventListener("resize", navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);

  // карточка-заявка рисуется после proto.js, поэтому её кнопка открывает модалку заявки через делегирование
  grid.addEventListener('click', function (e) {
    if (e.target.closest('.js-lead-open') && window.__modal) { e.preventDefault(); window.__modal.open(); }
    // счётчик и корзина: только отклик в прототипе, настоящей корзины нет
    var q = e.target.closest('.ak-qty__btn');
    if (q) {
      var box = q.parentNode, n = box.querySelector('.ak-qty__n'), v = Math.max(1, Math.min(99, +n.textContent + +q.dataset.d));
      n.textContent = v; box.querySelector('[data-d="1"]').disabled = v > 98;
    }
    var c = e.target.closest('.ak-cart');
    if (c) {
      c.classList.add('is-added'); c.setAttribute('aria-label', 'Добавлено в корзину');
      clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove('is-added'); c.setAttribute('aria-label', 'В корзину'); }, 1600);
    }
    if (e.target.closest('.ak-details')) e.preventDefault();
  });

  state.from = 0;
  chipsSync(); render(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();

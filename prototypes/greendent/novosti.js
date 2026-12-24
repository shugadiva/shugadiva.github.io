// Новости и статьи / Список (Figma 2815:17718, вид верха по 2970:10312): тип, темы с «Ещё», сортировка (кнопка скрыта в novosti.html), период (год или месяц), поиск, «Популярное», пагинация по 9.
// Доступность месяцев, лет и тем считается из novosti-data.js. Главная карточка видна только в исходном виде списка, в остальных она в сетке.
(function () {
  var items = NW_ITEMS, PER = 9, PROD_PAGES = 198, A = 'assets/novosti/nw-';
  var MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var q = new URLSearchParams(location.search);
  var fresh = function () { return { type: '', cat: '', year: '', month: '', q: '', sort: 'new', page: 1 }; };
  var state = fresh(); state.type = { news: 'news', article: 'article' }[q.get('type')] || '';
  var viewYear = '';
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var grid = $('.nw-grid'), empty = $('.nw-empty'), pag = $('.nw-pag'), pages = $('.nw-pages'), prev = $('.nw-prev'), next = $('.nw-next');
  var input = $('.nw-search input'), fit = $('.nw-search__fit'), clear = $('.nw-search__clear'), results = $('.nw-results'), found = $('.nw-found'), feat = $('.nw-feat'), periodDd = $('.nw-period'), sortDd = $('.nw-sort'), moreDd = $('.nw-chips .nw-dd');

  // висячие короткие слова: пробел после русского слова до трёх букв и между числом и словом неразрывный
  var nb = function (s) { return String(s).replace(/Green Dent Academy/g, 'Green\u00a0Dent\u00a0Academy').replace(/(^|[\s ])([А-Яа-яЁё]{1,3}|\d+) /g, '$1$2 ').replace(/(^|[\s ])([А-Яа-яЁё]{1,3}) /g, '$1$2 '); };
  var esc = function (s) { return nb(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var low = function (s) { return String(s).toLowerCase().replace(/ё/g, 'е'); };

  // темы по типу материала (qa/ContentPages/NEWS_TOPICS.md, решение 5): чужие для типа темы не показываем
  var TOPICS = {
    news: ['Учебные курсы', 'Выставки и конгрессы', 'Акции', 'Жизнь компании'],
    article: ['Установки и инструменты', 'Диагностика', 'Сканеры и 3D-печать', 'Клинические случаи', 'Оптика', 'Открытие клиники']
  };
  var has = function (cat) { return !cat || ((!state.type || TOPICS[state.type].indexOf(cat) >= 0) && items.some(function (it) { return it.cat === cat && (!state.type || it.type === state.type); })); };
  // запрос из «Популярного» ищет по своей основе (data-q): «Имплантация» находит и «имплантации»
  var term = function () {
    var qq = low(state.q.trim()), p = $$('.nw-pop').filter(function (b) { return low(b.textContent) === qq; })[0];
    return p ? low(p.getAttribute('data-q')) : qq;
  };
  var plural = function (n, one, few, many) { var d = n % 10, h = n % 100; return d === 1 && h !== 11 ? one : d > 1 && d < 5 && (h < 12 || h > 14) ? few : many; };

  var yearOf = function (it) { return it.date.slice(-4); }, monthOf = function (it) { return it.date.slice(3, 5); };
  var stamp = function (it) { return it.date.slice(-4) + it.date.slice(3, 5) + it.date.slice(0, 2); };

  // всё, кроме периода: по этому набору считаются доступные месяцы и годы
  function beforePeriod() {
    var qq = term();
    return items.filter(function (it) {
      if (state.type && it.type !== state.type) return false;
      if (state.cat && it.cat !== state.cat) return false;
      if (qq && low(it.title + ' ' + it.text + ' ' + it.cat).indexOf(qq) < 0) return false;
      return true;
    });
  }
  function filtered() {
    var dir = state.sort === 'old' ? 1 : -1;
    return beforePeriod().filter(function (it) {
      return (!state.year || yearOf(it) === state.year) && (!state.month || monthOf(it) === state.month);
    }).map(function (it, i) { return { it: it, i: i }; }).sort(function (a, b) {
      var x = stamp(a.it), y = stamp(b.it); return x === y ? a.i - b.i : (x < y ? -dir : dir);
    }).map(function (w) { return w.it; });
  }
  // исходный вид: без фильтров и сначала новые
  var isClean = function () { return !state.type && !state.cat && !state.year && !state.q.trim() && state.sort === 'new'; };

  function renderPeriod() {
    var pool = beforePeriod(), years = pool.map(yearOf).filter(function (y, i, a) { return a.indexOf(y) === i; }).sort();
    if (!viewYear) viewYear = state.year || years[years.length - 1] || items.map(yearOf).sort().pop();
    var older = years.filter(function (y) { return y < viewYear; }), newer = years.filter(function (y) { return y > viewYear; });
    var pv = $('.nw-pp__prev'), nx = $('.nw-pp__next'), all = $('.nw-pp__all');
    $('.nw-pp__y').textContent = viewYear;
    pv.disabled = !older.length; pv.setAttribute('data-y', older[older.length - 1] || '');
    nx.disabled = !newer.length; nx.setAttribute('data-y', newer[0] || '');
    $$('.nw-month').forEach(function (b) {
      var m = b.getAttribute('data-m'), on = state.year === viewYear && state.month === m;
      b.disabled = !on && !pool.some(function (it) { return yearOf(it) === viewYear && monthOf(it) === m; });
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
    var onYear = state.year === viewYear && !state.month;
    all.textContent = 'Весь\u00a0' + viewYear + '\u00a0год';
    all.disabled = !onYear && years.indexOf(viewYear) < 0;
    all.classList.toggle('is-on', onYear); all.setAttribute('aria-pressed', onYear);
    $('.nw-pp__reset').disabled = !state.year;
    $('.nw-period__label').textContent = !state.year ? 'Всё\u00a0время' : state.month ? MONTHS[+state.month - 1] + '\u00a0' + state.year : state.year + '\u00a0год';
    $('.nw-period > .nw-chip').classList.toggle('is-on', !!state.year);
  }

  function card(it) {
    return '<a class="nw-card" href="' + (it.cat === 'Выставки и конгрессы' ? 'meropriyatie.html' : 'statya.html') + '" data-type="' + it.type + '" data-cat="' + it.cat + '" data-date="' + it.date + '">' +
      (it.img ? '<img class="nw-card__photo" src="' + A + it.img + '.webp" alt="" width="424" height="265" loading="lazy">' : '<span class="nw-card__photo nw-card__photo--none"><img src="assets/home/logo-flat.svg" alt="" width="120"></span>') +
      '<div class="nw-card__body"><div class="nw-card__text"><div class="nw-card__meta"><span class="nw-card__cat l-s">' + esc(it.cat) + '</span><span class="t-s">' + it.date + '</span></div>' +
      '<p class="nw-card__title h-xs">' + esc(it.title) + '</p><p class="nw-card__ex t-m">' + esc(it.text) + '</p></div></div></a>';
  }

  function pageBtn(n) {
    var on = n === state.page;
    return '<button type="button" class="nw-page' + (on ? ' is-on' : '') + '" data-p="' + n + '"' + (on ? ' aria-current="page"' : '') + ' aria-label="Страница ' + n + '">' + n + '</button>';
  }

  // номера: до шести страниц все подряд, больше: первая, три вокруг текущей, последняя; 0 = многоточие
  function pageList(p, count) {
    var i, a = [];
    if (count <= 6) { for (i = 1; i <= count; i++) a.push(i); return a; }
    var lo = Math.max(1, Math.min(p - 1, count - 2)), hi = lo + 2;
    if (lo > 1) a.push(1); if (lo > 2) a.push(0);
    for (i = lo; i <= hi; i++) a.push(i);
    if (hi < count - 1) a.push(0); if (hi < count) a.push(count);
    return a;
  }

  var nodes = new Map();
  function node(it) {
    if (!nodes.has(it)) { var t = document.createElement('template'); t.innerHTML = card(it); nodes.set(it, t.content.firstChild); }
    return nodes.get(it);
  }

  var ready = false;
  function render() {
    var list = filtered(), clean = isClean();
    // исходный вид: первой страницей девять карточек макета (top), дальше по датам
    if (clean) { list = list.filter(function (it) { return !it.featured; }); list = list.filter(function (it) { return it.top; }).concat(list.filter(function (it) { return !it.top; })); }
    // в исходном виде страниц столько, сколько на проде (198, 2896:3516); материалов в прототипе меньше, дальше они идут по кругу
    var real = Math.max(1, Math.ceil(list.length / PER)), count = clean ? PROD_PAGES : real;
    if (state.page > count) state.page = count;
    feat.hidden = !clean || state.page > 1;
    var from = (state.page - 1) % real, shown = list.slice(from * PER, (from + 1) * PER);
    found.hidden = !state.q.trim() || !list.length;
    found.textContent = plural(list.length, 'Найден', 'Найдено', 'Найдено') + '\u00a0' + list.length + '\u00a0' + plural(list.length, 'материал', 'материала', 'материалов');
    results.hidden = !shown.length; empty.hidden = !!shown.length; pag.hidden = count < 2;
    var html = '';
    pageList(state.page, count).forEach(function (n) { html += n ? pageBtn(n) : '<span class="nw-page nw-page--dots" aria-hidden="true">…</span>'; });
    pages.innerHTML = html;
    prev.disabled = state.page <= 1;
    next.disabled = state.page >= count;
    $$('.nw-seg__b').forEach(function (b) { var on = b.getAttribute('data-type') === state.type; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    $$('.nw-chips > .nw-chip').forEach(function (c) { var on = c.getAttribute('data-cat') === state.cat; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); c.hidden = !has(c.getAttribute('data-cat')); });
    var inMore = $$('.nw-chips .nw-menu__item').some(function (m) { return m.getAttribute('data-cat') === state.cat; });
    $('.nw-more').classList.toggle('is-on', inMore);
    $('.nw-more__label').textContent = inMore ? nb(state.cat) : 'Ещё';
    $$('.nw-chips .nw-menu__item').forEach(function (m) { m.setAttribute('aria-checked', m.getAttribute('data-cat') === state.cat); m.hidden = !has(m.getAttribute('data-cat')); });
    moreDd.hidden = !$$('.nw-chips .nw-menu__item').some(function (m) { return !m.hidden; });
    $$('.nw-sort .nw-menu__item').forEach(function (m) { var on = m.getAttribute('data-sort') === state.sort; m.setAttribute('aria-checked', on); if (on) $('.nw-sort__label').textContent = m.textContent; });
    renderPeriod();
    $$('.nw-pop').forEach(function (p) { var on = low(p.textContent) === low(state.q.trim()); p.classList.toggle('is-on', on); p.setAttribute('aria-pressed', on); });
    gridFlip(grid, shown.map(node), ready); ready = true; // оставшиеся карточки едут на новые места, новые проявляются
    window.dispatchEvent(new Event('resize')); // proto.js пересчитывает высоту страницы
  }

  function go(p) {
    state.page = p; render();
    var y = grid.getBoundingClientRect().top + scrollY - 120;
    if (window.lenis) window.lenis.scrollTo(y, { duration: .8 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  var set = function (k, v) { state[k] = v; state.page = 1; render(); };

  $$('.nw-seg__b').forEach(function (b) { b.addEventListener('click', function () { state.type = b.getAttribute('data-type'); set('cat', has(state.cat) ? state.cat : ''); }); });
  $$('.nw-chips > .nw-chip').forEach(function (c) { c.addEventListener('click', function () { set('cat', c.getAttribute('data-cat')); }); });

  function closeAll(back) {
    $$('.nw-dd.is-open').forEach(function (o) {
      var b = o.querySelector('button'); o.classList.remove('is-open'); o.querySelector('.nw-menu').hidden = true; b.setAttribute('aria-expanded', 'false');
      if (back) b.focus({ preventScroll: true });
    });
  }
  function dd(root, onPick) {
    var btn = root.querySelector('button'), menu = root.querySelector('.nw-menu');
    btn.addEventListener('click', function () {
      var open = menu.hidden; closeAll();
      if (open) { viewYear = ''; renderPeriod(); root.classList.add('is-open'); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); if (onPick) (menu.querySelector('[aria-checked="true"]:not([hidden])') || rows()[0]).focus({ preventScroll: true }); }
    });
    // список с клавиатуры: стрелки по кругу, Home и End, Enter или пробел выбирают, Tab закрывает
    var rows = function () { return [].filter.call(menu.querySelectorAll('.nw-menu__item'), function (m) { return !m.hidden; }); };
    if (onPick) root.addEventListener('keydown', function (e) {
      var k = e.key;
      if (menu.hidden) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); btn.click(); } return; }
      if (k === 'Tab') { closeAll(true); return; }
      var l = rows(), i = l.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i < 0 ? l.length - 1 : i - 1, Home: 0, End: l.length - 1 }[k];
      if (n === undefined) return;
      e.preventDefault(); l[(n + l.length) % l.length].focus({ preventScroll: true });
    });
    if (onPick) menu.addEventListener('click', function (e) { var it = e.target.closest('.nw-menu__item'); if (!it) return; closeAll(true); onPick(it); });
  }
  document.addEventListener('click', function (e) { if (!e.target.closest('.nw-dd')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(true); });
  dd(moreDd, function (it) { set('cat', it.getAttribute('data-cat')); });
  dd(sortDd, function (it) { set('sort', it.getAttribute('data-sort')); });
  dd(periodDd);

  // период: стрелки листают только годы с публикациями, выбор месяца или года закрывает панель
  function pick(y, m) { closeAll(true); state.year = y; state.month = m; state.page = 1; render(); }
  $$('.nw-pp .nw-arrow').forEach(function (b) { b.addEventListener('click', function () { viewYear = b.getAttribute('data-y'); renderPeriod(); }); });
  $$('.nw-month').forEach(function (b) { b.addEventListener('click', function () { pick(viewYear, b.getAttribute('data-m')); }); });
  $('.nw-pp__all').addEventListener('click', function () { pick(viewYear, ''); });
  $('.nw-pp__reset').addEventListener('click', function () { pick('', ''); });

  // поле по ширине запроса (3965:12395): крестик стоит сразу после слова и очищает только запрос
  function field(v) { if (v !== undefined) input.value = v; fit.textContent = input.value; clear.hidden = !input.value; }
  clear.addEventListener('click', function (e) { e.preventDefault(); clearTimeout(t); field(''); set('q', ''); input.focus({ preventScroll: true }); });
  var t, search = function () { clearTimeout(t); if (state.q !== input.value) set('q', input.value); };
  input.addEventListener('input', function () { field(); clearTimeout(t); t = setTimeout(search, 150); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') search(); });
  $('.nw-search__btn').addEventListener('click', function (e) { e.preventDefault(); search(); input.focus(); });
  // повторный клик по запросу из «Популярного» снимает его
  $$('.nw-pop').forEach(function (p) { p.addEventListener('click', function () { var on = p.classList.contains('is-on'); field(on ? '' : p.textContent); clearTimeout(t); set('q', input.value); }); });
  $('.nw-reset').addEventListener('click', function () { clearTimeout(t); state = fresh(); field(''); render(); });

  pages.addEventListener('click', function (e) { var b = e.target.closest('button[data-p]'); if (b && !b.disabled && +b.getAttribute('data-p') !== state.page) go(+b.getAttribute('data-p')); });
  prev.addEventListener('click', function () { if (state.page > 1) go(state.page - 1); });
  next.addEventListener('click', function () { go(state.page + 1); });

  field(input.value); state.q = input.value; // браузер мог вернуть запрос при перезагрузке
  render();
})();

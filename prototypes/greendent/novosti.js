// Новости и статьи / Список (Figma 2815:17718): тип, темы с «Ещё», год, поиск, «Часто ищут», пагинация по 9.
// Без фильтров пагинация как в макете «1 2 3 … 191» (страницы 4–191 не ведут никуда), с фильтрами только настоящие страницы.
(function () {
  var items = NW_ITEMS, PER = 9, TOTAL = 191, A = 'assets/novosti/nw-';
  var q = new URLSearchParams(location.search);
  var state = { type: q.get('type') || '', cat: '', year: '', q: '', page: 1 };
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var grid = $('.nw-grid'), empty = $('.nw-empty'), pag = $('.nw-pag'), pages = $('.nw-pages'), prev = $('.nw-prev'), next = $('.nw-next');
  var input = $('.nw-search input'), yearDd = $('.nw-year'), moreDd = $('.nw-chips .nw-dd');

  // висячие короткие слова: пробел после русского слова до трёх букв и между числом и словом неразрывный
  var nb = function (s) { return String(s).replace(/(^|[\s ])([А-Яа-яЁё]{1,3}|\d+) /g, '$1$2 ').replace(/(^|[\s ])([А-Яа-яЁё]{1,3}) /g, '$1$2 '); };
  var esc = function (s) { return nb(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var low = function (s) { return String(s).toLowerCase().replace(/ё/g, 'е'); };

  function filtered() {
    var qq = low(state.q.trim());
    return items.filter(function (it) {
      if (state.type && it.type !== state.type) return false;
      if (state.cat && it.cat !== state.cat) return false;
      if (state.year && state.type !== 'article' && it.date.slice(-4) !== state.year) return false;
      if (qq && low(it.title + ' ' + it.text + ' ' + it.cat).indexOf(qq) < 0) return false;
      return true;
    });
  }
  var isClean = function () { return !state.type && !state.cat && !state.year && !state.q.trim(); };

  function card(it) {
    return '<a class="nw-card" href="statya.html" data-type="' + it.type + '" data-cat="' + it.cat + '" data-year="' + it.date.slice(-4) + '">' +
      '<img class="nw-card__photo" src="' + A + it.img + '.webp" alt="" width="424" height="265" loading="lazy">' +
      '<div class="nw-card__body"><div class="nw-card__text"><div class="nw-card__meta"><span class="nw-card__cat l-s">' + esc(it.cat) + '</span><span class="t-s">' + it.date + '</span></div>' +
      '<p class="nw-card__title h-xs">' + esc(it.title) + '</p><p class="nw-card__ex t-s">' + esc(it.text) + '</p></div></div></a>';
  }

  function pageBtn(n) {
    var on = n === state.page;
    return '<button type="button" class="nw-page' + (on ? ' is-on' : '') + '" data-p="' + n + '"' + (on ? ' aria-current="page"' : '') + ' aria-label="Страница ' + n + '">' + n + '</button>';
  }

  function render() {
    var list = filtered(), clean = isClean();
    var count = Math.max(1, Math.ceil(list.length / PER));
    if (state.page > count) state.page = count;
    var shown = list.slice((state.page - 1) * PER, state.page * PER);
    grid.innerHTML = shown.map(card).join('');
    grid.hidden = !shown.length; empty.hidden = !!shown.length; pag.hidden = !shown.length;
    var html = '';
    if (clean) { // как в макете: 1 2 3 … 191
      for (var i = 1; i <= count; i++) html += pageBtn(i);
      html += '<span class="nw-page nw-page--dots" aria-hidden="true">…</span><button type="button" class="nw-page" data-p="' + TOTAL + '" aria-label="Страница ' + TOTAL + '" disabled>' + TOTAL + '</button>';
    } else {
      for (var j = 1; j <= count; j++) html += pageBtn(j);
    }
    pages.innerHTML = html;
    prev.disabled = state.page <= 1;
    next.disabled = state.page >= count;
    // переключатель типа, год скрыт у статей (у статей на проде нет архива по годам)
    $$('.nw-seg__b').forEach(function (b) { var on = b.getAttribute('data-type') === state.type; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    yearDd.hidden = state.type === 'article';
    $$('.nw-chips > .nw-chip').forEach(function (c) { var on = c.getAttribute('data-cat') === state.cat; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    var inMore = $$('.nw-chips .nw-menu__item').some(function (m) { return m.getAttribute('data-cat') === state.cat; });
    $('.nw-more').classList.toggle('is-on', inMore);
    $('.nw-more__label').textContent = inMore ? state.cat : 'Ещё';
    $$('.nw-chips .nw-menu__item').forEach(function (m) { m.setAttribute('aria-checked', m.getAttribute('data-cat') === state.cat); });
    $$('.nw-year .nw-menu__item').forEach(function (m) { m.setAttribute('aria-checked', m.getAttribute('data-year') === state.year); });
    $('.nw-year__label').textContent = state.year ? state.year + '\u00a0год' : 'Все\u00a0время';
    $$('.nw-pop').forEach(function (p) { p.classList.toggle('is-on', !!state.q && low(p.getAttribute('data-q')) === low(state.q)); });
    window.dispatchEvent(new Event('resize')); // proto.js пересчитывает высоту страницы
  }

  function go(p) {
    state.page = p; render();
    var y = grid.getBoundingClientRect().top + scrollY - 120;
    if (window.lenis) window.lenis.scrollTo(y, { duration: .8 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  var set = function (k, v) { state[k] = v; state.page = 1; render(); };

  $$('.nw-seg__b').forEach(function (b) { b.addEventListener('click', function () { set('type', b.getAttribute('data-type')); }); });
  $$('.nw-chips > .nw-chip').forEach(function (c) { c.addEventListener('click', function () { set('cat', c.getAttribute('data-cat')); }); });

  function dd(root, onPick) {
    var btn = root.querySelector('button'), menu = root.querySelector('.nw-menu');
    var close = function () { root.classList.remove('is-open'); menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function (e) {
      e.stopPropagation(); var open = menu.hidden;
      $$('.nw-dd').forEach(function (o) { o.classList.remove('is-open'); o.querySelector('.nw-menu').hidden = true; });
      if (open) { root.classList.add('is-open'); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
    });
    menu.addEventListener('click', function (e) { var it = e.target.closest('.nw-menu__item'); if (!it) return; onPick(it); close(); });
    document.addEventListener('click', function (e) { if (!root.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  dd(moreDd, function (it) { set('cat', it.getAttribute('data-cat')); });
  dd(yearDd, function (it) { set('year', it.getAttribute('data-year')); });

  var t;
  input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { set('q', input.value); }, 150); });
  $$('.nw-pop').forEach(function (p) { p.addEventListener('click', function () { input.value = p.textContent; set('q', p.getAttribute('data-q')); }); });
  $('.nw-reset').addEventListener('click', function () { state = { type: '', cat: '', year: '', q: '', page: 1 }; input.value = ''; render(); });

  pages.addEventListener('click', function (e) { var b = e.target.closest('button[data-p]'); if (b && !b.disabled && +b.getAttribute('data-p') !== state.page) go(+b.getAttribute('data-p')); });
  prev.addEventListener('click', function () { if (state.page > 1) go(state.page - 1); });
  next.addEventListener('click', function () { go(state.page + 1); });

  render();
})();

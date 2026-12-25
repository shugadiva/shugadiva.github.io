// Проекты / Список / 1440 (Figma 2815:19191): фильтры (город, тип объекта, тип работ, специализация, год), сортировка, пагинация по 9 со стрелками, без «Показать ещё».
// Данные PR_ITEMS в proekty-data.js. Карточка ведёт на proekt.html. Приём тот же, что в akcii.js: состояние в объекте, рендер сетки целиком, перерасчёт высоты через resize.
(function () {
  var items = PR_ITEMS, PER = 9, A = 'assets/proekty/';
  var TYPES = ['Клиники', 'Диагностика', 'Медцентры'];
  var OBJ = { 'Клиники': 'Клиника', 'Диагностика': 'Диагностика', 'Медцентры': 'Медцентр' };
  var WORK = ['Под ключ', 'Поставка', 'Монтаж', 'Лицензирование'];
  var OPTS = {
    year: [['Любой', null], ['2026', 2026], ['2025', 2025], ['2024', 2024], ['2023 и раньше', 2023]]
  };
  var SPEC = ['Кабинет рентгена', 'Исследования', 'Стерилизация', 'Лечение'];
  var state = { city: null, type: null, work: null, spec: null, year: null, sort: 'new', page: 1 };
  items.forEach(function (it, i) { it.k = i; });

  var nb = function (s) { return String(s).replace(/(^|[\s ])([А-Яа-яЁё]{1,3}) /g, '$1$2 ').replace(/(^|[\s ])([А-Яа-яЁё]{1,3}) /g, '$1$2 ').replace(/(\d) (?=[а-я])/g, '$1 '); };
  var esc = function (s) { return nb(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var plural = function (n, one, few, many) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };

  // проверка одного фильтра; skip = какой фильтр не учитывать (для счётчиков в его же чипах)
  var tests = {
    city: function (it, v) { return it.c === v; },
    type: function (it, v) { return it.type === v; },
    year: function (it, v) { return v === 2023 ? it.y <= 2023 : it.y === v; },
    work: function (it, v) { return it.w.toLowerCase().indexOf(v.toLowerCase()) >= 0; },
    spec: function (it, v) { return it.s.indexOf(v) >= 0; }
  };
  function match(it, skip) {
    for (var f in tests) if (f !== skip && state[f] !== null && !tests[f](it, state[f])) return false;
    return true;
  }
  function list() {
    var l = items.filter(function (it) { return match(it); });
    var by = { new: function (a, b) { return a.k - b.k; }, old: function (a, b) { return a.y - b.y || b.k - a.k; } }[state.sort];
    return l.sort(by);
  }
  function count(f, v) { var o = state[f]; state[f] = v; var n = items.filter(function (it) { return match(it); }).length; state[f] = o; return n; }

  function card(it) {
    var desc = it.c + ', ' + it.y;
    var photo = it.img
      ? '<div class="pr-card__photo"><img src="' + A + 'p-' + it.img + '.webp?v=3" alt="" width="312" height="224" loading="lazy"></div>'
      : '<div class="pr-card__photo pr-card__photo--empty" data-name="photo / placeholder"><img src="' + A + 'icon-clinic.svg" alt="" width="48" height="48"></div>';
    return '<a class="pr-card" href="proekt.html" data-name="Clinic card"' + (it.id ? ' data-node-id="' + it.id + '"' : '') + '>' + photo +
      '<div class="pr-card__body"><div class="pr-card__text"><h3 class="pr-card__title h-s">' + esc(it.t) + '</h3><p class="pr-card__desc t-m">' + esc(desc) + '</p></div>' +
      '<dl class="pr-card__details t-m" data-name="stack / details"><div class="pr-card__row"><dt>Тип&nbsp;объекта</dt><dd>' + esc(OBJ[it.type]) + '</dd></div>' +
      '<div class="pr-card__row"><dt>Состав работ</dt><dd>' + esc(it.w) + '</dd></div></dl></div></a>';
  }

  var grid = document.querySelector('.pr-grid'), pages = document.querySelector('.pr-pages'), pag = document.querySelector('.pr-pag');
  var prev = document.querySelector('.pr-prev'), next = document.querySelector('.pr-next');
  var counter = document.querySelector('.pr-counter'), reset = document.querySelector('.pr-reset');

  // номера страниц: края всегда видны, вокруг текущей по одной, разрывы «…» (в кадре 1 2 3 … N)
  function pageNums(cur, total) {
    if (total <= 7) return Array.from({ length: total }, function (_, i) { return i + 1; });
    var s = Math.max(2, cur - 1), e = Math.min(total - 1, cur + 1);
    if (cur <= 2) e = 3; if (cur >= total - 1) s = total - 2;
    var out = [1]; if (s > 2) out.push('…');
    for (var i = s; i <= e; i++) out.push(i);
    if (e < total - 1) out.push('…'); out.push(total);
    return out;
  }

  // узлы карточек переиспользуются: фото не мигают, grid-flip.js двигает оставшиеся на новые места
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), nodes = {};
  function node(it) {
    if (nodes[it.k]) return nodes[it.k];
    var t = document.createElement('template'); t.innerHTML = card(it); return nodes[it.k] = t.content.firstChild;
  }
  var EMPTY = '<div class="pr-empty"><p class="t-m">По&nbsp;этим фильтрам проектов нет</p><button type="button" class="pr-chip l-s pr-empty-reset">Сбросить фильтры</button></div>';

  function render(anim) {
    var l = list(), total = Math.max(1, Math.ceil(l.length / PER));
    state.page = Math.min(state.page, total);
    var part = l.slice((state.page - 1) * PER, state.page * PER);
    gridFlip(grid, l.length ? part.map(node) : EMPTY, anim);
    counter.textContent = nb('Найдено ' + l.length + ' ' + plural(l.length, 'проект', 'проекта', 'проектов'));
    pag.hidden = total < 2;
    pages.innerHTML = pageNums(state.page, total).map(function (p) {
      if (p === '…') return '<span class="pr-page pr-page--gap l-s" aria-hidden="true">…</span>';
      var on = p === state.page;
      return '<button type="button" class="pr-page l-s' + (on ? ' is-on' : '') + '"' + (on ? ' aria-current="page"' : '') + ' data-page="' + p + '" aria-label="Страница ' + p + '">' + p + '</button>';
    }).join('');
    prev.disabled = state.page <= 1; next.disabled = state.page >= total; pag.dataset.total = total;
    chipsSync();
    relayout();
  }
  function relayout() { window.dispatchEvent(new Event('resize')); }
  function toList() {
    var t = document.querySelector('.pr-catalog'), y = (window.pageYOf ? window.pageYOf(t) : t.getBoundingClientRect().top + scrollY) - 120;
    if (window.lenis) window.lenis.scrollTo(y, { duration: .8 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  // чипы: «Все»/«Любой» = null; счётчики пересчитываются с учётом остальных фильтров
  var rows = {};
  [].slice.call(document.querySelectorAll('.pr-chips')).forEach(function (r) { rows[r.dataset.f] = r; });
  function chip(f, v, label, n) {
    return '<button type="button" class="pr-chip l-s" data-f="' + f + '" data-v="' + (v === null ? '' : v) + '" aria-pressed="false">' + label + (n === undefined ? '' : '<span class="pr-chip__n">' + n + '</span>') + '</button>';
  }
  function chipsBuild() {
    rows.type.innerHTML = chip('type', null, 'Все') + TYPES.map(function (t) { return chip('type', t, t, 0); }).join('');
    rows.work.innerHTML = chip('work', null, 'Все') + WORK.map(function (t) { return chip('work', t, nb(t)); }).join('');
    rows.spec.innerHTML = chip('spec', null, 'Все') + SPEC.map(function (t) { return chip('spec', t, nb(t)); }).join('');
    // год: выпадашка select / Любой (2898:3686)
    [].slice.call(document.querySelectorAll('.pr-dd--opt')).forEach(function (d) {
      var f = d.dataset.f, lab = d.parentNode.querySelector('.pr-group__title').id;
      d.innerHTML = '<button type="button" class="pr-select l-s" aria-haspopup="menu" aria-expanded="false" aria-labelledby="' + lab + ' pr-' + f + '-v"><span id="pr-' + f + '-v">' + OPTS[f][0][0] + '</span><img src="assets/proekty/chevron.svg" alt="" width="16" height="16"></button>' +
        '<div class="pr-menu pr-opt-menu" role="menu">' + OPTS[f].map(function (o) {
          return '<button type="button" class="pr-menu__item l-s" role="menuitemradio" aria-checked="false" data-of="' + f + '" data-ov="' + (o[1] === null ? '' : o[1]) + '">' + nb(o[0]) + '<span class="pr-chip__n"></span></button>';
        }).join('') + '</div>';
    });
  }
  function val(b) { var v = b.dataset.v; if (v === '') return null; return v; }
  function optSync() {
    [].slice.call(document.querySelectorAll('[data-of]')).forEach(function (b) {
      var f = b.dataset.of, v = b.dataset.ov === '' ? null : +b.dataset.ov, on = state[f] === v, c = count(f, v);
      b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on);
      b.querySelector('.pr-chip__n').textContent = c; b.hidden = !on && c === 0;
      if (on) document.getElementById('pr-' + f + '-v').textContent = b.firstChild.textContent;
    });
  }
  function chipsSync() {
    [].slice.call(document.querySelectorAll('.pr-chip[data-f]')).forEach(function (b) {
      var f = b.dataset.f, v = val(b), on = state[f] === v;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
      var n = b.querySelector('.pr-chip__n'), c = count(f, v);
      if (n) n.textContent = c;
      b.disabled = !on && c === 0;
    });
    optSync(); citySync();
    reset.disabled = state.city === null && state.type === null && state.work === null && state.spec === null && state.year === null;
  }
  function set(f, v) { state[f] = v; state.page = 1; render(true); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.pr-chip[data-f]'); if (b && !b.disabled) set(b.dataset.f, val(b));
    if (e.target.closest('.pr-empty-reset')) resetAll();
    var o = e.target.closest('[data-of]'); if (o) { var dd = o.closest('.pr-dd'); closeAll(); dd.querySelector('.pr-select').focus({ preventScroll: true }); set(o.dataset.of, o.dataset.ov === '' ? null : +o.dataset.ov); }
  });
  function resetAll() { state.city = state.type = state.work = state.spec = state.year = null; state.page = 1; render(true); }
  reset.addEventListener('click', resetAll);

  // выпадашки: город и сортировка (как «Ещё» и сортировка в акциях)
  function closeAll(except) {
    [].slice.call(document.querySelectorAll('.pr-dd.is-open')).forEach(function (d) {
      if (d === except) return; d.classList.remove('is-open'); d.querySelector('[aria-expanded]').setAttribute('aria-expanded', 'false');
    });
  }
  chipsBuild();
  [].slice.call(document.querySelectorAll('.pr-dd')).forEach(function (d) {
    var t = d.querySelector('[aria-expanded]');
    t.addEventListener('click', function (e) {
      e.stopPropagation(); var open = !d.classList.contains('is-open'); closeAll(d);
      d.classList.toggle('is-open', open); t.setAttribute('aria-expanded', open);
      if (open) { var f = d.querySelector('.pr-menu__item.is-on') || d.querySelector('.pr-menu__item'); f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest' }); }
    });
    d.addEventListener('keydown', function (e) {
      var its = [].slice.call(d.querySelectorAll('.pr-menu__item')), i = its.indexOf(document.activeElement);
      if (e.key === 'Escape') { closeAll(); t.focus(); }
      else if (e.key === 'ArrowDown' && i >= 0) { e.preventDefault(); its[(i + 1) % its.length].focus(); }
      else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.pr-dd')) closeAll(); });

  // город: меню со всеми городами и числом проектов, по убыванию
  var cityMenu = document.querySelector('.pr-city-menu'), cityBtn = document.querySelector('.pr-dd--city .pr-select'), cityVal = document.getElementById('pr-city-v');
  var CITY_LIST = (function () { var m = {}; items.forEach(function (it) { m[it.c] = (m[it.c] || 0) + 1; }); return Object.keys(m).sort(function (a, b) { return m[b] - m[a] || a.localeCompare(b, 'ru'); }); })();
  function citySync() {
    cityVal.textContent = state.city || 'Все города';
    cityBtn.classList.toggle('is-set', state.city !== null);
    cityMenu.innerHTML = '<button type="button" class="pr-menu__item l-s' + (state.city === null ? ' is-on' : '') + '" role="menuitemradio" aria-checked="' + (state.city === null) + '" data-city="">Все города<span class="pr-chip__n">' + count('city', null) + '</span></button>' +
      CITY_LIST.map(function (c) {
        var n = count('city', c), on = state.city === c; if (!n && !on) return '';
        return '<button type="button" class="pr-menu__item l-s' + (on ? ' is-on' : '') + '" role="menuitemradio" aria-checked="' + on + '" data-city="' + c + '">' + c + '<span class="pr-chip__n">' + n + '</span></button>';
      }).join('');
  }
  cityMenu.addEventListener('click', function (e) {
    var b = e.target.closest('[data-city]'); if (!b) return;
    closeAll(); cityBtn.focus({ preventScroll: true }); set('city', b.dataset.city || null);
  });

  var sortBtn = document.querySelector('.pr-sort');
  document.querySelector('.pr-sort-menu').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sort]'); if (!b) return;
    state.sort = b.dataset.sort; state.page = 1;
    [].slice.call(this.children).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
    sortBtn.querySelector('.pr-sort__label').textContent = b.textContent;
    closeAll(); sortBtn.focus({ preventScroll: true }); render(true);
  });

  pages.addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]'); if (!b || +b.dataset.page === state.page) return;
    state.page = +b.dataset.page; render(true); toList();
  });
  function step(d) { var t = +pag.dataset.total, p = state.page + d; if (p < 1 || p > t) return; state.page = p; render(true); toList(); }
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });

  // карта статична: города из карточек проектов (кадр 2815:21312, координаты от левого верха card / Map 824×460), без ссылок и нажатий.
  // Точки загораются по очереди, от Москвы к дальним, один раз, потом плавно мигают ореолы (proekty.css, pr-blink)
  var CITY_PTS = [
    ['Москва', 308, 112, 36, 'main', 342, 96],
    ['Казань', 392, 205, 22, 'R', 416, 208], ['Уфа', 434, 265, 22, 'R', 457, 268], ['Воронеж', 267, 177, 22, 'L', 209, 180],
    ['Анапа', 155, 234, 22, 'L', 114, 237], ['Заречный', 330, 209, 22, 'L', 266, 212], ['п. Элитный', 685, 383, 22, 'L', 615, 386]
  ];
  var ORDER = CITY_PTS.slice().sort(function (a, b) { var r = function (p) { return Math.hypot(p[1] - 308, p[2] - 112); }; return r(a) - r(b); });
  var map = document.querySelector('.pr-map');
  map.querySelector('.pr-map__cities').innerHTML = CITY_PTS.map(function (p) {
    var dot = p[3] === 36 ? 12 : 9, off = (p[3] - dot) / 2, main = p[4] === 'main';
    return '<span class="pr-city' + (main ? ' pr-city--main' : '') + '" style="left:0;top:0;--i:' + ORDER.indexOf(p) + '">' +
      (main ? '<span class="pr-city__pulse" data-node-id="3990:3785" style="left:' + (p[1] - 14) + 'px;top:' + (p[2] - 14) + 'px"></span>' : '') +
      '<span class="pr-city__halo" style="left:' + p[1] + 'px;top:' + p[2] + 'px;width:' + p[3] + 'px;height:' + p[3] + 'px"></span>' +
      '<span class="pr-city__dot" style="left:' + (p[1] + off) + 'px;top:' + (p[2] + off) + 'px;width:' + dot + 'px;height:' + dot + 'px"></span>' +
      '<span class="' + (main ? 'pr-city__pill' : 'pr-city__label') + ' l-s" style="left:' + p[5] + 'px;top:' + p[6] + 'px">' + p[0] + '</span></span>';
  }).join('');
  if (!calm.matches) map.classList.add('is-lit');

  // шапка: тёмная подложка, когда низ пилюли (16 + 68) уходит с тёмного hero на светлую секцию с y 672
  var nav = document.querySelector('.nav-layer .gh');
  function navSolid() { if (nav) nav.classList.toggle('is-solid', scrollY > 672 - 84 - 24); }
  addEventListener('scroll', navSolid, { passive: true }); addEventListener('resize', navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);

  render(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();

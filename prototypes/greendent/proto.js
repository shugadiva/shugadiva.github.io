// Прототип главной GreenDent (Home / 1440): плавный скролл, масштаб, лента брендов, карусель акций, «О нас», форма заявки
(function () {
  var W = 1440, page = document.querySelector('.page');
  // страница макета 1440 масштабируется под ширину окна целиком, и вверх, и вниз
  var z = 1;

  // плавный скролл: Lenis двигает обычный скролл окна, поэтому scroll-события, сборка ряда «О нас»
  // и IntersectionObserver работают как есть; при reduced motion не включаем
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (window.Lenis && !(rm && rm.matches)) {
    var lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    window.lenis = lenis;
    // якоря внутри страницы тоже плавно (цель внутри масштабированной .page, Lenis берёт её реальный прямоугольник)
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1), el = id && document.getElementById(id);
      if (!el) return;
      e.preventDefault(); lenis.scrollTo(window.pageYOf ? window.pageYOf(el) : el);
    });
  }
  // высота страницы берётся с самой .page (концепт 3675 плюс блок «О нас»), а не зашита числом
  // от 1220 и шире страница «резиновая», поля как у aveira.framer.ai (07.12): страница = min(окно, 1440), поле
  // max(16, (страница − 1360) / 2 + 16): 16 на 1280, 56 на 1440; контент = страница − 2 поля (1248…1328), выше 1440 по центру,
  // фоны секций до краёв окна (--bleed). Ряды контента тянутся пропорционально (markFluid), без масштаба. Уже 1220 раскладка 1220 в масштабе.
  // уже FLUID_MIN раскладка не перестраивается дальше: берётся раскладка ширины FLUID_MIN (поле 16) и уменьшается масштабом,
  // поэтому поле на стыке не прыгает (16 × масштаб). 1220 найдено замером 07.12: на 1210 заголовок «Собственный диагностический центр»
  // заходит в паддинг карточки, около 1190 переполняются форма заявки и ряд Услуг (720 + 408)
  var root = document.documentElement, FLUID_MIN = 1220;
  // data-adaptive на .page (О компании, 18.12): уже ADAPT_MAX страница не масштабируется, а перестраивается своими стилями
  // (.is-narrow до 1000, .is-phone до 640), поле 32 и 16. На остальных страницах ничего не меняется
  var adaptive = page.hasAttribute('data-adaptive'), ADAPT_MAX = 1000;
  // 24.12: шапка с «Сравнением» и подвал без «Вакансий» (макет Главной 2359:3751), на всех страницах, кроме «О компании».
  // В index и kontakty это уже в разметке, на остальных страницах правим здесь, до замеров шапки
  if (!adaptive) {
    root.classList.add('gh-v2');
    var fav = document.querySelector('.gh__icon[aria-label="Избранное"]');
    if (fav && !document.querySelector('.gh__icon[aria-label="Сравнение"]')) {
      var cmp = fav.cloneNode(true); cmp.setAttribute('aria-label', 'Сравнение');
      cmp.querySelector('img').src = 'assets/home/header-icon-compare.svg?v=1'; fav.before(cmp);
    }
    [].slice.call(document.querySelectorAll('.bt__col li')).forEach(function (li) { if (li.textContent.trim() === 'Вакансии') li.remove(); });
    pressable();
  }
  // Нажатие кнопок: press · scale · 1 → 0.98 · 80 мс · easing/standard, обратно 150 мс. Через WAAPI, поэтому не спорит
  // с transform и transition самих кнопок. Чтобы выключить у элемента: data-press="off"
  function pressable() {
    if (rm && rm.matches || !document.body.animate) return;
    var SEL = 'button, [role="button"], .js-lead-open, .loc-btn, a[class*="btn"], a[class*="__button"], a[data-name^="Button"], a[data-name^="button"], .gh__icon', cur = null;
    var EASE = 'cubic-bezier(.2,0,0,1)';
    document.addEventListener('pointerdown', function (e) {
      var b = e.button === 0 && e.target.closest && e.target.closest(SEL);
      if (!b || b.disabled || b.matches('.loc-card__pick, [role="combobox"], [data-press="off"]') || b.closest('.pnav')) return;
      cur = b; b._press = b.animate([{ scale: 1 }, { scale: .98 }], { duration: 80, easing: EASE, fill: 'forwards' });
    });
    var up = function () {
      if (!cur) return; var b = cur, a = b._press; cur = null;
      b.animate([{ scale: .98 }, { scale: 1 }], { duration: 150, easing: EASE }); a.cancel();
    };
    ['pointerup', 'pointercancel', 'dragstart', 'blur'].forEach(function (n) { addEventListener(n, up); });
  }
  function fit() {
    var cw = root.clientWidth, narrow = adaptive && cw < ADAPT_MAX, phone = narrow && cw < 640, small = cw < FLUID_MIN && !narrow, fluid = true;
    var pw = small ? FLUID_MIN : Math.min(cw, W), gx = Math.max(16, Math.round((pw - 1360) / 2 + 16)), off = small ? 0 : Math.round((cw - pw) / 2);
    if (narrow) { pw = cw; gx = phone ? 16 : 32; off = 0; }
    if (adaptive) { root.classList.toggle('is-narrow', narrow); root.classList.toggle('is-phone', phone); }
    z = small ? cw / FLUID_MIN : 1;
    root.classList.toggle('is-wide', fluid);
    root.classList.toggle('is-fluid', fluid);
    root.style.setProperty('--bleed', off + 'px');
    root.style.setProperty('--pw', pw + 'px');
    root.style.setProperty('--gx', gx + 'px');
    root.style.setProperty('--cw', (pw - 2 * gx) + 'px');
    root.style.setProperty('--D', (pw - 2 * gx - 1240) + 'px');
    root.style.setProperty('--P', (pw - W) + 'px');
    var hb = 'assets/home/hero-bg-v3' + (fluid ? '-wide' : '') + '.svg'; // 11.12: фон v2 bg 2359:3753 (1440×942)
    if (heroBg && heroBg.getAttribute('src') !== hb) heroBg.setAttribute('src', hb);
    heroSize(small);
    page.style.transform = small ? 'scale(' + z + ')' : 'translateX(' + off + 'px)';
    document.body.style.height = (page.offsetHeight * z) + 'px';
    jointsSize(small);
    if (navLayer) navLayer.style.transform = small ? 'scale(' + z + ')' : 'translateX(' + off + 'px)';
    if (window.fluidSync) window.fluidSync();
    navSync();
    if (window.aboutSync) window.aboutSync();
  }
  // шапка header G 2611:2008 (v2) закреплена сверху. Внутри .page с transform position: fixed не работает,
  // поэтому пилюля переезжает в свой фиксированный слой с тем же масштабом, а на её месте остаётся пустая рамка того же размера
  var navLayer = null, nav = document.querySelector('header.gh--hero'), NAV_X = 0, NAV_Y = 0, NAV_H = 0, NAV_TOP = 16, HERO_END = 800;
  if (nav) {
    var r0 = nav.getBoundingClientRect(), pr = page.getBoundingClientRect(), z0 = pr.width / W;
    NAV_X = (r0.left - pr.left) / z0; NAV_Y = (r0.top - pr.top) / z0; NAV_H = r0.height / z0;
    var slot = document.createElement('div'); slot.className = 'nav-slot';
    slot.style.width = r0.width / z0 + 'px'; slot.style.height = NAV_H + 'px';
    nav.replaceWith(slot);
    navLayer = document.createElement('div'); navLayer.className = 'nav-layer';
    navLayer.appendChild(nav); document.body.appendChild(navLayer);
    nav.style.left = NAV_X + 'px'; nav.style.width = r0.width / z0 + 'px';
    var hero = document.querySelector('[data-node-id="2031:176"]'); if (hero) HERO_END = hero.offsetHeight;
  }
  function navSync() {
    if (!navLayer) return;
    var y = scrollY / z, top = Math.max(NAV_TOP, NAV_Y - y);
    nav.style.transform = 'translateY(' + top + 'px)';
    // ушла с тёмного героя: тёмная стеклянная подложка, иначе светлый текст пропадает на светлых секциях
    nav.classList.toggle('is-solid', y + top + NAV_H > HERO_END - 24);
  }
  window.navSync = navSync;
  addEventListener('scroll', navSync, { passive: true });

  // #38 (тред Марины 38, 08.12; выбран вариант A «один хиро»): hero на всю высоту окна, шапка входит в неё; меньше 798
  // (высота v2 2359:3752) не бывает, чтобы на низком экране ничего не резалось. Прибавка E = высота − 798 не уходит в поля:
  // аппарат (фото 2031:273, свечение 2031:274, скрим 2041:1007) растёт в k раз, k = зона контента / 510 (510 это
  // row / Hero content 2031:258 в v2), не больше HERO_KMAX; Features 2031:276 расходятся по дуге (по y в k раз, по x не больше
  // HERO_KX, места справа мало), сами пункты не растут. Всё вместе съезжает на E/2, H1 растёт по --hero-h1-* (proto.css).
  // Уже FLUID_MIN (масштаб, телефон) hero как в макете и без закрепления. ?hero=peek: вариант B (край Promo 120 px), для сравнения.
  var HERO_MIN = 798, HERO_ZONE = 510, HERO_KMAX = 1.25, HERO_KX = 1.18,
    heroEl = document.querySelector('[data-node-id="2031:176"]'), heroSec = heroEl && heroEl.parentElement, heroH = HERO_MIN,
    HERO_PEEK = /[?&]hero=peek\b/.test(location.search) ? 120 : 0, HERO_FIXED = 900, HERO_VMIN = 720, HERO_VMAX = 1200,
    HERO_KMIN = .85; // ниже 798 аппарат и дуга чуть сжимаются, иначе аппарат заходит на заголовок (1280×720)
  function heroSize(small) {
    if (!heroSec) return;
    // 08.12 (Диана, эталон 2666:8500): hero 900, как v2 2359:3752.
    // 09.12 (правка Марины №5, решение Дианы): hero на всю высоту окна, на первом экране только он, Promo наезжает снизу
    // (стык Hero → Promo ниже). Не ниже HERO_VMIN (1280×720), не выше HERO_VMAX. Уже FLUID_MIN (масштаб) как раньше, 900.
    heroH = small ? HERO_FIXED : Math.max(HERO_VMIN, Math.min(HERO_VMAX, Math.round(innerHeight / z)));
    var E = heroH - HERO_MIN, k = Math.max(HERO_KMIN, Math.min(HERO_KMAX, (HERO_ZONE + E) / HERO_ZONE)), kx = Math.min(k, HERO_KX);
    heroSec.style.setProperty('--hero-h', heroH + 'px');
    heroSec.style.setProperty('--hero-dy', (E / 2) + 'px');
    heroSec.style.setProperty('--hero-k', k.toFixed(4));
    heroSec.style.setProperty('--hero-kx', kx.toFixed(4));
    // 11.12 (Диана: «интервал шапка → H1 не тот»): выше 900 контент, аппарат и дуга Features стоят как на 900 (v2 2359:3752,
    // H1 в 48 от шапки), прибавка уходит вниз, к ленте брендов. --hero-*c = значения, ограниченные точкой 900.
    var Ec = Math.min(E, HERO_FIXED - HERO_MIN), kc = Math.max(HERO_KMIN, Math.min(HERO_KMAX, (HERO_ZONE + Ec) / HERO_ZONE));
    heroSec.style.setProperty('--hero-dyc', (Ec / 2) + 'px');
    heroSec.style.setProperty('--hero-kc', kc.toFixed(4));
    heroSec.style.setProperty('--hero-kxc', Math.min(kc, HERO_KX).toFixed(4));
    heroSec.classList.add('hero-sec');
    HERO_END = heroH;
  }

  // Наезд панелей (Диана 08.12: «такой приём должен быть и на других похожих местах с блоками»). На каждом стыке, где следующая
  // секция начинается панелью со скруглением 40, предыдущая секция закрепляется, а панель выезжает снизу и накрывает её.
  // Секция ниже экрана закрепляется хвостом: стоит, пока её низ у низа окна (весь контент уже прочитан); секция ниже окна
  // закрепляется верхом. Закрепление длится, пока верх панели не дойдёт до верха окна. Ниже нижнего края панели предыдущая
  // секция срезается clip-path, чтобы не просвечивать под следующими. Длину страницы не меняем: это наезд, а не лишняя прокрутка.
  // CSS sticky в .page не работает (transform и overflow hidden), считаем сами в том же кадре, что и прокрутка Lenis.
  // Стыки по v2: Hero → Promo 2359:3816, Каталог → Услуги 2359:3846, Услуги → Проекты 2570:1845, Подписка → Нижняя волна 2359:3969,
  // Каталог → Услуги, Услуги → Проекты и Подписка → Нижняя волна сняты 08.12 (Диана: обычный скролл, без выезда; остался только Hero → Promo). Нижняя волна → Подвал 2359:4040 снят 08.12: подвал без скругления, свет панели и подвала одним полем (низ Бэмби). Promo → Каталог не стык (одна подложка), «О нас» не трогаем (своё закрепление).
  var secOf = function (sel) { var e = document.querySelector(sel); while (e && e.parentElement !== page) e = e.parentElement; return e; };
  var JOINTS = [['[data-node-id="2031:176"]', '#promo']].map(function (p) {
      return { prev: secOf(p[0]), next: secOf(p[1]) };
    }).filter(function (j) { return j.prev && j.next && j.prev.nextElementSibling === j.next; });
  [].slice.call(page.children).forEach(function (s, i) { s.style.zIndex = i + 1; });
  var jointsOn = false;
  function jointsSize(small) {
    jointsOn = !small && !(rm && rm.matches);
    JOINTS.forEach(function (j) { j.prev.classList.toggle('is-pinned-prev', jointsOn); });
    jointsPin();
  }
  function jointsPin() {
    var y = scrollY / z, vh = innerHeight / z;
    JOINTS.forEach(function (j) {
      var p = j.prev, t = 0;
      if (jointsOn) {
        var top = p.offsetTop, H = p.offsetHeight, start = top + Math.max(0, H - vh), end = top + H;
        t = Math.max(0, Math.min(end - start, y - start));
      }
      p._pin = t;
      if (!t) { p.style.transform = ''; p.style.clipPath = ''; return; }
      p.style.transform = 'translate3d(0,' + t + 'px,0)';
      // −200 оставляет то, что выходит за низ секции (фон hero 840) под скруглениями панели
      p.style.clipPath = 'inset(-3000px -3000px ' + Math.max(-200, t - j.next.offsetHeight) + 'px -3000px)';
    });
  }
  window.pageYOf = function (el) { // y цели без сдвига закреплённой секции (для якорей)
    var s = el; while (s && s.parentElement !== page) s = s.parentElement;
    return el.getBoundingClientRect().top + scrollY - ((s && s._pin) || 0) * z;
  };
  addEventListener('scroll', jointsPin, { passive: true });
  if (window.lenis) window.lenis.on('scroll', jointsPin);
  if (rm && rm.addEventListener) rm.addEventListener('change', fit);

  // слои во всю ширину макета (x 0, ширина 1440): фон получает продолжение ::before, обрезка по x снимается, картинка растягивается
  var heroBg = null;
  (function markBleed() {
    var pr = page.getBoundingClientRect(), k = pr.width / W;
    [page].concat([].slice.call(page.querySelectorAll('*'))).forEach(function (el) {
      if (el.closest('.nav-layer, .bt-sec, .ok-sec, .rec, .kt-sec')) return; // низ bottom.css сам тянет фон до краёв окна
      var r = el.getBoundingClientRect(), L = (r.left - pr.left) / k, w = r.width / k;
      if (Math.abs(L) > 1 || Math.abs(w - W) > 1) return;
      var cs = getComputedStyle(el);
      // картинки во всю ширину не тянем (у свечения «О нас» прозрачные края); фон героя меняется на версию без обрезки по 1440
      if (el.tagName === 'IMG') { if (/hero-bg-v3\.svg/.test(el.src)) { el.classList.add('bleed-hero'); heroBg = el; } return; }
      if (cs.backgroundImage !== 'none' || cs.backgroundColor !== 'rgba(0, 0, 0, 0)')
        // пустой абсолютный слой (затемнение героя с размытием) расширяем сам, у секции с контентом фон продолжает ::before
        el.classList.add(cs.position === 'absolute' && !el.children.length ? 'bleed-abs' : 'bleed');
      if (cs.overflowX !== 'visible') el.classList.add('bleed-clip');
    });
  })();
  // «резиновая» раскладка: один раз меряем макет 1440 и метим узлы CSS-переменными; правила действуют только под .is-fluid,
  // поэтому уже 1280 вёрстка остаётся байт в байт прежней. Доля ширины узла в прибавке контента D хранится в --fs.
  (function markFluid() {
    var pr = page.getBoundingClientRect(), k = pr.width / W;
    var box = function (el) { var r = el.getBoundingClientRect(); return { l: (r.left - pr.left) / k, w: r.width / k }; };
    var near = function (a, b) { return Math.abs(a - b) < 1.5; };
    var skip = function (el) { return el.closest('.about, .contacts__block, .sv2, .cl2, .rv2, .gh, .sub2, .bt-sec, .ok-sec, .rec, .kt-sec') || el.closest('svg') || el.tagName === 'IMG' && !el.closest('[data-name]'); };
    var all = [page].concat([].slice.call(page.querySelectorAll('*'))).concat(nav ? [nav].concat([].slice.call(nav.querySelectorAll('*'))) : []);
    var B = new Map(); all.forEach(function (el) { if (!(el instanceof SVGElement)) B.set(el, box(el)); });
    if (nav) B.set(nav, { l: NAV_X, w: parseFloat(nav.style.width) });
    var mark = function (el, prop, val) { el.classList.add('fx'); el.style.setProperty('--fx-' + prop, val); };
    // 1) слои шириной страницы
    all.forEach(function (el) {
      var b = B.get(el); if (!b || skip(el)) return;
      // слой с продолжением фона (bleed-abs) уже шириной страница + 2 × bleed, второй ширины ему не даём
      if (near(b.l, 0) && near(b.w, W) && el.tagName !== 'IMG' && !el.classList.contains('bleed-abs')) mark(el, 'w', 'var(--pw)');
      var cs = getComputedStyle(el);
      if (near(b.w, W) && near(parseFloat(cs.paddingLeft), 100) && near(parseFloat(cs.paddingRight), 100)) el.classList.add('fx-px');
    });
    // 2) от узлов шириной контента вниз: доля s от D
    var grow = function (el, s) {
      var cs = getComputedStyle(el), b = B.get(el); if (!b) return;
      var kids = [].slice.call(el.children).filter(function (c) { return B.has(c) && !skip(c) && getComputedStyle(c).display !== 'none'; });
      var flow = kids.filter(function (c) { var p = getComputedStyle(c).position; return p !== 'absolute' && p !== 'fixed'; });
      var abs = kids.filter(function (c) { return flow.indexOf(c) < 0; });
      var inner = b.w - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
      var isRow = /flex/.test(cs.display) && /^row/.test(cs.flexDirection) && cs.flexWrap === 'nowrap';
      if (isRow && flow.length) {
        var gap = parseFloat(cs.columnGap) || 0, sum = 0, grows = flow.filter(function (c) { return parseFloat(getComputedStyle(c).flexGrow) > 0; });
        flow.forEach(function (c) { sum += B.get(c).w; });
        var used = sum + gap * (flow.length - 1);
        if (used > inner + 1.5) return; // карусель или лента: ряд шире себя, не трогаем
        if (grows.length) { // прибавку забирают растущие
          var g = 0; grows.forEach(function (c) { g += parseFloat(getComputedStyle(c).flexGrow); });
          grows.forEach(function (c) { grow(c, s * parseFloat(getComputedStyle(c).flexGrow) / g); });
        } else if (near(used, inner) || cs.justifyContent === 'space-between' && flow.length === 1) { // ряд заполнен: делим пропорционально ширинам
          flow.forEach(function (c) { var w = B.get(c).w, sh = s * w / sum; mark(c, 'w', 'calc(' + w + 'px + var(--D) * ' + sh.toFixed(5) + ')'); c.classList.add('fx-ns'); grow(c, sh); });
        }
      } else if (flow.length) { // колонка или блок: дети во всю ширину тянутся вместе с родителем
        flow.forEach(function (c) { var w = B.get(c).w; if (near(w, inner)) { mark(c, 'w', 'calc(' + w + 'px + var(--D) * ' + s.toFixed(5) + ')'); grow(c, s); } });
      }
      abs.forEach(function (c) { // абсолютные: во всю ширину тянутся, остальные сдвигаются пропорционально своему центру
        var cb = B.get(c), w = cb.w, cx = (cb.l - b.l + w / 2) / b.w;
        if (near(w, b.w) || near(w, inner)) { mark(c, 'w', 'calc(' + w + 'px + var(--D) * ' + s.toFixed(5) + ')'); grow(c, s); }
        else if (s > 0) mark(c, 'dx', 'calc(var(--D) * ' + (s * cx).toFixed(5) + ')');
      });
    };
    all.forEach(function (el) {
      var b = B.get(el); if (!b || skip(el) || el.closest('.fx-c')) return;
      if (near(b.w, 1240) && near(b.l, 100)) { el.classList.add('fx-c'); mark(el, 'w', 'var(--cw)'); grow(el, 1); }
    });
  })();
  fit(); addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // «О нас» 2041:1200: карточки из разброса (About / scroll start 2181:703) собираются в ряд по прогрессу скролла.
  // Секция 672 закрепляется по центру экрана на PIN px прокрутки (CSS sticky в масштабированной .page не работает, считаем сами);
  // за этот путь карточки собираются, ряд встаёт к 80% и держится, потом секция уезжает.
  // Кривая standard cubic-bezier(.2,0,0,1). Цифры готовые с самого начала, как в кадре About / scroll start (счётчик снят по аудиту 03.12).
  var about = document.querySelector('.about');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (about) {
    var cards = [].slice.call(about.querySelectorAll('.stat-card')), stage = about.querySelector('.about__stage'), STAGE_H = stage.offsetHeight;
    // cubic-bezier(.2,0,0,1): x(t) решаем Ньютоном, отдаём y
    var bez = function (x) {
      var x1 = .2, y1 = 0, x2 = 0, y2 = 1, t = x;
      for (var i = 0; i < 8; i++) {
        var cx = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x;
        var dx = 3 * x1 * (1 - t) * (1 - 3 * t) + 3 * x2 * t * (2 - 3 * t) + 3 * t * t;
        if (Math.abs(cx) < 1e-5 || !dx) break; t -= cx / dx; t = Math.max(0, Math.min(1, t));
      }
      return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t;
    };
    var ticking = false;
    window.aboutSync = function () {
      ticking = false;
      if (reduce && reduce.matches) { stage.style.transform = ''; cards.forEach(function (c) { c.style.removeProperty('--p'); }); return; }
      var r = about.getBoundingClientRect(), vh = innerHeight / z, top = r.top / z, PIN = about.offsetHeight - STAGE_H;
      var navB = navLayer ? NAV_TOP + NAV_H : 0, T = navB + Math.max(0, (vh - navB - STAGE_H) / 2);
      var off = Math.max(0, Math.min(PIN, T - top));
      stage.style.transform = 'translateY(' + off + 'px)';
      var k = PIN ? Math.min(1, off / PIN / 0.8) : 1;
      var p = bez(k);
      cards.forEach(function (c) { c.style.setProperty('--p', p.toFixed(4)); });
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(window.aboutSync); } }, { passive: true });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', fit);
    window.aboutSync();
  }

  // Каталог 2032:259: плитки сетки 2032:267 съезжаются к её центру на 40 px и проявляются (реф althea-template.framer.website,
  // параметры сняты из её кода: tween 1.6 с, ease [.2,0,.2,1], без задержек, порог 0.5, один раз). Без движения: сразу на местах
  var grid = document.querySelector('[data-node-id="2032:267"]');
  // «Смотреть больше» (2032:341) живёт внутри последней плитки 2032:330: плитки тянутся по ширине сетки,
  // и вырез с left из выгрузки отставал от правого края (08.12, баг с полоской фото)
  var moreBlk = document.querySelector('[data-node-id="2032:341"]'), lastTile = document.querySelector('[data-node-id="2032:330"]');
  if (moreBlk && lastTile) lastTile.appendChild(moreBlk);
  if (grid && !(reduce && reduce.matches) && 'IntersectionObserver' in window) {
    var tiles = [].slice.call(grid.querySelectorAll('[data-name="Category tile"]'));
    var rows = [].slice.call(grid.children);
    var movers = tiles.slice();
    tiles.forEach(function (t) {
      // направление от центра сетки, как на рефе: первая в ряду влево, последняя вправо, средние без сдвига по x;
      // верхний ряд сверху, нижний снизу
      var row = t.parentElement, sib = tiles.filter(function (x) { return x.parentElement === row; }), i = sib.indexOf(t), r = rows.indexOf(row);
      t.style.setProperty('--rx', (i === 0 ? -40 : i === sib.length - 1 ? 40 : 0) + 'px');
      t.style.setProperty('--ry', (r === 0 ? -40 : r === rows.length - 1 ? 40 : 0) + 'px');
    });
    // кнопка «Смотреть больше» лежит поверх последней плитки и едет вместе с ней
    var last = tiles[tiles.length - 1]; // «Смотреть больше» внутри неё, едет вместе с ней
    // скрытое состояние ставится без перехода (у плиток свой переход opacity/transform из выгрузки)
    movers.forEach(function (t) { t.classList.add('tile-reveal'); });
    grid.classList.add('grid-revealing');
    var cleanup = function () {
      movers.forEach(function (t) { t.classList.remove('tile-reveal', 'is-in'); t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); });
      grid.classList.remove('grid-revealing');
    };
    var tio = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      tio.disconnect();
      void grid.offsetWidth; // скрытое состояние должно примениться до старта
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        movers.forEach(function (t) { t.classList.add('is-in'); });
        // снять классы, когда доехала последняя плитка; таймер как страховка
        var done = false, fin = function () { if (!done) { done = true; cleanup(); } };
        last.addEventListener('transitionend', function (e) { if (e.target === last && e.propertyName === 'transform') fin(); });
        setTimeout(fin, 1800);
      }); });
    }, { threshold: 0.5 });
    tio.observe(grid);
  }

  // лента брендов 2031:306: копия, чтобы не было дыры
  var strip = document.querySelector('[data-node-id="2031:306"]');
  if (strip) [].slice.call(strip.children).forEach(function (c) {
    var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); strip.appendChild(k);
  });

  // карусель акций 2032:198: карточки разной ширины (512, 304), шаг = до левого края следующей
  var row = document.querySelector('[data-node-id="2032:198"]');
  var prev = document.querySelector('[data-node-id="2032:183"]'), next = document.querySelector('[data-node-id="2032:191"]');
  if (row && prev && next) {
    var n = row.children.length;
    [].slice.call(row.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); row.appendChild(k); });
    [[prev, 'Назад'], [next, 'Вперёд']].forEach(function (b) {
      b[0].setAttribute('role', 'button'); b[0].setAttribute('tabindex', '0'); b[0].setAttribute('aria-label', b[1]);
    });
    // ряд с копией набора: крайнее положение = начало копии. Общая карусель: carousel.js
    row.style.transition = 'none';
    if (window.Carousel) window.Carousel({ viewport: row.parentElement, track: row, prev: prev, next: next, limit: function () { return row.children[n].offsetLeft - row.children[0].offsetLeft; } });
  }

  // Рекомендации 3846:6115: 8 карточек на общей карусели, «В корзину» только отклик
  if (document.querySelector('.rec__vp') && window.Carousel) window.Carousel({ viewport: '.rec__vp', track: '.rec__track', prev: '.js-rec-prev', next: '.js-rec-next' });
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.js-rec-cart'); if (!c) return;
    c.firstElementChild.textContent = 'В\u00a0корзине'; clearTimeout(c._t);
    c._t = setTimeout(function () { c.firstElementChild.textContent = 'В\u00a0корзину'; }, 1600);
  });

  // Блог 2111:755: Новости / Статьи. У статей ряд выше (348 против 316), поэтому после смены пересчитываем высоту страницы
  var tabs = [].slice.call(document.querySelectorAll('.blog-seg'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', on);
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      fit();
    });
  });

  // подписка в подвале 2227:1042: прототип, отправки нет
  // и в секции подписки 2619:1902 (08.12): тот же Subscribe field
  [].slice.call(document.querySelectorAll('form.subscribe-form')).forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });
  // подписка в карточке Контактов 2461:5025: прототип, отправки нет
  var ctSub = document.querySelector('form.ct-sub__form');
  if (ctSub) ctSub.addEventListener('submit', function (e) { e.preventDefault(); });

  // модалка заявки 2257:1229: все кнопки .js-lead-open («Консультация» в шапке, «Обсудить проект» в CTA Услуг 2359:3889 и в Promo card Проектов 2570:1872). Пустое имя, телефон короче 11 цифр или нет согласия = Error, иначе Success.
  // Закрытие: крестик, Esc, клик по затемнению; Lenis на паузе, фокус удерживается внутри.
  var modal = document.getElementById('lead-modal');
  var openers = [].slice.call(document.querySelectorAll('.js-lead-open'));
  if (modal && openers.length) {
    var card = modal.querySelector('.modal-card'), mform = modal.querySelector('.modal-form');
    var vForm = modal.querySelector('[data-view="form"]'), vOk = modal.querySelector('[data-view="success"]');
    var lastFocus = null;
    var focusables = function () { return [].slice.call(card.querySelectorAll('button, input, [href]')).filter(function (el) { return el.offsetParent !== null; }); };
    var openM = function () {
      lastFocus = document.activeElement;
      mform.reset(); modal.querySelectorAll('.is-error, .is-filled').forEach(function (el) { el.classList.remove('is-error', 'is-filled'); });
      vForm.hidden = false; vOk.hidden = true;
      modal.hidden = false; void modal.offsetWidth; modal.classList.add('is-open');
      if (window.lenis) window.lenis.stop();
      document.documentElement.style.overflow = 'hidden';
      setTimeout(function () { var f = mform.querySelector('input'); (f || card).focus({ preventScroll: true }); }, 30);
    };
    var closeM = function () {
      modal.classList.remove('is-open');
      setTimeout(function () { modal.hidden = true; }, 240);
      if (window.lenis) window.lenis.start();
      document.documentElement.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    window.__modal = { open: openM, close: closeM };
    openers.forEach(function (b) {
      // кнопки Accent из выгрузки — div: роль кнопки и фокус с клавиатуры
      if (b.tagName !== 'BUTTON' && b.tagName !== 'A') { b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); }
      b.addEventListener('click', function (e) { e.preventDefault(); openM(); });
      b.addEventListener('keydown', function (e) { if (b.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openM(); } });
    });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.modal-close')) closeM(); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { closeM(); return; }
      if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    mform.querySelectorAll('.mf-input').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var mf = inp.closest('.mf'); mf.classList.toggle('is-filled', !!inp.value); mf.classList.remove('is-error'); inp.removeAttribute('aria-invalid');
      });
    });
    mform.querySelector('.check-input').addEventListener('change', function () { this.closest('.mc').classList.remove('is-error'); });
    mform.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = mform.elements.name, phone = mform.elements.phone, agree = mform.elements.agree;
      var bad = [];
      if (!name.value.trim()) bad.push(name);
      if (phone.value.replace(/\D/g, '').length < 11) bad.push(phone);
      bad.forEach(function (i) { i.closest('.mf').classList.add('is-error'); i.setAttribute('aria-invalid', 'true'); });
      if (!agree.checked) { agree.closest('.mc').classList.add('is-error'); bad.push(agree); }
      if (bad.length) { bad[0].focus({ preventScroll: true }); return; }
      vForm.hidden = true; vOk.hidden = false;
      vOk.querySelector('.modal-btn').focus({ preventScroll: true });
    });
  }

  // форма заявки 2037:467: пустое поле или нет согласия = состояние Error (2037:611), иначе Success (2037:600)
  var form = document.querySelector('form.lead-form');
  if (form) {
    var errTpl = document.getElementById('tpl-form-error'), okTpl = document.getElementById('tpl-form-success');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var empty = [].slice.call(form.querySelectorAll('.field-input')).filter(function (f) { return !f.value.trim(); });
      var agree = form.querySelector('.check-input').checked;
      var old = form.querySelector('[data-node-id="2050:780"]'); if (old) old.remove();
      if (empty.length || !agree) {
        form.appendChild(errTpl.content.cloneNode(true));
        form.querySelector('[data-node-id="2050:780"]').setAttribute('role', 'alert');
        (empty[0] || form.querySelector('.check-input')).focus({ preventScroll: true });
        fit(); return;
      }
      var ok = okTpl.content.cloneNode(true).firstElementChild;
      ok.setAttribute('role', 'status');
      form.replaceWith(ok);
      fit();
    });
  }
})();

// Отзывы v2 2521:7112: лента Review card Layout=Strip едет влево 30 px/с по кругу, наведение = пауза; набор дублируется для бесшовного цикла
(function () {
  var sec = document.querySelector('.rv2'); if (!sec) return;
  var SPEED = 30, track = sec.querySelector('.rv2__track');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var set = [].slice.call(track.children);
  set.forEach(function (c) {
    var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.setAttribute('inert', ''); track.appendChild(k);
  });
  function dur() {
    // сдвиг ровно на один набор: от первой карточки до её копии
    var shift = track.children[set.length].offsetLeft - track.children[0].offsetLeft;
    track.style.setProperty('--rv-shift', -shift + 'px');
    track.style.setProperty('--rv-dur', (shift / SPEED).toFixed(1) + 's');
  }
  dur(); sec.classList.add('is-marquee');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dur);
})();


// Проекты 2359:3890: колонки едут по кругу, как отзывы masonry до ленты (коммит efb3562): 1 и 3 вверх, 2 вниз, 24 px/с, пауза по наведению на колонку.
// Сетка держит свою высоту из макета (1068), набор колонки дублируется для бесшовного цикла, сдвиг ровно на −50% трека.
// Копия CTA «Всё в одном» кликабельна: её кнопка передаёт клик настоящей (модалка заявки). prefers-reduced-motion: всё стоит как в макете.
(function () {
  var grid = document.querySelector('.cl2__grid'); if (!grid) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SPEED = 24, GAP = 16; // гэп карточек по сетке #46
  var H = grid.offsetHeight;
  var cols = [].slice.call(grid.querySelectorAll('.cl2__col'));
  cols.forEach(function (col) {
    var track = document.createElement('div'); track.className = 'cl2__track';
    while (col.firstChild) track.appendChild(col.firstChild);
    col.appendChild(track);
    var set = [].slice.call(track.children);
    // набор должен быть выше окна сетки, иначе внизу видна дыра: повторяем, пока трек не станет ≥ 2 × H
    var copies = 1;
    while (copies < 2 || track.scrollHeight < 2 * H + GAP) {
      set.forEach(function (c) {
        var k = c.cloneNode(true); k.classList.add('cl2--clone'); k.setAttribute('aria-hidden', 'true');
        k.removeAttribute('data-node-id'); [].slice.call(k.querySelectorAll('[data-node-id]')).forEach(function (n) { n.removeAttribute('data-node-id'); });
        [].slice.call(k.querySelectorAll('a, button')).forEach(function (b) { b.setAttribute('tabindex', '-1'); });
        var real = c.querySelector('.js-lead-open'), fake = k.querySelector('.js-lead-open');
        if (real && fake) fake.addEventListener('click', function (e) { e.preventDefault(); real.click(); });
        track.appendChild(k);
      });
      copies++;
      if (copies > 6) break;
    }
    track.dataset.copies = copies;
  });
  grid.style.height = H + 'px';
  grid.classList.add('is-marquee');
  function dur() {
    cols.forEach(function (col) {
      var t = col.firstElementChild, n = +t.dataset.copies, per = t.children.length / n;
      // длина одного набора: от первой карточки до первой карточки второго набора
      var shift = t.children[per].offsetTop - t.children[0].offsetTop;
      t.style.setProperty('--cl-shift', -shift + 'px');
      t.style.setProperty('--cl-dur', (shift / SPEED).toFixed(1) + 's');
    });
  }
  dur(); window.addEventListener('resize', dur);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dur);
})();

// Адреса (.js-loc, Главная и Контакты): клик по карточке, Enter или пробел на её заголовке делают её тёмной, остальные светлыми.
// Карта меняется, только если у каждой карточки своя (Контакты); на Главной карта одна и остаётся на месте
(function () {
  document.querySelectorAll('.js-loc').forEach(function (loc) {
    var picks = [].slice.call(loc.querySelectorAll('.loc-card__pick')), maps = [].slice.call(loc.querySelectorAll('.loc-map img'));
    picks.forEach(function (p, i) {
      p.addEventListener('click', function () {
        picks.forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === i)); x.closest('.loc-card').classList.toggle('is-on', k === i); });
        if (maps.length === picks.length) maps.forEach(function (m, k) { m.classList.toggle('is-on', k === i); m.setAttribute('aria-hidden', String(k !== i)); });
      });
    });
  });
})();

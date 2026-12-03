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
      e.preventDefault(); lenis.scrollTo(el);
    });
  }
  // высота страницы берётся с самой .page (концепт 3675 плюс блок «О нас»), а не зашита числом
  function fit() {
    z = document.documentElement.clientWidth / W;
    page.style.transform = 'scale(' + z + ')';
    document.body.style.height = (page.offsetHeight * z) + 'px';
    if (navLayer) navLayer.style.transform = 'scale(' + z + ')';
    navSync();
    if (window.aboutSync) window.aboutSync();
  }
  // шапка: стеклянная пилюля навигации 2026:76 закреплена сверху. Внутри .page с transform position: fixed не работает,
  // поэтому пилюля переезжает в свой фиксированный слой с тем же масштабом, а на её месте остаётся пустая рамка того же размера
  var navLayer = null, nav = document.querySelector('[data-node-id="2026:76"]'), NAV_X = 0, NAV_Y = 0, NAV_H = 0, NAV_TOP = 16, HERO_END = 800;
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

  fit(); addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // «О нас» 2041:1200: карточки из разброса (About / scroll start 2181:703) собираются в ряд по прогрессу скролла.
  // Секция 632 закрепляется по центру экрана на PIN px прокрутки (CSS sticky в масштабированной .page не работает, считаем сами);
  // за этот путь карточки собираются, ряд встаёт к 80% и держится, потом секция уезжает.
  // Кривая standard cubic-bezier(.2,0,0,1). Счётчик 0 → значение за 1100 мс (soft), один раз, когда ряд собрался.
  var about = document.querySelector('.about');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (about) {
    var cards = [].slice.call(about.querySelectorAll('.stat-card')), stage = about.querySelector('.about__stage'), STAGE_H = 632;
    var nums = [].slice.call(about.querySelectorAll('[data-count]'));
    // число в своём span, суффикс («+») отдельным узлом после него: ширина числа фиксируется, суффикс не ездит
    nums.forEach(function (el) {
      var suf = el.getAttribute('data-suffix') || '', n = document.createElement('span');
      n.className = 'stat-card__num'; n.style.display = 'inline-block'; n.textContent = el.getAttribute('data-count');
      el.textContent = ''; el.appendChild(n); if (suf) el.appendChild(document.createTextNode(suf)); el._n = n;
    });
    var show = function (el, v) { el._n.textContent = v; };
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
    var counted = false, ticking = false;
    var count = function () {
      counted = true;
      nums.forEach(function (el) {
        var to = +el.getAttribute('data-count'), t0 = performance.now();
        (function step(t) {
          var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 4);
          show(el, Math.round(to * e));
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    };
    var still = reduce && reduce.matches;
    // ширина значения по худшему кадру счётчика: «лет» и «+» не ездят по x
    var fixW = function () {
      nums.forEach(function (el) {
        var to = +el.getAttribute('data-count'), n = el._n, cur = n.textContent, w = 0;
        n.style.minWidth = '';
        for (var v = 0; v <= to; v++) { show(el, v); w = Math.max(w, n.offsetWidth); }
        n.style.minWidth = w + 'px'; n.textContent = cur;
      });
    };
    fixW(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fixW);
    if (!still) nums.forEach(function (el) { show(el, 0); });
    window.aboutSync = function () {
      ticking = false;
      if (reduce && reduce.matches) { stage.style.transform = ''; cards.forEach(function (c) { c.style.removeProperty('--p'); }); if (!counted) { counted = true; nums.forEach(function (el) { show(el, el.getAttribute('data-count')); }); } return; }
      var r = about.getBoundingClientRect(), vh = innerHeight / z, top = r.top / z, PIN = about.offsetHeight - STAGE_H;
      var navB = navLayer ? NAV_TOP + NAV_H : 0, T = navB + Math.max(0, (vh - navB - STAGE_H) / 2);
      var off = Math.max(0, Math.min(PIN, T - top));
      stage.style.transform = 'translateY(' + off + 'px)';
      var k = PIN ? Math.min(1, off / PIN / 0.8) : 1;
      var p = bez(k);
      cards.forEach(function (c) { c.style.setProperty('--p', p.toFixed(4)); });
      if (k >= 1 && !counted) count();
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(window.aboutSync); } }, { passive: true });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', fit);
    window.aboutSync();
  }

  // Каталог 2032:259: плитки сетки 2032:267 съезжаются к её центру на 40 px и проявляются (реф althea-template.framer.website,
  // параметры сняты из её кода: tween 1.6 с, ease [.2,0,.2,1], без задержек, порог 0.5, один раз). Без движения: сразу на местах
  var grid = document.querySelector('[data-node-id="2032:267"]');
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
    var more = grid.querySelector('[data-name="block / Catalog more"]'), last = tiles[tiles.length - 1];
    if (more && last) { more.style.setProperty('--rx', last.style.getPropertyValue('--rx')); more.style.setProperty('--ry', last.style.getPropertyValue('--ry')); movers.push(more); }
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
    var i = 0;
    var go = function (to) {
      i = Math.max(0, Math.min(n, to));
      row.style.transform = 'translateX(' + (-row.children[i].offsetLeft) + 'px)';
      prev.setAttribute('aria-disabled', i === 0); next.setAttribute('aria-disabled', i === n);
    };
    [[prev, 'Назад', -1], [next, 'Вперёд', 1]].forEach(function (b) {
      b[0].setAttribute('role', 'button'); b[0].setAttribute('tabindex', '0'); b[0].setAttribute('aria-label', b[1]);
      b[0].addEventListener('click', function () { go(i + b[2]); });
      b[0].addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i + b[2]); } });
    });
    go(0);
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

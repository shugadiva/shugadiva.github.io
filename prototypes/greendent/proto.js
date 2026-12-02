// Прототип главной GreenDent (Home / 1440): плавный скролл, масштаб, лента брендов, карусель акций, «О нас», форма заявки
(function () {
  var W = 1440, page = document.querySelector('.page');
  // страница макета 1440 масштабируется под ширину окна целиком, и вверх, и вниз
  var z = 1;

  // плавный скролл: Lenis двигает обычный скролл окна, поэтому scroll-события, sticky «О нас»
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

  // «О нас»: заголовок по центру экрана, пока карточки проезжают мимо (sticky считаем сами:
  // .page масштабирована transform и обрезана overflow, CSS sticky внутри неё не работает)
  var about = document.querySelector('.about');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (about) {
    var head = about.querySelector('.about__head'), glow = about.querySelector('.about__glow');
    var HEAD_TOP = 344; // как в макете: рамка россыпи y 100 + шапка y 244
    var ticking = false;
    window.aboutSync = function () {
      ticking = false;
      if (reduce && reduce.matches) { head.style.transform = glow.style.transform = ''; return; }
      var vh = innerHeight / z, top = scrollY / z - about.offsetTop;
      // центр по свободной высоте под закреплённой шапкой
      var navB = navLayer ? NAV_TOP + NAV_H : 0;
      var want = top + navB + (vh - navB) / 2 - head.offsetHeight / 2;
      // как у eviadental: заголовок держится, пока низ секции не дойдёт до низа экрана, потом уезжает вместе с ней
      var HEAD_MAX = (about.offsetHeight - vh) + navB + (vh - navB) / 2 - head.offsetHeight / 2;
      var off = Math.max(0, Math.min(HEAD_MAX - HEAD_TOP, want - HEAD_TOP));
      head.style.transform = glow.style.transform = 'translateY(' + off + 'px)';
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(window.aboutSync); } }, { passive: true });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', fit);
    window.aboutSync();

    // счётчик: 0 → значение за 1100 мс, кривая soft (ease-out), когда карточка входит в кадр
    var nums = [].slice.call(about.querySelectorAll('[data-count]'));
    if (!(reduce && reduce.matches) && 'IntersectionObserver' in window) {
      var show = function (el, v) { el.textContent = v + (el.getAttribute('data-suffix') || '').replace(/&nbsp;/g, ' '); };
      nums.forEach(function (el) { show(el, 0); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          var el = e.target.querySelector('[data-count]'), to = +el.getAttribute('data-count'), t0 = performance.now();
          (function step(t) {
            var k = Math.min(1, (t - t0) / 1100), ease = 1 - Math.pow(1 - k, 4); // easeOutQuart: 72% к 300 мс, как на рефе
            show(el, Math.round(to * ease));
            if (k < 1) requestAnimationFrame(step);
          })(t0);
        });
      }, { threshold: 0 });
      [].slice.call(about.querySelectorAll('.stat-card')).forEach(function (c) { io.observe(c); });
    }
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

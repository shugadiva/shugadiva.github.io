// F39 (Марина, 08.12; Диана 09.12 «делай всё кроме 59»): анимации главной.
// 1. Hero при загрузке: текст снизу по очереди, рендер выезжает чуть снизу, Features (иконки с подписями) друг за другом.
// 2. Свечение за аппаратом (2031:274): малый параллакс на прокрутке, 0.05 от прокрутки.
// 3. Секции ниже: блоки появляются по одному, когда доходят до экрана (opacity и сдвиг 24 px, соседи в секции через 100 мс).
// Токены methods/MOTION.md: duration/slow 400 + easing/standard для текста и блоков, duration/soft 600 + easing/soft для рендера.
// Анимируется только opacity и transform (свойства translate и scale у этих слоёв уже заняты раскладкой hero и fluid-сдвигом).
// prefers-reduced-motion: ничего не прячем и не двигаем.
(function () {
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (rm && rm.matches) return;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var free = function (el) { return el && getComputedStyle(el).transform === 'none'; };

  // хвост: после появления снимаем классы, чтобы не держать слои и не мешать чужим transform
  function settle(el, ms) {
    setTimeout(function () { el.classList.remove('mo-hide', 'mo-in'); el.style.removeProperty('--mo-delay'); el.style.removeProperty('--mo-y'); }, ms);
  }
  function show(list, step, base) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      list.forEach(function (o, i) {
        var d = (base || 0) + i * step;
        o.el.style.setProperty('--mo-delay', d + 'ms');
        o.el.classList.add('mo-in');
        settle(o.el, d + o.dur + 100);
      });
    }); });
  }
  function hide(el, y, cls, dur) {
    if (!free(el)) return null;
    el.style.setProperty('--mo-y', y + 'px');
    el.classList.add('mo-hide');
    if (cls) el.classList.add(cls);
    return { el: el, dur: dur };
  }

  // 1. Hero
  var text = q('[data-node-id="2031:259"]');
  var heroText = text ? [].slice.call(text.children).map(function (c) { return hide(c, 16, '', 400); }).filter(Boolean) : [];
  var cta = q('[data-node-id="2031:264"]'); if (cta && heroText.every(function (o) { return o.el !== cta && !o.el.contains(cta); })) { var o = hide(cta, 16, '', 400); if (o) heroText.push(o); }
  var render = hide(q('[data-node-id="2031:273"]'), 40, 'mo-soft', 600);
  var glow = q('[data-node-id="2031:274"]'), glowIn = glow ? { el: glow, dur: 600 } : null;
  if (glow) glow.classList.add('mo-hide', 'mo-fade', 'mo-soft');
  var feats = qa('[data-node-id="2031:276"] > [data-name="Feature item"]').map(function (f) { return hide(f, 12, '', 400); }).filter(Boolean);
  // порядок: текст 0/80/160…, рендер и свечение с 120, иконки друг за другом с 400 через 120
  show(heroText, 80, 0);
  if (render) show([render], 0, 120);
  if (glowIn) show([glowIn], 0, 120);
  show(feats, 120, 400);

  // 2. Параллакс свечения: пока hero закреплён, свечение отстаёт от прокрутки на 5 %
  if (glow) {
    var pend = false, par = function () {
      pend = false;
      var y = Math.min(scrollY, innerHeight * 1.5);
      glow.style.transform = y ? 'translate3d(0,' + (-y * 0.05).toFixed(1) + 'px,0)' : '';
    };
    var tick = function () { if (!pend) { pend = true; requestAnimationFrame(par); } };
    addEventListener('scroll', tick, { passive: true });
    if (window.lenis) window.lenis.on('scroll', tick);
  }

  // 3. Блоки секций ниже hero. Сетка каталога 2032:267 и «О нас» со своим движением не трогаем.
  var GROUPS = [
    ['[data-node-id="2032:176"]', '[data-node-id="2032:197"]'],                 // Акции: заголовок, карусель
    ['[data-node-id="2032:260"]'],                                              // Каталог: заголовок
    ['.rec__head', '*.rec-card'],                                               // Рекомендации: заголовок, карточки по одной
    ['[data-name="stack / Service rows"]', '[data-name="stack / Services aside"]', '[data-name="block / CTA"]'], // Услуги
    ['[data-name="grid / Clinic cards"]'],                                      // Проекты: карточки
    ['.ac3__head', '.ac3__facts', '*.ac4-card', '.ac3 > .ac4 > .ac3__btn'],     // Академия
    ['[data-name="stack / Subscribe body"]'],                                   // Подписка
    ['[data-name="row / Review strip"]'],                                       // Отзывы
    ['[data-node-id="2111:756"]', '[data-node-id="2213:922"]'],                 // Блог
    ['*.loc-card', '.loc-map']                                                  // Контакты
  ];
  if (!('IntersectionObserver' in window)) return;
  var watch = function (opt) {
    var o = new IntersectionObserver(function (es) {
      var batch = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { o.unobserve(e.target); return e.target._mo; });
      if (batch.length) show(batch, 100, 0);
    }, opt);
    return o;
  };
  var io = watch({ threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  // карточки: порог 0, иначе та, что выглядывает из-за края карусели на 40 px (12 % ширины), не появится никогда
  var ioCards = watch({ threshold: 0, rootMargin: '0px 0px -18% 0px' });
  GROUPS.forEach(function (g) {
    g.forEach(function (s) {
      // «*» в начале: взять все элементы, а не первый; карточки за правым краем карусели не прячем
      (s[0] === '*' ? qa(s.slice(1)) : [q(s)]).forEach(function (el) {
        if (!el || el.getBoundingClientRect().left >= innerWidth) return;
        var o = hide(el, 24, '', 400); if (!o) return;
        el._mo = o; (s[0] === '*' ? ioCards : io).observe(el);
      });
    });
  });
})();

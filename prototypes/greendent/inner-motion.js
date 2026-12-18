// Движение внутренних страниц (17.12): тот же приём и те же токены, что на Главной (motion.js, methods/MOTION.md).
// Первый экран: блоки по очереди снизу, 16 px, 400 мс, шаг 80; фото и крупные картинки 40 px, 600 мс, easing soft.
// Ниже: блоки и карточки появляются, когда доходят до экрана, 24 px, 400 мс, соседи в ряду через 80 мс. Один раз.
// Только opacity и transform, после появления классы снимаются. Карточки, перерисованные фильтром, не прячем.
// prefers-reduced-motion: ничего не прячем и не двигаем.
(function () {
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if ((rm && rm.matches) || !('IntersectionObserver' in window)) return;
  var qa = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  // на загрузке: [селектор, soft]
  var LOAD = [
    ['.ak-head > *'], ['.ak-feat'],
    ['.ap-hero__text > *'], ['.ap-hero__photo', 1], ['.ap-fact'],
    ['.nw-phead > *'], ['.nw-searchbar'], ['.nw-feat__photo', 1], ['.nw-feat__text'],
    ['.nw-ahead > *'], ['.nw-cover', 1], ['.nw-rail > *'],
    ['.pr-hero__text > *'], ['.pr-map', 1],
    ['.pj-data'], ['.pj-story > :not(.pj-data)', 1],
    ['.kt-enq__head > *'], ['.kt-enq__crown', 1], ['.kt-ch__row'], ['.kt-form'],
    ['.ok-hero__text > *'], ['.ok-hero__implant', 1]
  ];
  // по прокрутке
  var SCROLL = [
    '.ak-filters', '.ak-banner', '.ak-card', '.ak-pag',
    '.ap-sec-title', '.ap-kitcond', '.ap-card', '.ap-step', '.ap-other__head', '.ap-promo',
    '.nw-card', '.nw-pag', '.nw-sec + .nw-sec', '.nw-icta', '.nw-related__head', '.nw-related a',
    '.pr-list__head', '.pr-filters', '.pr-demo', '.pr-results__head', '.pr-card', '.pr-pag',
    '.pj-title', '.pj-simhead', '.pj-work', '.pj-about__col', '.pj-prod', '.pj-tile', '.pj-rev', '.pj-clinic',
    '.kt-steps__head', '.kt-step', '.kt-loc__head', '.kt-place', '.kt-map', '.kt-cta',
    '.ok-reasons .ok-headcol', '.ok-why li', '.ok-micro', '.ok-tomo', '.ok-range', '.ok-brands', '.ok-cert__h > *', '.ok-doc', '.ok-center', '.ok-office__side', '.ok-office__photo',
    '.ok-show__head', '.ok-show__photo', '.ok-turn__plan', '.ok-turn__h', '.ok-turn__copy', '.ok-turn__eng', '.ok-hist > .ok-h', '.ok-ms', '.ok-time__photo', '.ok-miss', '.ok-fig__h', '.ok-fig dl > div',
    '.ok-team__h > *', '.ok-man', '.ok-dir__h', '.ok-dir__l', '.ok-cases__h', '.ok-case', '.ok-ev__t', '.ok-ev__p', '.ok-soc__t', '.ok-cont'
  ];

  var seen = [];
  function hide(el, y, soft) {
    if (getComputedStyle(el).transform !== 'none') return null;
    if (seen.some(function (s) { return s === el || s.contains(el) || el.contains(s); })) return null; // один блок прячем один раз
    seen.push(el);
    el.style.setProperty('--mo-y', y + 'px');
    el.classList.add('mo-hide');
    if (soft) el.classList.add('mo-soft');
    return { el: el, dur: soft ? 600 : 400 };
  }
  function show(list, step) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      list.forEach(function (o, i) {
        var d = Math.min(i * step, 480);
        o.el.style.setProperty('--mo-delay', d + 'ms');
        o.el.classList.add('mo-in');
        setTimeout(function () {
          o.el.classList.remove('mo-hide', 'mo-in', 'mo-soft');
          o.el.style.removeProperty('--mo-delay'); o.el.style.removeProperty('--mo-y');
        }, d + o.dur + 100);
      });
    }); });
  }

  var io = new IntersectionObserver(function (es) {
    var batch = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { io.unobserve(e.target); return e.target._mo; });
    if (batch.length) show(batch, 80);
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });

  var first = [];
  LOAD.forEach(function (g) {
    qa(g[0]).forEach(function (el) {
      var r = el.getBoundingClientRect(), o;
      if (!r.height || r.bottom < 0) return;
      o = hide(el, g[1] ? 40 : 16, g[1]); if (!o) return;
      if (r.top < innerHeight) first.push(o); else { el._mo = o; io.observe(el); }
    });
  });
  show(first, 80);
  SCROLL.forEach(function (s) {
    qa(s).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.height || r.bottom < 0 || r.left >= innerWidth) return; // выше экрана (открыто по якорю) или за краем карусели: не трогаем
      var o = hide(el, 24); if (!o) return;
      el._mo = o; io.observe(el);
    });
  });
})();

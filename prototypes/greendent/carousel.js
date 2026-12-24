/* Общая карусель прототипа GreenDent: перетаскивание мышью и пальцем, доводка до карточки, стрелки, клавиатура. Одна на все страницы.

   Подключение (до скрипта страницы): <script src="carousel.js?v=1"></script>

     var c = Carousel({
       viewport: '.ap-other-vp',   // окно карусели: элемент или селектор, обязательно
       track:    '.ap-other',      // ряд карточек; не нужен, если окно само прокручивается (overflow-x: auto) и карточки лежат прямо в нём
       items:    '.card',          // карточки внутри ряда; по умолчанию все прямые дети ряда
       prev:     '.js-prev',       // стрелки, необязательно; на краях получают disabled и aria-disabled
       next:     '.js-next',
       limit:    function () {},   // крайнее положение в px, необязательно; по умолчанию последняя карточка встаёт по правому полю
       onChange: function (i) {}   // номер первой видимой карточки, необязательно
     });
     c.next(); c.prev(); c.go(2); c.index(); c.refresh(); c.destroy();

   Два режима, выбираются сами по стилям окна:
     сдвиг       overflow окна hidden или clip: ряд едет через transform. Мышь, перо и палец ведёт скрипт, вертикальная прокрутка пальцем остаётся.
     прокрутка   overflow-x окна auto или scroll: едет scrollLeft. Мышь ведёт скрипт, палец оставлен родной прокрутке (scroll-snap из CSS работает).
   Свои обработчики стрелок и свой transform у ряда со страницы убрать: ими управляет карусель.
   После смены карточек (фильтр, вкладки) вызвать refresh(). Ресайз и загрузку шрифтов карусель ловит сама.
   Без JS ряд стоит на месте и виден, ничего не прячется.

   Движение (methods/MOTION.md):
     drag · translateX · за указателем 1:1, за краем 0.3 · без длительности
     drop · translateX · до ближайшей карточки с учётом скорости · 400 мс · easing/standard
     стрелка · translateX · на карточку · 400 мс · easing/standard
     prefers-reduced-motion: перетаскивание работает, доводка и стрелки мгновенные.
   Протяжка длиннее 6 px клик не вызывает. Курсор grab, во время протяжки grabbing. */
(function () {
  var CSS = '.car-on{cursor:grab}.car-on--move{touch-action:pan-y pinch-zoom}.car-on img{-webkit-user-drag:none}' +
    '.car-drag,.car-drag *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}';
  var SLOP = 6, DUR = 400, EDGE = .3, THROW = 180; // THROW: на сколько мс вперёд считаем бросок
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var one = function (x) { return typeof x === 'string' ? document.querySelector(x) : x || null; };
  // easing/standard cubic-bezier(.2,0,0,1): x = .6t(1−t)² + t³, y = 3t²(1−t) + t³
  function ease(x) {
    var a = 0, b = 1, t = x;
    for (var i = 0; i < 20; i++) { t = (a + b) / 2; if (.6 * t * (1 - t) * (1 - t) + t * t * t < x) a = t; else b = t; }
    return 3 * t * t * (1 - t) + t * t * t;
  }

  window.Carousel = function (o) {
    var vp = one(o.viewport), track = one(o.track) || vp, prev = one(o.prev), next = one(o.next);
    if (!vp || !track) return null;
    if (!document.getElementById('car-css')) { var st = document.createElement('style'); st.id = 'car-css'; st.textContent = CSS; document.head.appendChild(st); }
    var native = /auto|scroll/.test(getComputedStyle(vp).overflowX);
    var pos = 0, stops = [0], max = 0, idx = 0, raf = 0, aim = null, drag = null, block = false, off = [], snapOff = false;

    function on(el, ev, fn, opt) { if (!el) return; el.addEventListener(ev, fn, opt); off.push(function () { el.removeEventListener(ev, fn, opt); }); }
    function cards() {
      return [].slice.call(typeof o.items === 'string' ? track.querySelectorAll(o.items) : o.items || track.children).filter(function (c) { return c.offsetWidth; });
    }
    function clamp(x) { return Math.max(0, Math.min(max, x)); }
    function measure() {
      var cs = getComputedStyle(vp), list = cards();
      if (!list.length) { max = 0; stops = [0]; return; }
      var x0 = list[0].offsetLeft, last = list[list.length - 1];
      if (native) max = Math.max(0, vp.scrollWidth - vp.clientWidth);
      else max = Math.max(0, o.limit ? o.limit() : last.offsetLeft + last.offsetWidth - x0 - (vp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
      stops = [];
      list.forEach(function (c) { var s = Math.min(max, c.offsetLeft - x0); if (!stops.length || s - stops[stops.length - 1] > 1) stops.push(s); });
      if (max - stops[stops.length - 1] > 1) stops.push(max);
      vp.classList.toggle('car-on', max > 1); vp.classList.toggle('car-on--move', !native && max > 1);
    }
    function near(x) { var b = 0; stops.forEach(function (s, i) { if (Math.abs(s - x) < Math.abs(stops[b] - x)) b = i; }); return b; }
    function arrows() {
      var x = aim === null ? pos : aim;
      [[prev, x <= 1], [next, x >= max - 1]].forEach(function (a) {
        if (!a[0]) return;
        if ('disabled' in a[0]) a[0].disabled = a[1];
        a[0].setAttribute('aria-disabled', String(a[1]));
      });
      var i = near(x); if (i !== idx) { idx = i; if (o.onChange) o.onChange(i); }
    }
    function put(x) {
      pos = x;
      if (native) vp.scrollLeft = x; else track.style.transform = Math.abs(x) > .05 ? 'translate3d(' + (-x).toFixed(2) + 'px,0,0)' : '';
    }
    function snap(isOff) { if (native && snapOff !== isOff) { snapOff = isOff; vp.style.scrollSnapType = isOff ? 'none' : ''; } }
    function stop() { cancelAnimationFrame(raf); raf = 0; aim = null; }
    function to(x) {
      stop(); x = clamp(x);
      var from = native ? vp.scrollLeft : pos, t0 = 0;
      if (rm && rm.matches || Math.abs(from - x) < .5) { put(x); snap(false); arrows(); return; }
      aim = x; snap(true); arrows();
      raf = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var k = Math.min(1, (t - t0) / DUR);
        put(from + (x - from) * ease(k));
        if (k < 1) raf = requestAnimationFrame(step); else { aim = null; raf = 0; put(x); snap(false); arrows(); }
      });
    }
    function go(i) { measure(); to(stops[Math.max(0, Math.min(stops.length - 1, i))]); }
    function move(d) { measure(); go(near(aim === null ? pos : aim) + d); }
    function refresh() {
      if (drag) return;
      var i = idx; measure(); stop();
      put(clamp(native ? vp.scrollLeft : stops[Math.min(i, stops.length - 1)])); snap(false); arrows();
    }

    // перетаскивание
    on(vp, 'pointerdown', function (e) {
      block = false;
      if (e.button || !e.isPrimary || native && e.pointerType === 'touch' || e.target.closest('input, textarea, select')) return;
      measure(); if (max <= 1) return;
      var r = vp.getBoundingClientRect();
      if (native) pos = vp.scrollLeft;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, k: r.width / vp.offsetWidth || 1, log: [[e.timeStamp, e.clientX]], live: false };
    });
    on(window, 'pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.live) {
        if (Math.abs(dx) < SLOP) return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx) && e.pointerType !== 'mouse') { drag = null; return; }
        // подхват на ходу: ряд продолжает с того места, где его поймали
        stop(); if (native) pos = vp.scrollLeft;
        drag.from = pos; drag.x = e.clientX; dx = 0; drag.live = true; snap(true);
        vp.classList.add('car-drag'); try { vp.setPointerCapture(drag.id); } catch (err) {}
        var s = window.getSelection && getSelection(); if (s && s.removeAllRanges) s.removeAllRanges();
      }
      drag.log.push([e.timeStamp, e.clientX]); if (drag.log.length > 6) drag.log.shift();
      var x = drag.from - dx / drag.k;
      if (!native) { if (x < 0) x *= EDGE; else if (x > max) x = max + (x - max) * EDGE; }
      put(native ? clamp(x) : x);
    });
    function drop(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null; if (!d.live) return;
      vp.classList.remove('car-drag'); block = true; setTimeout(function () { block = false; }, 60); // клик приходит сразу после pointerup
      var a = d.log[0], b = d.log[d.log.length - 1], dt = b[0] - a[0], v = 0;
      if (dt > 0 && e.timeStamp - b[0] < 80) v = -(b[1] - a[1]) / dt / d.k; // px/мс; рука остановилась перед отпусканием: броска нет
      var i = near(clamp(pos + v * THROW)), was = near(d.from);
      if (i === was && Math.abs(v) > .3) i = was + (v > 0 ? 1 : -1); // короткий быстрый жест листает на одну
      to(stops[Math.max(0, Math.min(stops.length - 1, i))]);
    }
    on(window, 'pointerup', drop); on(window, 'pointercancel', drop);
    on(vp, 'click', function (e) { if (block) { block = false; e.preventDefault(); e.stopPropagation(); } }, true);
    on(vp, 'dragstart', function (e) { e.preventDefault(); });

    // стрелки
    [[prev, -1], [next, 1]].forEach(function (a) {
      var b = a[0]; if (!b) return;
      on(b, 'click', function (e) { e.preventDefault(); move(a[1]); });
      if (b.tagName !== 'BUTTON') on(b, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); move(a[1]); } });
    });
    // фокус с клавиатуры ушёл на карточку за краем: подвозим её
    on(track, 'focusin', function (e) {
      if (native || drag || !e.target.matches(':focus-visible')) return;
      vp.scrollLeft = 0;
      var c = cards().filter(function (x) { return x.contains(e.target); })[0]; if (!c) return;
      var r = c.getBoundingClientRect(), v = vp.getBoundingClientRect();
      if (r.left < v.left - 1 || r.right > v.right + 1) { measure(); to(c.offsetLeft - cards()[0].offsetLeft); }
    });
    if (native) on(vp, 'scroll', function () { if (!raf && !drag) { pos = vp.scrollLeft; arrows(); } }, { passive: true });
    on(window, 'resize', refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    refresh();

    return {
      go: go, next: function () { move(1); }, prev: function () { move(-1); }, index: function () { return idx; }, refresh: refresh,
      destroy: function () { stop(); off.forEach(function (f) { f(); }); if (!native) track.style.transform = ''; snap(false); vp.classList.remove('car-on', 'car-on--move', 'car-drag'); }
    };
  };
})();

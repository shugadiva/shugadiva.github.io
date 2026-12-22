// О компании: карусели сертификатов и команды, список «Офис» с фото, раскрывающиеся направления, высота страницы
(function () {
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var qa = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  // высота страницы живая (раскрытие направлений, загрузка шрифтов): body держит высоту .page, её считает fit() в proto.js
  var page = document.querySelector('.page'), last = 0;
  if ('ResizeObserver' in window) new ResizeObserver(function () {
    var h = page.offsetHeight; if (h === last) return; last = h; dispatchEvent(new Event('resize'));
  }).observe(page);

  // карусели: шаг стрелки это целые карточки, которые помещаются в ленту; на краю стрелка выключена
  qa('[data-car]').forEach(function (car) {
    var id = car.getAttribute('data-car'), prev = document.querySelector('[data-car-prev="' + id + '"]'), next = document.querySelector('[data-car-next="' + id + '"]');
    var items = qa('.ok-car__track > li', car);
    var max = function () { return car.scrollWidth - car.clientWidth; };
    var left = function (el) { return el.offsetLeft - items[0].offsetLeft; };
    function sync() { prev.disabled = car.scrollLeft < 2; next.disabled = car.scrollLeft > max() - 2; }
    function go(dir) {
      var x = car.scrollLeft, view = car.clientWidth - parseFloat(getComputedStyle(car).paddingLeft) * 2, to;
      if (dir > 0) { // первая карточка, которая не видна целиком, встаёт к левому краю
        var cut = items.filter(function (el) { return left(el) + el.offsetWidth > x + view + 2; })[0];
        to = cut ? Math.min(max(), left(cut)) : max(); if (to <= x + 2) to = max();
      } else { // назад на столько же: прежняя первая карточка остаётся видна последней
        var fit = items.filter(function (el) { var l = left(el); return l < x - 2 && x - l <= view + 2; })[0];
        to = fit ? left(fit) : 0;
      }
      car.scrollTo({ left: to, behavior: rm && rm.matches ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); }); next.addEventListener('click', function () { go(1); });
    car.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();

    // мышью ленту можно тянуть; палец и тачпад прокручивают её сами
    var sx = 0, sl = 0, on = false;
    car.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; on = true; sx = e.clientX; sl = car.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!on) return; var d = e.clientX - sx; if (Math.abs(d) > 4) { car.style.scrollSnapType = 'none'; car.scrollLeft = sl - d; } });
    addEventListener('pointerup', function () { if (on) { on = false; car.style.scrollSnapType = ''; } });
    car.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  // «Офис»: пункт переключает фото
  var rows = qa('[data-office]'), shots = qa('[data-office-img]');
  rows.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-office');
      rows.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      shots.forEach(function (i) { i.classList.toggle('is-on', i.getAttribute('data-office-img') === k); });
    });
  });

  // направления: открыта одна строка, повторный клик закрывает
  var dirs = qa('.ok-dir__i');
  dirs.forEach(function (it) {
    it.querySelector('.ok-dir__b').addEventListener('click', function () {
      var open = !it.classList.contains('is-open');
      dirs.forEach(function (x) {
        var on = x === it && open; x.classList.toggle('is-open', on);
        x.querySelector('.ok-dir__b').setAttribute('aria-expanded', on); x.querySelector('.ok-dir__w').inert = !on;
      });
    });
  });

  // ссылки на страницы, которых в прототипе нет, не бросают наверх
  qa('.ok a[href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
})();

// Первый экран: капсулы CAD/CAM парят и расходятся при прокрутке (приём с onething.framer.ai, решение Дианы 22.12.2026).
// Покой: translateY · −16 → 16 px · 5 с в одну сторону · ease-in-out, все в одном ритме. Прокрутка: каждая уезжает вверх со своей скоростью, ближние быстрее.
(function () {
  var hero = document.querySelector('.ok-hero'), caps = hero && [].slice.call(hero.querySelectorAll('.ok-cube'));
  if (!caps || !caps.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // добавка к скорости прокрутки по ширине капсулы: 60 px → 0,08, 180 px → 0,6
  var k = caps.map(function (c) { return .08 + Math.max(0, Math.min(1, (parseFloat(c.style.width) - 60) / 120)) * .52; });
  var seen = false, run = false, t0 = performance.now(), sy = null;
  function frame(t) {
    if (!seen) { run = false; return; }
    var y = Math.max(0, window.scrollY); sy = sy === null ? y : sy + (y - sy) * .18;
    var f = Math.sin((t - t0) / 5000 * Math.PI) * 16;
    caps.forEach(function (c, i) { c.style.translate = '0 ' + (f - sy * k[i]).toFixed(2) + 'px'; });
    requestAnimationFrame(frame);
  }
  caps.forEach(function (c) { c.style.willChange = 'translate'; });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen && !run) { run = true; requestAnimationFrame(frame); } }).observe(hero);
})();

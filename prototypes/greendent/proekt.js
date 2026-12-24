// Проекты / Проект / 1440 (Figma 2815:20034): кнопка «В корзину», «Хочу похожий проект» и «Подобрать модель» открывают заявку (proto.js), лайтбокс галереи
(function () {
  var P = 'assets/proekt/';
  // порядок лайтбокса: главное фото, 6 плиток галереи по макету, остальные фото проекта с прода (mos.greendent.ru/projects/15170/) без повторов
  var PH = ['main', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'lb01', 'lb02', 'lb03', 'lb04', 'lb05', 'lb07', 'lb08', 'lb09', 'lb11'];
  function ver(n) { return /^g\d$|^main$/.test(n) ? n === 'main' ? '?v=4' : '?v=3' : ''; }
  var lb = document.getElementById('pj-lb'), img = lb.querySelector('.pj-lb__img'), cap = lb.querySelector('.pj-lb__n'), cur = 0, back = null;
  function show(i) { cur = (i + PH.length) % PH.length; img.src = P + PH[cur] + '.webp' + ver(PH[cur]); img.alt = 'Стоун Дент, фото ' + (cur + 1); cap.textContent = (cur + 1) + ' из ' + PH.length; }
  function open(i) {
    back = document.activeElement; show(i); lb.hidden = false; void lb.offsetWidth; lb.classList.add('is-open');
    if (window.lenis) window.lenis.stop(); document.documentElement.style.overflow = 'hidden';
    lb.querySelector('.pj-lb__next').focus({ preventScroll: true });
  }
  function close() {
    lb.classList.remove('is-open'); lb.hidden = true;
    if (window.lenis) window.lenis.start(); document.documentElement.style.overflow = '';
    if (back) back.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-i]'); if (t && !lb.contains(t)) { open(+t.dataset.i); return; }
    var c = e.target.closest('.pj-tocart'); // «В корзину»: короткое подтверждение на самой кнопке
    if (c) {
      c.textContent = 'В\u00a0корзине'; c.classList.add('is-added');
      clearTimeout(c._t); c._t = setTimeout(function () { c.innerHTML = 'В&nbsp;корзину'; c.classList.remove('is-added'); }, 1600);
    }
  });
  lb.addEventListener('click', function (e) {
    if (e.target.closest('.pj-lb__x') || e.target === lb) close();
    else if (e.target.closest('.pj-lb__prev')) show(cur - 1);
    else if (e.target.closest('.pj-lb__next')) show(cur + 1);
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'Tab') { // фокус не уходит из лайтбокса
      var f = lb.querySelectorAll('button'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  // карусель «Что поставили»: общая carousel.js, окно с родной прокруткой
  if (window.Carousel) Carousel({ viewport: '.pj-eq', track: '.pj-eq__track', items: '.pj-prod', prev: '.pj-eq-prev', next: '.pj-eq-next' });

  // состояния по кадрам: ?photos=1|2|3 (мало фото, без «Ещё»), ?review=video-h|video-v (видеоотзыв)
  var q = new URLSearchParams(location.search), n = +q.get('photos'), rv = q.get('review'), gal = document.querySelector('.pj-gal');
  if (n >= 1 && n <= 3) {
    var keep = { 1: [3], 2: [0, 3], 3: [0, 2, 3] }[n]; gal.dataset.n = n;
    [].slice.call(gal.children).forEach(function (t, i) { t.hidden = keep.indexOf(i) < 0; });
  }
  if (rv === 'video-h' || rv === 'video-v') [].slice.call(document.querySelectorAll('[data-review]')).forEach(function (x) { x.hidden = x.dataset.review !== rv; });

  // вырез у последней плитки под её ширину на узких и широких окнах
  var cut = document.querySelector('.pj-tile__cut');
  function cutPath() {
    var w = cut.offsetWidth; if (!w) return;
    var x = function (v) { return (w - 432 + v).toFixed(2); };
    cut.style.clipPath = w === 432 ? '' : 'path("M12 0L' + x(420) + ' 0C' + x(426.628) + ' 0 ' + w + ' 5.372 ' + w + ' 12L' + w + ' 178C' + w + ' 189.046 ' + x(423.046) + ' 198 ' + x(412) + ' 198L' + x(307) + ' 198C' + x(289.326) + ' 198 ' + x(275) + ' 212.326 ' + x(275) + ' 230L' + x(275) + ' 250C' + x(275) + ' 261.046 ' + x(266.046) + ' 270 ' + x(255) + ' 270L12 270C5.372 270 0 264.628 0 258L0 12C0 5.372 5.372 0 12 0Z")';
  }
  addEventListener('resize', cutPath); cutPath();

  // плеер отзыва: настоящего видео нет, кадр стоит, пульт живой (пауза, перемотка, звук)
  (function () {
    var pl = document.getElementById('pj-pl'), time = pl.querySelector('.pj-pl__time'), seek = pl.querySelector('.pj-pl__seek'), play = pl.querySelector('.pj-pl__play');
    var LEN = { h: 84, v: 58 }, len = 84, at = 0, timer = 0, from = null;
    var mmss = function (s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    function draw() { time.textContent = mmss(at) + ' / ' + mmss(len); seek.value = at / len * 1000; seek.style.setProperty('--p', at / len * 100 + '%'); seek.setAttribute('aria-valuetext', time.textContent); }
    function run(on) { clearInterval(timer); pl.classList.toggle('is-playing', on); play.setAttribute('aria-label', on ? 'Пауза' : 'Смотреть'); if (on) timer = setInterval(function () { at = Math.min(len, at + .25); draw(); if (at >= len) run(false); }, 250); }
    function close() { run(false); pl.classList.remove('is-open'); setTimeout(function () { pl.hidden = true; }, 160); if (window.lenis) window.lenis.start(); document.documentElement.style.overflow = ''; if (from) from.focus({ preventScroll: true }); }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-video]'); if (!b) return;
      from = b; len = LEN[b.dataset.video]; at = 0; draw(); pl.classList.toggle('pj-pl--v', b.dataset.video === 'v');
      pl.hidden = false; void pl.offsetWidth; pl.classList.add('is-open'); run(true);
      if (window.lenis) window.lenis.stop(); document.documentElement.style.overflow = 'hidden'; play.focus({ preventScroll: true });
    });
    play.addEventListener('click', function () { if (at >= len) at = 0; run(!pl.classList.contains('is-playing')); });
    seek.addEventListener('input', function () { at = seek.value / 1000 * len; draw(); });
    pl.addEventListener('click', function (e) {
      if (e.target === pl || e.target.closest('.pj-pl__x')) { close(); return; }
      if (e.target.closest('.pj-pl__img')) play.click();
      var s = e.target.closest('[aria-pressed]'); if (s) s.setAttribute('aria-pressed', s.getAttribute('aria-pressed') !== 'true');
      if (e.target.closest('[aria-label="На весь экран"]')) { if (document.fullscreenElement) document.exitFullscreen(); else if (pl.requestFullscreen) pl.requestFullscreen(); }
    });
    pl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = pl.querySelectorAll('button, input'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  })();

  // шапка тёмнеет после тёмной полосы 200, как на акциях
  var nav = document.querySelector('.nav-layer .gh');
  function navSolid() { if (nav) nav.classList.toggle('is-solid', scrollY > 92); }
  addEventListener('scroll', navSolid, { passive: true }); addEventListener('resize', navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);

  function relayout() { window.dispatchEvent(new Event('resize')); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  addEventListener('load', relayout);
})();

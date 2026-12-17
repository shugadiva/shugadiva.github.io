// Проекты / Проект / 1440 (Figma 2815:20034): кнопка «В корзину», «Хочу похожий проект» и «Подобрать модель» открывают заявку (proto.js), лайтбокс галереи
(function () {
  var P = 'assets/proekt/';
  // порядок лайтбокса: главное фото, 6 плиток галереи по макету, остальные фото проекта с прода (mos.greendent.ru/projects/15170/) без повторов
  var PH = ['main', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'lb01', 'lb02', 'lb03', 'lb04', 'lb05', 'lb07', 'lb08', 'lb09', 'lb11'];
  function ver(n) { return /^g\d$|^main$/.test(n) ? n === 'main' ? '?v=3' : '?v=2' : ''; }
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

  // карусель «Что поставили»: стрелка листает на одну карточку, на краях гаснет (3262:6935)
  var eq = document.querySelector('.pj-eq'), eqP = document.querySelector('.pj-eq-prev'), eqN = document.querySelector('.pj-eq-next');
  function eqSync() { var max = eq.scrollWidth - eq.clientWidth; eqP.disabled = eq.scrollLeft < 2; eqN.disabled = eq.scrollLeft > max - 2; }
  function eqStep(d) {
    var c = eq.querySelectorAll('.pj-prod'), w = c[1].offsetLeft - c[0].offsetLeft, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    eq.scrollTo({ left: (Math.round(eq.scrollLeft / w) + d) * w, behavior: still ? 'auto' : 'smooth' });
  }
  eqP.addEventListener('click', function () { eqStep(-1); });
  eqN.addEventListener('click', function () { eqStep(1); });
  eq.addEventListener('scroll', eqSync, { passive: true }); addEventListener('resize', eqSync); eqSync();

  // шапка тёмнеет после тёмной полосы 200, как на акциях
  var nav = document.querySelector('.nav-layer .gh');
  function navSolid() { if (nav) nav.classList.toggle('is-solid', scrollY > 92); }
  addEventListener('scroll', navSolid, { passive: true }); addEventListener('resize', navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);

  function relayout() { window.dispatchEvent(new Event('resize')); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  addEventListener('load', relayout);
})();

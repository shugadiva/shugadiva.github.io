// Движение страницы. Всё считается от прокрутки, меняются только transform и opacity.
(function () {
  var js = document.documentElement.classList.contains('js'), $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, mix = function (a, b, t) { return a + (b - a) * t; }, seg = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var lenis = js && window.Lenis ? new Lenis({ lerp: .09 }) : null; window.lenis = lenis;
  if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('js-call')) return; var h = a.getAttribute('href'), t = h.length > 1 && $(h); e.preventDefault(); if (!t) return;
    lenis ? lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView();
  });

  var wide = matchMedia('(min-width: 900px)'), frames = [];
  // шапка: на светлом фоне плотнее; на телефоне вниз прячется, вверх возвращается
  var gh = $('.gh'), lastY = 0;
  frames.push(function (y) {
    var dark = document.elementsFromPoint(innerWidth / 2, 50).some(function (e) { return e.classList && e.classList.contains('dark') && !e.closest('dialog'); });
    gh.classList.toggle('is-solid', !dark);
    if (wide.matches || y < 80) { gh.classList.remove('is-up'); lastY = y; } else if (Math.abs(y - lastY) > 10) { gh.classList.toggle('is-up', y > lastY); lastY = y; }
  });

  // меню на телефоне
  var mb = $('.mm-btn'), mm = $('#mm');
  function menu(o) { mm.hidden = !o; mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'Закрыть меню' : 'Меню'); document.documentElement.style.overflow = o ? 'hidden' : ''; if (lenis) o ? lenis.stop() : lenis.start(); }
  mb.addEventListener('click', function () { menu(mm.hidden); }); mm.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); }, true);
  $('.mm__r[aria-expanded]').addEventListener('click', function () { var o = this.getAttribute('aria-expanded') !== 'true'; this.setAttribute('aria-expanded', o); $('#mm-co').hidden = !o; });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mm.hidden) { menu(false); mb.focus(); } }); wide.addEventListener('change', function () { menu(false); });

  // сцена: первый экран сжимается в карточку и уезжает, сменяются фразы, фото едут вверх. Всё в высотах сцены
  var jr = $('.jrn'), st = $('.jrn__st'), clip = $('.hero__clip'), cd = $('.hero__cd'), hst = $('.hero__st'), ht = $('.hero__t'), imp = $('.imp'), fls = $$('.fl', hst), phs = $$('.ph', jr), pics = $$('.fp', jr), mark = $('.why > .mark'), arc = $$('circle', mark)[1];
  var ease = function (t) { return t * t * (3 - 2 * t); };
  if (js) $$('.ph span', jr).forEach(function (s) { s.innerHTML = '<i>' + s.innerHTML + '</i>'; });
  pics.forEach(function (i, n) { i.classList.toggle('is-l', n % 2 === 1); });
  // на телефоне фото шире поля, поэтому каждое едет в своём окне: t над фразой, b между кольцом и пояснением. Текст и кольцо не перекрываются
  function slot(i, s, H) {
    var m = i.dataset.m.split(','), top = m[0] === 't', a = top ? 76 : H * .47 + 132, z = top ? H * .47 - 108 : H - 124, h = +i.style.getPropertyValue('--h'), k = Math.min(.52, (z - a) / h).toFixed(4);
    if (i.style.getPropertyValue('--m') !== k) i.style.setProperty('--m', k);
    var g = h * k, q = seg(s, +m[1], +m[2]), d = .24 / (m[2] - m[1]), e = ease(seg(q, 0, d)), o = m[2] > 5 ? 0 : ease(seg(q, 1 - d, 1)), rest = (a + z - g) / 2 + (z - a - g) * (.5 - q), y = rest + (z - rest) * (1 - e) - (rest + g - a) * o;
    i.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; i.style.clipPath = 'inset(' + Math.max(0, a - y).toFixed(1) + 'px 0 ' + Math.max(0, y + g - z).toFixed(1) + 'px 0)'; i.style.visibility = q <= 0 || q >= 1 ? 'hidden' : 'visible';
  }
  frames.push(function () {
    if (!js) return; var H = st.offsetHeight, W = st.clientWidth, s = -jr.getBoundingClientRect().top / H, small = !wide.matches; if (s > 6.1) return;
    var a = seg(s, 0, .6), b = ease(seg(s, .55, 1.35)), k = mix(1, small ? .62 : .64, b), w = mix(W, small ? 210 : 332, b), h = mix(H, small ? 270 : 410, b);
    ht.style.transform = 'translate3d(0,' + (-s * H).toFixed(1) + 'px,0)'; ht.style.visibility = s > .8 ? 'hidden' : '';
    // низ имплантата всегда под нижним краем кадра: сам снимок обрезан, срез не показываем
    var low = hst.offsetTop + imp.offsetTop + imp.offsetHeight, up = -(low - Math.min(low, H / 2 + h / k / 2 + 8)) * a, z = mix(mix(1, small ? 1.2 : 1.3, a), small ? 1.05 : 1.08, b);
    imp.style.transform = 'scale(' + z.toFixed(4) + ')'; hst.style.transform = 'translate3d(0,' + up.toFixed(1) + 'px,0)'; cd.style.opacity = seg(s, .45, 1.05).toFixed(3);
    fls.forEach(function (f) { var v = +f.dataset.v, d = f.offsetLeft + hst.offsetLeft < W / 2 ? -1 : 1, q = Math.min(s, 1.2) * H; f.style.transform = 'translate3d(' + (d * (q * v * .25 * (1 - b) + b * 150)).toFixed(1) + 'px,' + (-q * v * .35).toFixed(1) + 'px,0)'; });
    var x = mix(0, small ? -60 : -265 * Math.min(1, W / 1440), b), y = -Math.max(0, s - 1.1) * H * .95;
    clip.style.clipPath = 'inset(' + ((H - h / k) / 2).toFixed(1) + 'px ' + ((W - w / k) / 2).toFixed(1) + 'px)';
    clip.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')'; clip.style.visibility = y < -H / 2 - h ? 'hidden' : '';
    pics.forEach(function (i) {
      if (small) return slot(i, s, H); var y = (1 - (s - i.dataset.s)) * H; i.style.clipPath = ''; i.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; i.style.visibility = y > H || y + i.offsetHeight < 0 ? 'hidden' : 'visible';
    });
    phs.forEach(function (f) { f.classList.toggle('is-on', s >= +f.dataset.from && s < +f.dataset.to); f.classList.toggle('is-off', s >= +f.dataset.to); });
    mark.classList.toggle('is-on', s > 1.5); arc.setAttribute('stroke-dasharray', (seg(s, 1.5, 5) * 86).toFixed(1) + ' 100');
  });

  // история: прокрутка вниз двигает ленту вбок, вводная фраза наполняется цветом
  var hp = $('.hist__pin'), hs = $('.hist__st'), tr = $('.hist__tr'), say = $('.say p'), harc = $$('.say circle')[1], words = [], travel = 0;
  if (js) { say.innerHTML = say.innerHTML.split(/ (?![^<]*>)/).map(function (w) { return '<i>' + w + '</i>'; }).join(' '); words = $$('i', say); }
  function measure() { if (!js) return; travel = Math.max(0, tr.scrollWidth - hs.clientWidth); hp.style.height = hs.offsetHeight + travel + 'px'; }
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  frames.push(function () {
    if (!js) return; var t = hp.getBoundingClientRect().top, H = hs.offsetHeight, q = clamp(-t, 0, travel), n = seg(-t, -H * .55, H * .35) * words.length; if (t > H * 1.2 || t < -travel - H * 1.2) return;
    tr.style.transform = 'translate3d(' + (-q).toFixed(1) + 'px,0,0)'; words.forEach(function (w, i) { w.classList.toggle('on', i < n); }); harc.setAttribute('stroke-dasharray', (q / Math.max(1, travel) * 86).toFixed(1) + ' 100');
  });

  // направления: строка у середины экрана (или под курсором, в фокусе) меняет фото слева
  var rows = $$('.dir__p'), vs = $$('.dir__v span'), now = -1;
  function dir(n) { if (n === now) return; now = n; rows.forEach(function (r, i) { r.classList.toggle('is-now', i === n); vs[i].classList.toggle('is-on', i === n); }); }
  frames.push(function () { var m = innerHeight * .45, n = 0; rows.forEach(function (r, i) { if (r.getBoundingClientRect().top < m) n = i; }); dir(n); });
  rows.forEach(function (r, i) { r.addEventListener('mouseenter', function () { dir(i); }); r.addEventListener('focusin', function () { dir(i); }); });

  // лёгкий сдвиг отдельных фото
  var par = $$('[data-p]');
  frames.push(function () { if (!js) return; par.forEach(function (e) { var r = e.parentNode.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return; e.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - H / 2) * e.dataset.p).toFixed(1) + 'px,0)'; }); });

  // консультация: то же кольцо крупно за формой, раскрывается навстречу
  var c2 = $('#ring2'), ring2 = window.Ring && Ring(c2, { r: .62, w: .1, gap: .7, dark: 1, still: !js });
  frames.push(function () { if (!ring2) return; var a = c2.clientWidth / Math.max(1, c2.clientHeight), q = js ? seg(c2.getBoundingClientRect().top, innerHeight, 0) : 1, n = a < 1; ring2.set({ r: n ? .36 : mix(.33, .38, q), gap: mix(2.4, .8, q), rot: mix(1.2, -.1, q), w: n ? .055 : .06, y: n ? .08 : .1 }); });

  // обратный звонок
  var call = $('#call');
  $('.js-call').addEventListener('click', function (e) { e.preventDefault(); if (lenis) lenis.stop(); call.showModal(); });
  $('.call__x').addEventListener('click', function () { call.close(); }); call.addEventListener('click', function (e) { if (e.target === call) call.close(); }); call.addEventListener('close', function () { if (lenis) lenis.start(); });

  // появление блоков, один раз
  if (js) {
    $$('.num__l, .rows, .val, .prj__l, .evs__l').forEach(function (l) { $$('.rv', l).forEach(function (e, i) { e.style.setProperty('--d', Math.min(i, 2) * 60 + 'ms'); }); });
    $$('.men').forEach(function (m) { $$('.man', m).forEach(function (e, i) { e.style.setProperty('--d', i * 50 + 'ms'); }); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '100000px 0px -10% 0px' });
    $$('.rv, .men').forEach(function (e) { io.observe(e); });
  }

  // формы: телефон и согласие обязательны, отправлять пока некуда
  function form(f, field, test, okText) {
    if (!f) return; f.addEventListener('submit', function (e) {
      e.preventDefault(); var old = $('.msg', f); if (old) old.remove(); var i = $(field, f), c = $('.check-input', f), m = document.createElement('p'); m.className = 'msg';
      var bad = !test(i.value) ? [i, 'Проверьте ' + (i.type === 'email' ? 'адрес почты' : 'номер телефона')] : c && !c.checked ? [c, 'Отметьте согласие на\u00a0обработку данных'] : null;
      if (bad) { m.setAttribute('role', 'alert'); m.textContent = bad[1]; f.appendChild(m); bad[0].focus(); return; }
      m.className += ' msg--ok'; m.setAttribute('role', 'status'); m.textContent = okText; f.replaceChildren(m);
    });
  }
  form($('#consult .bt__form'), '[name=phone]', function (v) { return v.replace(/\D/g, '').length >= 10; }, 'Спасибо, заявка принята. Скоро перезвоним');
  form($('.call__f'), '[name=phone]', function (v) { return v.replace(/\D/g, '').length >= 10; }, 'Спасибо, скоро перезвоним');
  form($('.bt__subform'), 'input[type=email], .subscribe-input', function (v) { return /^\S+@\S+\.\S+$/.test(v); }, 'Спасибо, вы\u00a0подписаны');

  var prev = -1, pw = 0;
  function tick() { var y = scrollY; if (y !== prev || innerWidth !== pw) { prev = y; pw = innerWidth; frames.forEach(function (f) { f(y); }); } requestAnimationFrame(tick); }
  tick();
})();

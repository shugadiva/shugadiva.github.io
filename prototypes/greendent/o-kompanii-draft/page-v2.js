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

  // первый экран: имплантат уходит медленнее страницы, заготовки расходятся, размытые быстрее
  var hero = $('.hero'), imp = $('.imp'), fls = $$('.fl', hero);
  frames.push(function (y) {
    if (!js || y > hero.offsetHeight + 50) return; var m = hero.clientWidth / 2, box = fls[0].parentNode.offsetLeft;
    imp.style.transform = 'translate3d(0,' + (y * .22).toFixed(1) + 'px,0)';
    fls.forEach(function (f) { var v = +f.dataset.v, s = f.offsetLeft + box < m ? -1 : 1; f.style.transform = 'translate3d(' + (s * y * v * .5).toFixed(1) + 'px,' + (-y * v).toFixed(1) + 'px,0)'; });
  });

  // офис: фото едут вверх сквозь закреплённые фразы
  var pin = $('.jr__pin'), phs = $$('.ph', pin), pics = $$('.jr__pics img', pin);
  if (js) $$('.ph span', pin).forEach(function (s) { s.innerHTML = '<i>' + s.innerHTML + '</i>'; });
  frames.push(function () {
    if (!js || !wide.matches) { pics.forEach(function (i) { i.style.transform = i.style.visibility = ''; }); return; }
    var H = innerHeight, p = -pin.getBoundingClientRect().top / (pin.offsetHeight - H) * 3.7; // 3.7 шага на весь ход, от высоты окна не зависит
    pics.forEach(function (i) { var q = (p - i.dataset.s) * i.dataset.v, y = (1 - q) * H; i.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; i.style.visibility = q < 0 || y + i.offsetHeight < 0 ? 'hidden' : 'visible'; });
    phs.forEach(function (f) { f.classList.toggle('is-on', p >= +f.dataset.from && p < +f.dataset.to); f.classList.toggle('is-off', p >= +f.dataset.to); });
  });

  // история: прокрутка вниз двигает ленту вбок
  var hp = $('.hist__pin'), hs = $('.hist__stage'), tr = $('.hist__track'), travel = 0, off = 0;
  function measure() {
    if (!js) return; if (!wide.matches) { hp.style.height = tr.style.transform = ''; return; }
    travel = Math.max(0, tr.scrollWidth - document.documentElement.clientWidth); off = parseFloat(getComputedStyle(hs).top) || 0; hp.style.height = hs.offsetHeight + travel + 'px';
  }
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  frames.push(function () { if (js && wide.matches) tr.style.transform = 'translate3d(' + (-clamp(off - hp.getBoundingClientRect().top, 0, travel)).toFixed(1) + 'px,0,0)'; });

  // направления: вкладки, стрелки, Home и End
  var dir = $('#dir'), tabs = $$('[role=tab]', dir), pans = $$('.dir__p', dir); dir.classList.add('tabs');
  function tab(n, focus) { tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; pans[i].classList.toggle('is-on', i === n); }); if (focus) tabs[n].focus(); }
  tabs.forEach(function (t, i) {
    pans[i].setAttribute('role', 'tabpanel'); pans[i].setAttribute('aria-labelledby', t.id);
    t.addEventListener('click', function () { tab(i); });
    t.addEventListener('keydown', function (e) { var L = tabs.length, n = { ArrowDown: (i + 1) % L, ArrowRight: (i + 1) % L, ArrowUp: (i + L - 1) % L, ArrowLeft: (i + L - 1) % L, Home: 0, End: L - 1 }[e.key]; if (n !== undefined) { e.preventDefault(); tab(n, true); } });
  });

  // консультация: то же кольцо крупно за формой, раскрывается навстречу
  var c2 = $('#ring2'), ring2 = window.Ring && Ring(c2, { r: .62, w: .1, gap: .7, dark: 1, still: !js });
  frames.push(function () { if (!ring2) return; var a = c2.clientWidth / Math.max(1, c2.clientHeight), q = js ? seg(c2.getBoundingClientRect().top, innerHeight, 0) : 1, n = a < 1; ring2.set({ r: n ? .42 : mix(.5, .66, q), gap: mix(2.4, .8, q), rot: mix(1.2, -.35, q), w: n ? .055 : .085, y: n ? .02 : .1 }); });

  // обратный звонок
  var call = $('#call');
  $('.js-call').addEventListener('click', function (e) { e.preventDefault(); if (lenis) lenis.stop(); call.showModal(); });
  $('.call__x').addEventListener('click', function () { call.close(); }); call.addEventListener('click', function (e) { if (e.target === call) call.close(); }); call.addEventListener('close', function () { if (lenis) lenis.start(); });

  // появление блоков, один раз
  if (js) {
    $$('.why__r, .why__n, .rows, .key__c ol, .val, .cards').forEach(function (l) { $$('.rv', l).forEach(function (e, i) { e.style.setProperty('--d', Math.min(i, 2) * 60 + 'ms'); }); });
    $$('.men').forEach(function (m) { $$('.man', m).forEach(function (e, i) { e.style.setProperty('--d', i * 50 + 'ms'); }); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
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

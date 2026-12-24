// Контакты / 1440 (Figma 3786:2451): форма заявки с живой проверкой и «Отправлено», списки, адреса с картой, прокрутка к форме и адресам.
// Обязательны только телефон и согласие: имя, почта, специализация и тема по желанию
(function () {
  var page = document.querySelector('.page'), card = document.getElementById('lead'), form = card && card.querySelector('form.kt-lead');
  if (!form) return;
  var refit = function () { dispatchEvent(new Event('resize')); };
  var digits = function (v) { return v.replace(/\D/g, ''); };
  var RULES = {
    phone: function (v) { var d = digits(v); return d.length === 11 || d.length === 10 && !/^[78]/.test(d); },
    email: function (v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  };
  var touched = {};
  function check(name) {
    var inp = form.elements[name], ok = RULES[name](inp.value), f = inp.closest('.kt-f');
    f.classList.toggle('is-error', !ok);
    if (ok) inp.removeAttribute('aria-invalid'); else inp.setAttribute('aria-invalid', 'true');
    return ok;
  }
  function checkAgree() {
    var a = form.elements.agree, ok = a.checked, l = a.closest('.kt-chk');
    l.classList.toggle('is-error', !ok);
    if (ok) a.removeAttribute('aria-invalid'); else a.setAttribute('aria-invalid', 'true');
    return ok;
  }
  // живая проверка: поле проверяется после первого ухода из него, дальше на каждый ввод
  Object.keys(RULES).forEach(function (n) {
    var inp = form.elements[n];
    inp.addEventListener('blur', function () { if (inp.value.trim() || touched[n]) { touched[n] = true; check(n); refit(); } });
    inp.addEventListener('input', function () { if (touched[n]) { check(n); refit(); } });
  });
  // телефон: +7 и группы цифр по ходу ввода
  form.elements.phone.addEventListener('input', function () {
    var d = digits(this.value); if (!d) return;
    if (d[0] === '8' || d[0] === '7') d = d.slice(1); d = d.slice(0, 10);
    var out = '+7';
    if (d.length) out += ' ' + d.slice(0, 3);
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    this.value = out;
  });
  form.elements.agree.addEventListener('change', function () { if (touched.agree) { checkAgree(); refit(); } });

  // списки «Специализация» и «Тема обращения»: клик, стрелки, Home и End, Enter или пробел, Esc, набор первых букв
  var selects = [].map.call(form.querySelectorAll('.kt-sel'), function (sel) {
    var box = sel.querySelector('.kt-f__box'), val = sel.querySelector('.kt-sel__v'), hid = sel.querySelector('input'), list = sel.querySelector('ul');
    var opts = [].slice.call(list.children), active = 0, buf = '', bt;
    function mark(i, scroll) {
      active = (i + opts.length) % opts.length;
      opts.forEach(function (o, k) { o.classList.toggle('is-active', k === active); });
      box.setAttribute('aria-activedescendant', opts[active].id);
      if (scroll) { var o = opts[active]; if (o.offsetTop < list.scrollTop + 8) list.scrollTop = o.offsetTop - 8; else if (o.offsetTop + o.offsetHeight > list.scrollTop + list.clientHeight - 8) list.scrollTop = o.offsetTop + o.offsetHeight - list.clientHeight + 8; }
    }
    function show() { val.textContent = hid.value || (list.hidden ? '' : sel.dataset.hint) || sel.dataset.empty; } // в открытом пустом списке «Выберите из списка»
    function open() { list.hidden = false; show(); sel.classList.add('is-open'); box.setAttribute('aria-expanded', 'true'); mark(Math.max(0, opts.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; })), true); }
    function close() { list.hidden = true; show(); sel.classList.remove('is-open'); box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); }
    function set(v) { hid.value = v; show(); sel.classList.toggle('is-filled', !!v); sel.classList.toggle('is-default', v === sel.dataset.default); opts.forEach(function (o) { o.setAttribute('aria-selected', String(o.textContent === v)); }); }
    box.addEventListener('click', function () { if (list.hidden) open(); else close(); });
    box.addEventListener('blur', close);
    box.addEventListener('keydown', function (e) {
      var k = e.key, shut = list.hidden;
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (shut) open(); else mark(active + (k === 'ArrowDown' ? 1 : -1), true); }
      else if (!shut && (k === 'Home' || k === 'End')) { e.preventDefault(); mark(k === 'Home' ? 0 : opts.length - 1, true); }
      else if (!shut && (k === 'Enter' || k === ' ')) { e.preventDefault(); set(opts[active].textContent); close(); }
      else if (!shut && k === 'Escape') { e.preventDefault(); close(); }
      else if (k.length === 1 && k !== ' ') {
        if (shut) open(); buf += k.toLowerCase(); clearTimeout(bt); bt = setTimeout(function () { buf = ''; }, 600);
        var i = opts.findIndex(function (o) { return o.textContent.toLowerCase().indexOf(buf) === 0; }); if (i >= 0) mark(i, true);
      }
    });
    list.addEventListener('mousedown', function (e) { e.preventDefault(); });
    list.addEventListener('mousemove', function (e) { var o = e.target.closest('li'); if (o) mark(opts.indexOf(o)); });
    list.addEventListener('click', function (e) { var o = e.target.closest('li'); if (o) { set(o.textContent); close(); } });
    sel.classList.toggle('is-default', hid.value === sel.dataset.default);
    return function () { set(sel.dataset.default); };
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    Object.keys(RULES).forEach(function (n) { touched[n] = true; if (!check(n)) bad.push(form.elements[n]); });
    touched.agree = true; if (!checkAgree()) bad.push(form.elements.agree);
    refit();
    if (bad.length) { bad[0].focus({ preventScroll: true }); return; }
    var btn = form.querySelector('[type="submit"]'); btn.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      var ok = document.createElement('div'); ok.className = 'kt-ok'; ok.setAttribute('role', 'status'); ok.tabIndex = -1;
      ok.innerHTML = '<span class="kt-ok__badge"><img src="assets/home/modal-icon-check.svg" alt="" width="16" height="16"></span>' +
        '<p class="kt-ok__title h-m">Заявка отправлена</p>' +
        '<p class="kt-ok__text t-m">Менеджер позвонит в&nbsp;рабочее время и&nbsp;ответит на&nbsp;вопросы. Если&nbsp;срочно, звоните 8&nbsp;495&nbsp;120-09-69</p>' +
        '<button type="button" class="kt-btn kt-btn--dark l-m">Отправить ещё&nbsp;одну' + form.querySelector('.kt-btn__circle').outerHTML + '</button>';
      form.hidden = true; form.after(ok); ok.focus({ preventScroll: true }); refit();
      ok.querySelector('button').addEventListener('click', function () {
        ok.remove(); form.reset(); selects.forEach(function (r) { r(); }); touched = {}; btn.removeAttribute('aria-busy');
        form.querySelectorAll('.is-error').forEach(function (el) { el.classList.remove('is-error'); });
        form.hidden = false; refit(); form.elements.name.focus({ preventScroll: true });
      });
    }, 500);
  });

  // «Перейти к форме» и «Как добраться»: плавно к блоку (под закреплённой шапкой), у формы ещё фокус в первое поле
  var NAV_GAP = 16 + 68 + 32; // верх шапки, её высота и воздух над блоком
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  function go(el, target) {
    var z = page.getBoundingClientRect().width / page.offsetWidth || 1;
    var y = (window.pageYOf ? window.pageYOf(el) : el.getBoundingClientRect().top + scrollY) - NAV_GAP * z;
    var done = function () { if (target) target.focus({ preventScroll: true }); };
    if (rm && rm.matches) { scrollTo(0, y); done(); return; }
    if (window.lenis) { window.lenis.scrollTo(y, { duration: 1.2, onComplete: done }); return; }
    scrollTo({ top: y, behavior: 'smooth' }); setTimeout(done, 800);
  }
  document.querySelectorAll('.js-to-form').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(card, form.hidden ? card.querySelector('.kt-ok button') : form.elements.name); });
  });
  document.querySelectorAll('.js-to-addr').forEach(function (b) { b.addEventListener('click', function () { go(document.getElementById('addresses')); }); });

  // Адреса: клик по карточке делает её тёмной и показывает её карту
  document.querySelectorAll('.js-loc').forEach(function (loc) {
    var picks = [].slice.call(loc.querySelectorAll('.loc-card__pick')), maps = [].slice.call(loc.querySelectorAll('.loc-map img'));
    picks.forEach(function (p, i) {
      p.addEventListener('click', function () {
        picks.forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === i)); x.closest('.loc-card').classList.toggle('is-on', k === i); });
        maps.forEach(function (m, k) { m.classList.toggle('is-on', k === i); m.setAttribute('aria-hidden', String(k !== i)); });
      });
    });
  });

  // шапка темнеет, когда доходит до светлой панели (верх панели 472); proto.js считает по герою Главной, переопределяем после него
  var nav = document.querySelector('.nav-layer .gh'), panel = document.querySelector('.kt-panel');
  function navSolid() { var z = page.getBoundingClientRect().width / page.offsetWidth || 1; if (nav) nav.classList.toggle('is-solid', scrollY / z > panel.offsetTop + panel.offsetParent.offsetTop - 84 - 24); }
  addEventListener('scroll', navSolid, { passive: true }); addEventListener('resize', navSolid); navSolid();
  if (window.lenis) window.lenis.on('scroll', navSolid);
})();

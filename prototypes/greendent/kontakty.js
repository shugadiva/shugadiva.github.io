// Контакты / 1440 (Figma 2727:14449): форма заявки с живой проверкой и «Отправлено», «Перейти к форме» из CTA 2868:3200
(function () {
  var page = document.querySelector('.page'), card = document.getElementById('lead'), form = card && card.querySelector('form.kt-lead');
  if (!form) return;
  var refit = function () { dispatchEvent(new Event('resize')); };
  var digits = function (v) { return v.replace(/\D/g, ''); };
  var RULES = {
    name: function (v) { return v.trim().length > 0; },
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
        '<p class="kt-ok__text t-m">Менеджер позвонит в&nbsp;рабочее время и&nbsp;ответит на&nbsp;вопросы. Если срочно, звоните 8&nbsp;495&nbsp;120-09-69</p>' +
        '<button type="button" class="kt-btn l-m">Отправить ещё одну<span class="kt-btn__circle"><img alt="" src="assets/home/header-chevron-right.svg?v=1" width="16" height="16"></span></button>';
      form.hidden = true; form.after(ok); ok.focus({ preventScroll: true }); refit();
      ok.querySelector('button').addEventListener('click', function () {
        ok.remove(); form.reset(); touched = {}; btn.removeAttribute('aria-busy');
        form.querySelectorAll('.is-error').forEach(function (el) { el.classList.remove('is-error'); });
        form.hidden = false; refit(); form.elements.name.focus({ preventScroll: true });
      });
    }, 500);
  });

  // «Перейти к форме»: плавно к карточке формы (под закреплённой шапкой) и фокус в первое поле
  var NAV_GAP = 16 + 68 + 32; // верх шапки, её высота и воздух над карточкой
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.js-to-form').forEach(function (b) {
    b.addEventListener('click', function () {
      var z = page.getBoundingClientRect().width / page.offsetWidth || 1;
      var y = (window.pageYOf ? window.pageYOf(card) : card.getBoundingClientRect().top + scrollY) - NAV_GAP * z;
      var target = form.hidden ? card.querySelector('.kt-ok button') : form.elements.name;
      var done = function () { target.focus({ preventScroll: true }); };
      if (rm && rm.matches) { scrollTo(0, y); done(); return; }
      if (window.lenis) { window.lenis.scrollTo(y, { duration: 1.2, onComplete: done }); return; }
      scrollTo({ top: y, behavior: 'smooth' }); setTimeout(done, 800);
    });
  });
})();

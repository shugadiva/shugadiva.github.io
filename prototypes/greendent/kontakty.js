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

  // «Тема обращения» (3262:7016, 3262:7084): список тем, ввод фильтрует его; нет точного совпадения, значит строка «Вписать «…»»
  var TOPICS = ['Покупка оборудования', 'Проектирование', 'Лицензирование', 'Лизинг', 'Доставка', 'Сервис'];
  var sel = form.querySelector('.kt-sel'), topic = form.elements.topic, list = sel.querySelector('.kt-sel__list'), topicValue = '', opts = [], active = 0, typed = false;
  var low = function (s) { return s.trim().toLowerCase().replace(/ё/g, 'е'); };
  function drawTopics() {
    var v = typed ? topic.value.trim() : '', q = low(v);
    opts = TOPICS.filter(function (t) { return !q || low(t).indexOf(q) >= 0; }).map(function (t) { return { value: t, label: t }; });
    if (q && !TOPICS.some(function (t) { return low(t) === q; })) opts.push({ value: v, label: 'Вписать «' + v + '»' });
    active = Math.max(0, Math.min(active, opts.length - 1));
    list.textContent = '';
    opts.forEach(function (o, i) {
      var li = document.createElement('li'); li.className = 'kt-sel__opt' + (i === active ? ' is-active' : ''); li.id = 'kt-topic-' + i;
      li.setAttribute('role', 'option'); li.setAttribute('aria-selected', o.value === topicValue); li.textContent = o.label; list.appendChild(li);
    });
    topic.setAttribute('aria-activedescendant', 'kt-topic-' + active);
  }
  function setActive(i) {
    active = i;
    [].forEach.call(list.children, function (li, k) { li.classList.toggle('is-active', k === i); });
    topic.setAttribute('aria-activedescendant', 'kt-topic-' + i);
  }
  function openTopics() {
    if (!list.hidden) return;
    typed = false; active = Math.max(0, TOPICS.indexOf(topicValue)); drawTopics();
    list.hidden = false; sel.classList.add('is-open'); topic.placeholder = 'Выберите или впишите'; topic.setAttribute('aria-expanded', 'true');
  }
  // закрытие: введённый текст остаётся своей темой, пустое поле сбрасывает выбор
  function closeTopics(value) {
    if (list.hidden) return;
    topicValue = value === undefined ? topic.value.trim() : value; topic.value = topicValue;
    list.hidden = true; sel.classList.remove('is-open'); sel.classList.toggle('is-filled', !!topicValue);
    topic.placeholder = 'Тема обращения'; topic.setAttribute('aria-expanded', 'false'); topic.removeAttribute('aria-activedescendant');
  }
  topic.addEventListener('focus', openTopics);
  topic.addEventListener('blur', function () { closeTopics(); });
  topic.addEventListener('input', function () { openTopics(); typed = true; active = 0; drawTopics(); });
  topic.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (list.hidden) { openTopics(); return; }
      setActive((active + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length);
    } else if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); closeTopics(opts[active].value); }
    else if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); closeTopics(topicValue); }
  });
  // клик по открытому полю закрывает список, по закрытому открывает
  sel.querySelector('.kt-f__box').addEventListener('mousedown', function (e) {
    if (document.activeElement !== topic) return;
    if (list.hidden) openTopics(); else if (e.target !== topic) { e.preventDefault(); closeTopics(); }
  });
  list.addEventListener('mousedown', function (e) { e.preventDefault(); });
  list.addEventListener('mousemove', function (e) { var li = e.target.closest('li'); if (li) setActive([].indexOf.call(list.children, li)); });
  list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) closeTopics(opts[[].indexOf.call(list.children, li)].value); });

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
        ok.remove(); form.reset(); topicValue = ''; sel.classList.remove('is-filled'); touched = {}; btn.removeAttribute('aria-busy');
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

// Модалка «Задайте вопрос менеджеру» для страниц акций, два вида:
//   data-vopros="spec"  со списком специализаций: кнопка «Консультация» в шапке, тема вопроса ещё неизвестна;
//   data-vopros=""      без него: заявка по конкретной акции или товару.
// Прототип, отправки нет. Обязательные поля: телефон, вопрос, согласие. Перехватывает .js-lead-open раньше общей модалки proto.js.
(function () {
  var N = '\u00a0';
  var SPEC = ['Хирург/имплантолог', 'Ортопед', 'Терапевт/эндодонтист', 'Гигиенист', 'Пародонтолог', 'Ортодонт', 'Эстетическая' + N + 'стоматология', 'Детский' + N + 'стоматолог', 'Зубной' + N + 'техник', 'Менеджмент', 'Ассистент', 'Сестринское' + N + 'дело', 'Администратор', 'Владелец/руководитель'];
  var field = function (n, l, extra, err) { return '<div><label class="vq__f"><span class="vq__l m">' + l + '</span><input name="' + n + '" ' + extra + '></label>' + (err ? '<p class="vq__e s" role="alert" hidden>' + err + '</p>' : '') + '</div>'; };
  var root = document.createElement('div'); root.className = 'vq'; root.hidden = true;
  root.innerHTML =
    '<div class="vq__card" role="dialog" aria-modal="true" aria-labelledby="vq-h" tabindex="-1">' +
    '<div class="vq__head"><div class="vq__h" data-v="form"><h2 id="vq-h">Задайте вопрос менеджеру</h2><p class="m">Ответим по&nbsp;телефону или&nbsp;на&nbsp;почту</p></div>' +
    '<div class="vq__ok" data-v="ok" role="status" hidden><i><img src="assets/home/modal-icon-check.svg" alt="" width="16" height="16"></i><p class="t">Вопрос отправлен</p><p class="m">Мы&nbsp;свяжемся с&nbsp;вами в&nbsp;рабочее время</p></div>' +
    '<button type="button" class="vq__x" aria-label="Закрыть"><img src="assets/home/modal-icon-close.svg" alt="" width="20" height="20"></button></div>' +
    '<form class="vq__form" data-v="form" novalidate>' +
    '<div class="vq__row">' + field('name', 'Имя', 'autocomplete="name"') + field('phone', 'Телефон&nbsp;*', 'type="tel" inputmode="tel" autocomplete="tel" value="+7" required', 'Введите номер полностью') + '</div>' +
    field('email', 'E-mail', 'type="email" autocomplete="email"') +
    '<div class="vq__sel"><button type="button" class="vq__sbtn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="vq-list" aria-label="Специализация"><span class="vq__l m">Специализация</span><span class="vq__sv m">Выберите из&nbsp;списка</span><img src="assets/akcii/akcii-chevron-down.svg" alt="" width="16" height="16"></button>' +
    '<ul class="vq__list m" id="vq-list" role="listbox" data-lenis-prevent>' + SPEC.map(function (s, i) { return '<li class="vq__opt" id="vq-o' + i + '" role="option" aria-selected="false">' + s + '</li>'; }).join('') + '</ul></div>' +
    '<div><label class="vq__f vq__f--area"><span class="vq__l m">Вопрос&nbsp;*</span><textarea name="q" required></textarea></label><p class="vq__e s" role="alert" hidden>Напишите вопрос</p></div>' +
    '<div><label class="vq__c"><input type="checkbox" name="agree" required><span class="vq__box"></span><span class="s">Нажимая кнопку «Отправить», я&nbsp;даю&nbsp;своё согласие на&nbsp;обработку моих персональных данных в&nbsp;соответствии с&nbsp;Федеральным законом от&nbsp;27.07.2006&nbsp;года №&nbsp;152‑ФЗ «О&nbsp;персональных данных», на&nbsp;условиях и&nbsp;для&nbsp;целей, определённых в&nbsp;<a href="#">Согласии на&nbsp;обработку персональных&nbsp;данных</a>&nbsp;*</span></label><p class="vq__e s" role="alert" hidden>Без&nbsp;согласия отправить вопрос нельзя</p></div>' +
    '<label class="vq__c"><input type="checkbox" name="ads"><span class="vq__box"></span><span class="s">Я&nbsp;соглашаюсь на&nbsp;получение рекламно-информационных материалов</span></label>' +
    '</form>' +
    '<div class="vq__sub" data-v="form"><button type="button" class="vq__btn vq__send">Отправить</button><a class="s" href="#">Сообщить о&nbsp;нарушении</a></div>' +
    '<div data-v="ok" hidden><button type="button" class="vq__btn vq__close">Хорошо</button></div></div>';
  document.body.appendChild(root);
  var $ = function (s) { return root.querySelector(s); }, all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var form = $('form'), el = form.elements, sel = $('.vq__sel'), sbtn = $('.vq__sbtn'), list = $('.vq__list'), opts = all('.vq__opt'), act = -1, last = null, timer;

  function view(ok) { all('[data-v]').forEach(function (x) { x.hidden = (x.dataset.v === 'ok') !== ok; }); }
  function fill(i) { i.closest('.vq__f').classList.toggle('is-filled', !!i.value); }
  function bad(i, on) {
    var box = i.closest('div'); box.classList.toggle('is-error', on);
    var e = box.querySelector('.vq__e'); if (e) e.hidden = !on;
    if (on) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
  }
  function open(spec) {
    clearTimeout(timer); last = document.activeElement; form.reset(); view(false);
    [el.name, el.phone, el.email, el.q].forEach(function (i) { fill(i); bad(i, false); }); bad(el.agree, false);
    pick(-1); drop(false); sel.hidden = !spec;
    root.hidden = false; void root.offsetWidth; root.classList.add('is-open');
    if (window.lenis) window.lenis.stop(); document.documentElement.style.overflow = 'hidden';
    $('.vq__card').focus({ preventScroll: true });
  }
  function close() {
    root.classList.remove('is-open'); timer = setTimeout(function () { root.hidden = true; }, 160);
    if (window.lenis) window.lenis.start(); document.documentElement.style.overflow = '';
    if (last && last.focus) last.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.js-lead-open, [data-vopros]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(b.dataset.vopros ? b.dataset.vopros === 'spec' : !!b.closest('.gh, .nav-layer'));
  }, true);

  // список: мышь и клавиатура
  function mark(i) { act = i; opts.forEach(function (o, k) { o.classList.toggle('is-act', k === i); }); if (i >= 0) { sbtn.setAttribute('aria-activedescendant', opts[i].id); opts[i].scrollIntoView({ block: 'nearest' }); } else sbtn.removeAttribute('aria-activedescendant'); }
  function drop(on) { sel.classList.toggle('is-open', on); sbtn.setAttribute('aria-expanded', on); if (on) { var k = opts.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; }); mark(k); if (k < 0) list.scrollTop = 0; } }
  function pick(i) { opts.forEach(function (o, k) { o.setAttribute('aria-selected', k === i); }); sbtn.classList.toggle('is-filled', i >= 0); $('.vq__sv').textContent = i < 0 ? 'Выберите из' + N + 'списка' : SPEC[i]; }
  sbtn.addEventListener('click', function () { drop(!sel.classList.contains('is-open')); });
  sbtn.addEventListener('keydown', function (e) {
    var on = sel.classList.contains('is-open');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!on) drop(true); else mark((act + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length); }
    else if ((e.key === 'Enter' || e.key === ' ') && on) { e.preventDefault(); if (act >= 0) pick(act); drop(false); }
    else if (e.key === 'Escape' && on) { e.stopPropagation(); drop(false); }
    else if (e.key === 'Tab' && on) drop(false);
  });
  list.addEventListener('pointermove', function (e) { var o = e.target.closest('.vq__opt'); if (o) { var i = opts.indexOf(o); if (i !== act) { act = i; opts.forEach(function (x, k) { x.classList.toggle('is-act', k === i); }); } } });
  list.addEventListener('click', function (e) { var o = e.target.closest('.vq__opt'); if (!o) return; pick(opts.indexOf(o)); drop(false); sbtn.focus({ preventScroll: true }); });

  form.addEventListener('input', function (e) { var i = e.target; if (i.type === 'checkbox') { if (i.name === 'agree') bad(i, false); } else { fill(i); bad(i, false); } });
  form.addEventListener('submit', send);
  $('.vq__send').addEventListener('click', send);
  function send(e) {
    e.preventDefault(); var wrong = [];
    if (el.phone.value.replace(/\D/g, '').length < 11) wrong.push(el.phone);
    if (!el.q.value.trim()) wrong.push(el.q);
    if (!el.agree.checked) wrong.push(el.agree);
    wrong.forEach(function (i) { bad(i, true); });
    if (wrong.length) { wrong[0].focus({ preventScroll: true }); return; }
    view(true); $('.vq__close').focus({ preventScroll: true });
  }
  root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
  root.addEventListener('click', function (e) {
    if (e.target.closest('.vq__x, .vq__close')) { close(); return; }
    if (e.target.closest('a[href="#"]')) e.preventDefault();
    if (!e.target.closest('.vq__sel')) drop(false);
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(root.querySelectorAll('button, input, textarea, a')).filter(function (x) { return x.offsetParent !== null; }), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === $('.vq__card'))) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
})();

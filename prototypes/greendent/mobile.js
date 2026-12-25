// Мобильная версия прототипа GreenDent (до 767 px), общее для всех страниц: шапка, меню, низ, модалка заявки, карусели, появление блоков.
// Подключение на странице: mobile.css, mobile.js после carousel.js и proto.js, контент в <main class="m" data-m-page>.
//   data-m-hero  тёмный верх: пока он под шапкой, шапка стеклянная, дальше сплошная
//   data-m-lead  открывает модалку заявки      .m-track  карусель      data-m-cart  «В корзину»
// На десктопе скрипт ничего не строит. При переходе через 768 px страница перезагружается: десктоп меряет себя один раз при старте.
(function () {
  var mq = matchMedia('(max-width: 767px)'), page = document.querySelector('[data-m-page]');
  if (!page) return;
  mq.addEventListener('change', function () { location.reload(); });
  if (!mq.matches) return;
  // служебная панель страниц (pages-nav.js) на телефоне сначала свёрнута
  try { if (localStorage.getItem('gd-pages-nav-collapsed') === null) localStorage.setItem('gd-pages-nav-collapsed', '1'); } catch (e) {}

  var calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
  var qa = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var svg = function (d, n, extra) { n = n || 20; return '<svg width="' + n + '" height="' + n + '" viewBox="0 0 ' + n + ' ' + n + '" fill="none" aria-hidden="true">' + d.map(function (p) { return '<path d="' + p + '" ' + (extra || 'fill="#F7FBF9" fill-rule="evenodd" clip-rule="evenodd"') + '/>'; }).join('') + '</svg>'; };
  var line = function (w, c) { return 'stroke="' + (c || '#F7FBF9') + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"'; };
  var I = {
    mark: '<svg width="45" height="44" viewBox="0 0 45 44" fill="none" aria-hidden="true"><path d="M19.1501 41.4596C19.2096 41.4706 19.2708 41.4699 19.3301 41.4575C19.3893 41.445 19.4455 41.4212 19.4953 41.3874C19.5451 41.3535 19.5875 41.3103 19.6201 41.2603C19.6528 41.2102 19.6749 41.1543 19.6853 41.0958C20.0565 39.192 20.799 34.7499 21.0752 33.3876V33.2946C21.1203 33.1375 21.2145 32.9983 21.3446 32.8966C21.4747 32.7948 21.6342 32.7358 21.8004 32.7277C23.2742 32.6811 24.715 32.2878 26.0011 31.581C27.2873 30.8741 28.3811 29.8744 29.1903 28.6663C29.2644 28.5681 29.2991 28.4467 29.288 28.325C29.2768 28.2034 29.2206 28.09 29.1299 28.0063L26.3501 26.0179C26.2005 25.869 26.1168 25.6684 26.117 25.4595C26.1127 25.2339 26.1929 25.0146 26.3424 24.8431C26.492 24.6716 26.7005 24.5598 26.9285 24.5287H43.8062C43.9336 24.5369 44.0579 24.5707 44.1715 24.6279C44.285 24.6851 44.3854 24.7645 44.4663 24.8613C44.5473 24.9581 44.6071 25.0701 44.642 25.1905C44.6769 25.3109 44.6863 25.437 44.6695 25.561C43.8276 30.7527 41.106 35.4735 37.003 38.8593C32.9001 42.245 27.6902 44.0693 22.327 43.998C18.2071 43.9766 14.1727 42.8442 10.6657 40.725C7.15878 38.6058 4.3146 35.5814 2.44479 31.9833C0.574969 28.3852 -0.248347 24.352 0.0650374 20.3258C0.378422 16.2995 1.81641 12.4355 4.22148 9.15699C6.62654 5.87847 9.90589 3.31196 13.7003 1.73863C17.4946 0.165297 21.6576 -0.354151 25.7332 0.237189C29.8087 0.828529 33.6396 2.50784 36.8061 5.09116C39.9726 7.67447 42.3526 11.0621 43.6853 14.883C43.73 15.0092 43.7456 15.1435 43.731 15.2763C43.7165 15.4091 43.6722 15.5371 43.6012 15.6511C43.5302 15.7652 43.4344 15.8624 43.3206 15.9358C43.2068 16.0093 43.0778 16.0572 42.9429 16.076H30.7616C30.6018 16.077 30.4454 16.0317 30.3118 15.9459C30.1782 15.8602 30.0734 15.7376 30.0105 15.5937C29.3445 14.5118 28.4566 13.5771 27.403 12.8489C26.3494 12.1207 25.153 11.6147 23.8896 11.3631C20.2292 10.7031 15.9558 12.3615 15.4637 15.2891L14.117 23.3357C13.7892 25.1078 14.0729 26.9364 14.9233 28.5329C15.7738 30.1294 17.1424 31.4029 18.8134 32.1523C19.0052 32.2262 19.1638 32.3649 19.2603 32.5433C19.3569 32.7218 19.3852 32.9282 19.34 33.1253L17.9587 40.7912C17.9476 40.8502 17.9486 40.9107 17.9618 40.9693C17.975 41.0279 18.0001 41.0833 18.0355 41.1322C18.0709 41.1811 18.116 41.2225 18.168 41.2541C18.2201 41.2856 18.2781 41.3066 18.3385 41.3158L19.1501 41.4596Z" fill="#27DE2E"/></svg>',
    search: svg(['M14.5257 14.5256C14.7139 14.3373 14.7139 14.0322 14.5257 13.844L12.0817 11.4001C12.9925 10.3338 13.5423 8.95002 13.5423 7.43779C13.5423 4.06642 10.8093 1.33337 7.43791 1.33337C4.06654 1.33337 1.3335 4.06642 1.3335 7.43779C1.3335 10.8092 4.06654 13.5422 7.43791 13.5422C8.9501 13.5422 10.3339 12.9924 11.4002 12.0817L13.8441 14.5256C14.0323 14.7138 14.3375 14.7138 14.5257 14.5256Z'], 16),
    menu: svg(['M2.88689 17.1129C4.10728 18.3333 6.07147 18.3333 9.99984 18.3333C13.9282 18.3333 15.8924 18.3333 17.1128 17.1129C18.3332 15.8925 18.3332 13.9283 18.3332 9.99996C18.3332 6.07159 18.3332 4.1074 17.1128 2.88701C15.8924 1.66663 13.9282 1.66663 9.99984 1.66663C6.07147 1.66663 4.10728 1.66663 2.88689 2.88701C1.6665 4.1074 1.6665 6.07159 1.6665 9.99996C1.6665 13.9283 1.6665 15.8925 2.88689 17.1129ZM15.6248 13.3333C15.6248 13.6785 15.345 13.9583 14.9998 13.9583H4.99984C4.65466 13.9583 4.37484 13.6785 4.37484 13.3333C4.37484 12.9881 4.65466 12.7083 4.99984 12.7083H14.9998C15.345 12.7083 15.6248 12.9881 15.6248 13.3333ZM14.9998 10.625C15.345 10.625 15.6248 10.3451 15.6248 9.99996C15.6248 9.65478 15.345 9.37496 14.9998 9.37496H4.99984C4.65466 9.37496 4.37484 9.65478 4.37484 9.99996C4.37484 10.3451 4.65466 10.625 4.99984 10.625H14.9998ZM15.6248 6.66663C15.6248 7.0118 15.345 7.29163 14.9998 7.29163H4.99984C4.65466 7.29163 4.37484 7.0118 4.37484 6.66663C4.37484 6.32145 4.65466 6.04163 4.99984 6.04163H14.9998C15.345 6.04163 15.6248 6.32145 15.6248 6.66663Z']),
    close: svg(['M5 5L15 15M15 5L5 15'], 20, line(2.4)), closeD: svg(['M5 5L15 15M15 5L5 15'], 20, line(2, '#00373C')),
    phone: svg(['M13.797 10.7551L13.4174 11.1325C13.4174 11.1325 12.5152 12.0295 10.0527 9.58096C7.59026 7.13246 8.49241 6.23543 8.49241 6.23543L8.73141 5.99777C9.32024 5.41232 9.37574 4.47238 8.86199 3.78619L7.81121 2.38252C7.17539 1.53322 5.94679 1.42103 5.21804 2.14565L3.91004 3.44622C3.54869 3.80552 3.30654 4.27128 3.3359 4.78796C3.41103 6.10981 4.00909 8.95387 7.34629 12.2721C10.8852 15.791 14.2058 15.9308 15.5637 15.8042C15.9932 15.7642 16.3667 15.5455 16.6677 15.2461L17.8516 14.0691C18.6507 13.2745 18.4253 11.9124 17.4029 11.3566L15.8108 10.4911C15.1395 10.1262 14.3217 10.2334 13.797 10.7551Z']),
    cart: svg(['M1.63602 2.62784C1.75171 2.2944 2.11226 2.11912 2.44132 2.23635L2.69513 2.32678C3.2143 2.51172 3.65525 2.66879 4.00227 2.84133C4.37332 3.02582 4.69151 3.25309 4.93082 3.60796C5.16827 3.96007 5.2663 4.34638 5.31155 4.76995C5.3318 4.95956 5.34249 5.16943 5.34812 5.4001H14.3065C15.7254 5.4001 17.0027 5.4001 17.3765 5.89254C17.7504 6.38498 17.6042 7.12696 17.3119 8.61093L16.8911 10.68C16.6257 11.9846 16.493 12.6369 16.0284 13.0206C15.5638 13.4042 14.9066 13.4042 13.592 13.4042H9.12648C6.77796 13.4042 5.6037 13.4042 4.8741 12.6244C4.14451 11.8447 4.09126 11.0163 4.09126 8.50619L4.09126 6.28612C4.09126 5.65471 4.0904 5.23213 4.05574 4.9077C4.02262 4.59764 3.96393 4.44283 3.88792 4.33012C3.81376 4.22016 3.7012 4.1174 3.44585 3.99044C3.17399 3.85526 2.80452 3.72253 2.24233 3.52224L2.02236 3.44388C1.6933 3.32664 1.52033 2.96129 1.63602 2.62784Z', 'M6.19668 15.6399C6.89429 15.6399 7.45982 16.213 7.45982 16.9199C7.45982 17.6268 6.89429 18.1999 6.19668 18.1999C5.49906 18.1999 4.93353 17.6268 4.93353 16.9199C4.93353 16.213 5.49906 15.6399 6.19668 15.6399Z', 'M13.7755 15.64C14.4732 15.64 15.0387 16.2131 15.0387 16.92C15.0387 17.6269 14.4732 18.2 13.7755 18.2C13.0779 18.2 12.5124 17.6269 12.5124 16.92C12.5124 16.2131 13.0779 15.64 13.7755 15.64Z']),
    fav: svg(['M1.6665 7.61425C1.6665 11.6667 5.01603 13.8262 7.46795 15.7591C8.33317 16.4411 9.1665 17.0833 9.99984 17.0833C10.8332 17.0833 11.6665 16.4411 12.5317 15.7591C14.9836 13.8262 18.3332 11.6667 18.3332 7.61425C18.3332 3.5618 13.7497 0.687887 9.99984 4.58386C6.24997 0.687887 1.6665 3.5618 1.6665 7.61425Z']),
    cmp: svg(['M16.6668 11.4583C16.6668 11.1131 16.387 10.8333 16.0418 10.8333H13.5418C13.1967 10.8333 12.9168 11.1131 12.9168 11.4583V17.0833H11.6668V3.54163C11.6668 2.9347 11.6655 2.54238 11.6267 2.25332C11.5902 1.98223 11.5313 1.89726 11.4837 1.84968C11.4362 1.80211 11.3512 1.74327 11.0802 1.70682C10.7911 1.66795 10.3987 1.66663 9.79183 1.66663C9.18491 1.66663 8.79258 1.66795 8.5035 1.70682C8.23243 1.74327 8.14746 1.80211 8.09989 1.84968C8.05231 1.89726 7.99346 1.98223 7.95702 2.25332C7.91815 2.54238 7.91683 2.9347 7.91683 3.54163V17.0833H6.66683V7.29163C6.66683 6.94645 6.387 6.66663 6.04183 6.66663H3.54183C3.19665 6.66663 2.91683 6.94645 2.91683 7.29163V17.0833H1.4585C1.11332 17.0833 0.833496 17.3631 0.833496 17.7083C0.833496 18.0535 1.11332 18.3333 1.4585 18.3333H18.1252C18.4703 18.3333 18.7502 18.0535 18.7502 17.7083C18.7502 17.3631 18.4703 17.0833 18.1252 17.0833H16.6668V11.4583Z']),
    acc: '<svg width="20" height="20" viewBox="0 0 20 20" fill="#F7FBF9" aria-hidden="true"><circle cx="10" cy="4" r="3.333"/><ellipse cx="10" cy="14.375" rx="7.5" ry="4.375"/></svg>',
    right: svg(['M7 11L10 8L7 5'], 20, line(1.5)), down: '<svg width="20" height="20" viewBox="0 -3 20 20" fill="none" aria-hidden="true"><path d="M5.5 5.5L8.5 8.5L11.5 5.5" ' + line(1.5) + '/></svg>',
    go: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M7 11L10 8L7 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    check: '<img src="assets/home/modal-icon-check.svg" alt="" width="16" height="16">'
  };
  var CIRC = '<span class="m-btn__c">' + I.go + '</span>', N = '\u00a0', home = !!document.getElementById('m-catalog'), at = function (id) { return (home ? '' : 'index.html') + '#m-' + id; };
  var el = function (tag, cls, html, attrs) { var e = document.createElement(tag); e.className = cls; e.innerHTML = html; for (var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; };
  var bar = function (btn, icon, label) { return '<a class="m-top__logo" href="index.html" aria-label="GreenDent, на главную">' + I.mark + '</a><form class="m-top__s" role="search"><input type="search" placeholder="Поиск оборудования" aria-label="Поиск оборудования"><button type="submit" aria-label="Найти">' + I.search + '</button></form><button class="m-top__menu ' + btn + '" type="button" aria-label="' + label + '">' + icon + '</button>'; };

  // шапка
  var top = el('header', 'm-top', bar('js-m-open', I.menu, 'Открыть меню'));
  page.before(top);
  var heroes = qa('[data-m-hero]');
  function solid() { var b = heroes.length ? heroes[heroes.length - 1].getBoundingClientRect().bottom - 20 : 0; top.classList.toggle('is-solid', b < 84); }
  addEventListener('scroll', solid, { passive: true }); addEventListener('resize', solid); solid();

  // меню
  var acc = function (id, title, open, links) { return '<li><button class="m-menu__r m-h3" type="button" aria-expanded="' + open + '" aria-controls="m-sub-' + id + '">' + title + I.down + '</button><div class="m-menu__s" id="m-sub-' + id + '"><ul>' + links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join('') + '</ul></div></li>'; };
  var row = function (t, h, ic) { return '<li><a class="m-menu__r m-h3" href="' + h + '">' + t + (ic || '') + '</a></li>'; };
  var menu = el('div', 'm-menu', '<div class="m-menu__top"><div class="m-top is-solid">' + bar('js-m-close', I.close, 'Закрыть меню') + '</div></div><div>' +
    '<div class="m-menu__q"><a href="tel:+74951200969">' + I.phone + '8' + N + '495' + N + '120-09-69</a><a href="#" data-m-stub>' + I.cart + 'Корзина</a></div>' +
    '<nav aria-label="Основное меню"><ul class="m-menu__n">' + row('Каталог', at('catalog'), I.right) + row('Акции', 'akcii.html') +
    acc('co', 'Компания', true, [['О' + N + 'компании', 'o-kompanii.html'], ['Новости', 'novosti.html'], ['Статьи', 'novosti.html'], ['Отзывы', at('reviews')]]) +
    acc('sv', 'Услуги', false, ['Проектирование клиник', 'Сервисное обслуживание', 'Лизинг и' + N + 'финансирование', 'Лицензирование'].map(function (t) { return [t, at('services')]; })) +
    row('Проекты', 'proekty.html') + '</ul></nav></div>' +
    '<div class="m-menu__b"><div class="m-menu__a"><a href="#" data-m-stub>' + I.fav + 'Избранное</a><a href="#" data-m-stub>' + I.cmp + 'Сравнение</a><a href="#" data-m-stub>' + I.acc + 'Вход</a></div><button class="m-btn m-btn--light" type="button" data-m-lead>Консультация' + CIRC + '</button></div>',
    { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Меню' });
  // модалка заявки
  var inp = function (name, label, type, ac, err, val) { return '<div class="m-in"><label><input type="' + type + '" name="' + name + '" placeholder=" " autocomplete="' + ac + '"' + (val ? ' value="' + val + '"' : '') + (err ? ' aria-required="true" aria-describedby="m-e-' + name + '"' : '') + '><span>' + label + '</span></label>' + (err ? '<p id="m-e-' + name + '">' + err + '</p>' : '') + '</div>'; };
  var modal = el('div', 'm-modal', '<div class="m-modal__c" role="dialog" aria-modal="true" aria-labelledby="m-modal-t" tabindex="-1"><div class="m-modal__h"></div><button class="m-modal__x" type="button" aria-label="Закрыть"><span>' + I.closeD + '</span></button>' +
    '<div data-v="form"><div class="m-modal__t"><h2 class="m-h3" id="m-modal-t">Задайте вопрос менеджеру</h2><p>Ответим по' + N + 'телефону или на' + N + 'почту</p></div><form novalidate>' +
    inp('name', 'Имя', 'text', 'name') + inp('phone', 'Телефон *', 'tel', 'tel', 'Проверьте номер телефона', '+7') + inp('email', 'E-mail', 'email', 'email', 'Проверьте адрес почты') +
    '<div class="m-in m-in--area"><label><textarea name="question" placeholder=" " aria-required="true" aria-describedby="m-e-question"></textarea><span>Вопрос *</span></label><p id="m-e-question">Напишите вопрос</p></div>' +
    '<label class="m-check"><input type="checkbox" name="agree"><i></i><span>Нажимая кнопку «Отправить», я' + N + 'даю своё согласие на' + N + 'обработку моих персональных данных в' + N + 'соответствии с' + N + 'Федеральным законом от' + N + '27.07.2006' + N + 'года №' + N + '152‑ФЗ «О' + N + 'персональных данных», на' + N + 'условиях и' + N + 'для' + N + 'целей, определённых в' + N + '<u>Согласии на' + N + 'обработку персональных данных</u>' + N + '*</span></label>' +
    '<label class="m-check"><input type="checkbox" name="ads"><i></i><span>Я' + N + 'соглашаюсь на' + N + 'получение рекламно-информационных материалов</span></label>' +
    '<button class="m-btn m-btn--dark" type="submit">Отправить</button></form><button class="m-modal__r" type="button" data-m-stub><u>Сообщить о' + N + 'нарушении</u></button></div>' +
    '<div data-v="ok" hidden><div class="m-ok" role="status"><span class="m-ok__i">' + I.check + '</span><h2 class="m-h3">Заявка отправлена</h2><p class="m-t">Мы' + N + 'свяжемся с' + N + 'вами в' + N + 'рабочее время и' + N + 'ответим на' + N + 'вопросы</p><button class="m-btn m-btn--dark js-m-done" type="button">Хорошо</button></div></div></div>');

  // низ страницы: один на все страницы
  var capt = function (o) { return '<form class="m-sub" novalidate data-m-form="sub"><div class="m-cap"><input type="email" name="email" placeholder="E-mail" aria-label="E-mail" autocomplete="email"><button type="submit" aria-label="Подписаться"><span>' + I.go + '</span></button></div><label class="m-check"><input type="checkbox" name="agree"><i></i><span>Согласие на' + N + '<u>обработку данных</u></span></label><label class="m-check"><input type="checkbox" name="ads"><i></i><span>Согласие на' + N + 'рекламную рассылку</span></label></form>'; };
  var col = function (t, l) { return '<div><h3 class="m-h3">' + t + '</h3><ul>' + l.map(function (x) { return '<li><a href="' + (x[1] || '#') + '"' + (x[1] ? '' : ' data-m-stub') + '>' + x[0] + '</a></li>'; }).join('') + '</ul></div>'; };
  var soc = [['ВКонтакте', 'M7.9075.0035 11.485 0C15.4.0 17.5.31 18.594 1.406 19.7 2.51 20 4.6 20 8.72v2.76c0 4.12-.3 6.21-1.406 7.114C17.5 19.7 15.4 20 11.28 20H8.515c-4.12 0-6.21-.3-7.11-1.406C.3 17.5 0 15.4 0 11.276V8.515c0-4.12.3-6.21 1.406-7.109C2.3.5 4.1.05 7.9075.0035ZM5.658 6.083H3.375c.108 5.2 2.708 8.325 7.267 8.325h.258v-2.975c1.675.167 2.942 1.392 3.45 2.975h2.367c-.65-2.366-2.359-3.675-3.425-4.175 1.066-.616 2.566-2.116 2.925-4.15h-2.15c-.467 1.65-1.85 3.15-3.167 3.292V6.083H8.75v5.767c-1.333-.333-3.017-1.95-3.092-5.767Z'],
    ['Telegram', 'M10 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM14.088 6.02c.084-.002.268.019.388.117.08.069.131.166.142.27.014.078.03.256.017.394-.15 1.582-.802 5.418-1.133 7.189-.14.75-.416 1.001-.684 1.025-.58.054-1.02-.383-1.583-.752-.88-.577-1.378-.936-2.232-1.5-.987-.65-.347-1.008.215-1.591.148-.154 2.706-2.481 2.756-2.692.006-.027.012-.125-.047-.177-.058-.051-.145-.034-.207-.02-.088.021-1.494.95-4.218 2.788-.4.275-.761.408-1.085.4-.356-.007-1.043-.201-1.554-.367-.626-.204-1.124-.311-1.08-.657.022-.18.27-.364.744-.553 2.915-1.27 4.858-2.107 5.831-2.512 2.777-1.155 3.354-1.355 3.73-1.362Z'],
    ['YouTube', 'M19.582 5.155a2.52 2.52 0 0 0-1.769-1.78C16.254 2.954 10 2.954 10 2.954s-6.254 0-7.814.421A2.52 2.52 0 0 0 .418 5.155C0 6.725 0 10 0 10s0 3.275.418 4.845c.229.857.904 1.53 1.769 1.78 1.559.421 7.813.421 7.813.421s6.254 0 7.814-.421a2.52 2.52 0 0 0 1.769-1.78C20 13.275 20 10 20 10s0-3.275-.418-4.845ZM7.954 12.973V7.027L13.182 10l-5.228 2.973Z'],
    ['Rutube', 'M4.848 0h10.304A4.848 4.848 0 0 1 20 4.848v10.304A4.848 4.848 0 0 1 15.152 20H4.848A4.848 4.848 0 0 1 0 15.152V4.848A4.848 4.848 0 0 1 4.848 0ZM12.354 9.543H6.445V7.205h5.909c.345 0 .585.06.706.166.12.105.195.3.195.584v.84c0 .3-.075.494-.195.599-.121.105-.361.15-.706.15ZM12.759 5.001h-8.82V15h2.506v-3.253h4.618L13.255 15h2.806l-2.416-3.268c.89-.132 1.29-.405 1.62-.855.33-.45.496-1.169.496-2.129v-.75c0-.57-.061-1.02-.166-1.364a2.32 2.32 0 0 0-.54-.914 2.516 2.516 0 0 0-.93-.555c-.36-.105-.811-.164-1.366-.164Z']];
  var cons = page.getAttribute('data-m-consult') !== 'off';
  var bottom = el('footer', 'm-bottom', (cons ? '<section id="m-consult"><div class="m-bottom__t"><h2 class="m-h2">Нужна консультация?</h2><p>Подробно расскажем о' + N + 'продукции и' + N + 'услугах, подберём оптимальный вариант и' + N + 'предложим лучшие цены!</p></div>' +
    '<form class="m-bottom__f" novalidate data-m-form="lead"><label class="m-f"><input type="text" name="name" placeholder="Имя" aria-label="Имя" autocomplete="name"></label><label class="m-f"><input type="tel" name="phone" placeholder="Телефон" aria-label="Телефон" autocomplete="tel"></label>' +
    '<label class="m-check"><input type="checkbox" name="agree"><i></i><span>Я' + N + 'даю согласие на' + N + 'обработку персональных данных и' + N + 'принимаю <u style="white-space:nowrap">политику конфиденциальности</u></span></label><button class="m-btn m-btn--light" type="submit">Отправить заявку' + CIRC + '</button></form></section>' : '') +
    '<div class="m-foot"><div class="m-foot__c"><img src="assets/home/logo-flat.svg" alt="GreenDent" width="85" height="38"><a class="m-h3" href="tel:+74951200969">8' + N + '495' + N + '120-09-69</a><a href="mailto:sales@greendent.ru">sales@greendent.ru</a><p>г.' + N + 'Москва, Центросоюзный' + N + 'пер.,' + N + '11</p><div class="m-foot__o">' +
    soc.map(function (s) { return '<a href="#" data-m-stub aria-label="' + s[0] + '">' + svg([s[1]], 20, 'fill="#00373C" fill-rule="evenodd" clip-rule="evenodd"') + '</a>'; }).join('') + '</div></div>' +
    '<div class="m-foot__s"><h2 class="m-h3">Подписывайтесь на' + N + 'наши акции и' + N + 'спецпредложения!</h2>' + capt() + '</div>' +
    '<div class="m-foot__l">' + col('Покупателям', [['Каталог', at('catalog')], ['Бренды'], ['Акции', 'akcii.html'], ['Услуги', at('services')], ['Лизинг'], ['Учебные курсы', at('academy')]]) +
    col('Компания', [['О' + N + 'компании', 'o-kompanii.html'], ['Проекты', 'proekty.html'], ['Новости', 'novosti.html'], ['Статьи', 'novosti.html'], ['Отзывы', at('reviews')]]) +
    col('Помощь', [['Контакты', 'kontakty.html'], ['Оплата и' + N + 'доставка'], ['Гарантия'], ['Сервисная служба'], ['Оферта'], ['Конфиденциальность']]) + '</div><p class="m-foot__cp">©' + N + '2011-2026 GREEN' + N + 'DENT. Все права защищены</p></div>');
  var under = el('div', 'm-under', ''); under.appendChild(bottom); page.after(under);
  document.body.appendChild(menu); document.body.appendChild(modal);

  // слои: меню и модалка. Фон не прокручивается, фокус внутри, Esc закрывает верхний
  var stack = [], bg = [top, page, under];
  function open(layer, focus) {
    if (stack.indexOf(layer) >= 0) return;
    layer._back = document.activeElement; stack.push(layer); layer.classList.add('is-open'); root.classList.add('m-lock');
    bg.forEach(function (b) { b.inert = true; }); if (layer === modal) menu.inert = true;
    if (window.lenis) window.lenis.stop();
    (focus || layer).focus({ preventScroll: true });
  }
  function close(layer) {
    var i = stack.indexOf(layer); if (i < 0) return;
    stack.splice(i, 1); layer.classList.remove('is-open', 'is-drag');
    if (layer === modal) menu.inert = false;
    if (!stack.length) { root.classList.remove('m-lock'); bg.forEach(function (b) { b.inert = false; }); if (window.lenis) window.lenis.start(); }
    if (layer._back && layer._back.isConnected) layer._back.focus({ preventScroll: true });
  }
  var card = modal.querySelector('.m-modal__c'), mform = modal.querySelector('form'), views = qa('[data-v]', modal);
  function view(v) { views.forEach(function (x) { x.hidden = x.getAttribute('data-v') !== v; }); }
  function lead() { mform.reset(); qa('.is-error', modal).forEach(function (e) { e.classList.remove('is-error'); }); view('form'); card.scrollTop = 0; open(modal, card); }
  top.querySelector('.js-m-open').addEventListener('click', function () { open(menu, menu.querySelector('.js-m-close')); });
  menu.querySelector('.js-m-close').addEventListener('click', function () { close(menu); });
  modal.querySelector('.m-modal__x').addEventListener('click', function () { close(modal); });
  modal.querySelector('.js-m-done').addEventListener('click', function () { close(modal); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(modal); });
  document.addEventListener('keydown', function (e) {
    var l = stack[stack.length - 1]; if (!l) return;
    if (e.key === 'Escape') { close(l); return; }
    if (e.key !== 'Tab') return;
    var f = qa('a, button, input, textarea', l).filter(function (x) { return x.offsetParent && getComputedStyle(x).visibility !== 'hidden'; });
    if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === card)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  qa('.m-menu__r[aria-expanded]', menu).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); }); });
  // свайп: меню вправо, модалка вниз за ручку. Дальше трети или быстрым броском закрывает, иначе возвращается
  function swipe(zone, layer, box, axis, size) {
    var s = null;
    zone.addEventListener('touchstart', function (e) { var t = e.touches[0]; s = { x: t.clientX, y: t.clientY, t: e.timeStamp, d: 0, on: false }; }, { passive: true });
    zone.addEventListener('touchmove', function (e) {
      if (!s) return; var t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, d = axis === 'X' ? dx : dy, o = axis === 'X' ? dy : dx;
      if (!s.on) { if (Math.abs(o) > 10 && Math.abs(o) > Math.abs(d)) { s = null; return; } if (d < 10) return; s.on = true; layer.classList.add('is-drag'); }
      s.d = Math.max(0, d); box.style.transform = 'translate' + axis + '(' + s.d + 'px)';
    }, { passive: true });
    var end = function (e) { if (!s) return; var k = s; s = null; if (!k.on) return; void box.offsetWidth; layer.classList.remove('is-drag'); box.style.transform = ''; if (k.d > size() / 3 || k.d > 40 && k.d / (e.timeStamp - k.t) > .5) close(layer); };
    zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  }
  swipe(menu, menu, menu, 'X', function () { return innerWidth; });
  swipe(modal.querySelector('.m-modal__h'), modal, card, 'Y', function () { return card.offsetHeight; });

  // клики: заявка, заглушки, корзина, якоря с отступом под шапку
  function jump(id) {
    var t = document.getElementById(id); if (!t) return false;
    scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 40), behavior: calm.matches ? 'auto' : 'smooth' }); return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-m-lead], [data-m-stub], [data-m-cart], a[href*="#m-"]'); if (!t) return;
    if (t.hasAttribute('data-m-lead')) { e.preventDefault(); e.stopPropagation(); if (stack.indexOf(menu) >= 0) close(menu); lead(); return; }
    if (t.hasAttribute('data-m-stub')) { e.preventDefault(); e.stopPropagation(); return; }
    if (t.hasAttribute('data-m-cart')) { t.textContent = 'В' + N + 'корзине'; clearTimeout(t._t); t._t = setTimeout(function () { t.textContent = 'В' + N + 'корзину'; }, 1600); return; }
    if (t.getAttribute('href').charAt(0) !== '#') return;
    e.preventDefault(); e.stopPropagation(); if (stack.length) close(menu); jump(t.getAttribute('href').slice(1));
  }, true);
  // с других страниц приходят по десктопным якорям (index.html#catalog)
  var h = location.hash.slice(1); if (h) addEventListener('load', function () { setTimeout(function () { jump(h.indexOf('m-') === 0 ? h : 'm-' + h); }, 60); });

  // формы: телефон от 11 цифр, почта с @, согласие обязательно; отправки нет, это прототип
  var tel = function (i) { return i.value.replace(/\D/g, '').length >= 11; }, mail = function (i) { return /^\S+@\S+\.\S+$/.test(i.value.trim()); };
  function bad(i) { var w = i.closest('.m-in, .m-check, .m-cap, .m-f'); w.classList.add('is-error'); i.setAttribute('aria-invalid', 'true'); return i; }
  document.addEventListener('input', function (e) { var w = e.target.closest('.is-error'); if (w) { w.classList.remove('is-error'); e.target.removeAttribute('aria-invalid'); } });
  mform.addEventListener('submit', function (e) {
    e.preventDefault(); var f = mform.elements, b = [];
    if (!tel(f.phone)) b.push(bad(f.phone)); if (f.email.value.trim() && !mail(f.email)) b.push(bad(f.email));
    if (!f.question.value.trim()) b.push(bad(f.question)); if (!f.agree.checked) b.push(bad(f.agree));
    if (b.length) { b[0].focus(); return; }
    view('ok'); card.scrollTop = 0; modal.querySelector('.js-m-done').focus({ preventScroll: true });
  });
  qa('[data-m-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var f = form.elements, b = [], sub = form.getAttribute('data-m-form') === 'sub';
      if (sub) { if (!mail(f.email)) b.push(bad(f.email)); } else { if (!f.name.value.trim()) b.push(bad(f.name)); if (!tel(f.phone)) b.push(bad(f.phone)); }
      if (!f.agree.checked) b.push(bad(f.agree));
      if (b.length) { b[0].focus({ preventScroll: true }); return; }
      var ok = el('div', 'm-ok' + (sub ? '' : ' m-bottom__f'), '<span class="m-ok__i">' + I.check + '</span><p class="m-h3">' + (sub ? 'Вы' + N + 'подписаны' : 'Заявка отправлена, мы' + N + 'свяжемся с' + N + 'вами') + '</p>', { role: 'status' });
      ok.style.minHeight = form.offsetHeight + 'px'; form.replaceWith(ok);
    });
  });
  qa('.m-top__s').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });

  // вкладки: Новости и Статьи
  qa('[role="tablist"]', page).forEach(function (list) {
    var tabs = qa('[role="tab"]', list);
    function pick(t) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; if (on && p._car) p._car.refresh(); }); }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { pick(t); }); t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + 1) % tabs.length]; pick(n); n.focus(); } }); });
  });
  if (window.Carousel) qa('.m-track', page).forEach(function (t) { t._car = window.Carousel({ viewport: t }); });

  // появление блоков при прокрутке, один раз
  if (calm.matches || !('IntersectionObserver' in window)) return;
  var list = qa('.mh-hero__t, .mh-hero__b, .mh-hero__art, .mh-feat__l li, .m-head, .m-track > :nth-child(-n+2), .mh-tile, .mh-row, .mh-stat, .mh-dark, .mh-demo__c, .mh-num, .mh-facts, .mh-card, .mh-map, [data-m-reveal]', page).concat(qa('.m-bottom__t, .m-bottom__f, .m-foot > div', bottom));
  var io = new IntersectionObserver(function (es) {
    es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
      var t = e.target; io.unobserve(t); t.style.setProperty('--m-d', Math.min(i, 5) * 80 + 'ms'); t.classList.add('m-in-view');
      setTimeout(function () { t.classList.remove('m-hide', 'm-in-view'); t.style.removeProperty('--m-d'); }, 1000);
    });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  list.forEach(function (t) { t.classList.add('m-hide'); io.observe(t); });
})();

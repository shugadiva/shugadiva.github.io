/* Служебная панель прототипа: переключатель страниц у низа экрана. Не часть дизайна, в макет не переносится.
   Устройство как у панели «Состояния» в прототипе YouTravel: одна строка с прокруткой, фиксирована у низа.
   Сворачивается в кнопку-кружок, выбор запоминается (localStorage). */
(function () {
  var PAGES = [
    ['index.html', 'Главная'],
    ['o-kompanii.html', 'О компании'],
    ['akcii.html', 'Акции'],
    ['akciya.html', 'Страница акции'],
    ['novosti.html', 'Новости'],
    ['statya.html', 'Статья'],
    ['meropriyatie.html', 'Мероприятие'],
    ['proekty.html', 'Проекты'],
    ['proekt.html', 'Проект'],
    ['kontakty.html', 'Контакты']
  ];
  var KEY = 'gd-pages-nav-collapsed';
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (file.indexOf('.html') < 0) file = 'index.html';

  var css = '' +
    '.pnav{position:fixed;left:16px;bottom:16px;z-index:200;display:flex;align-items:center;gap:4px;max-width:calc(100vw - 32px);padding:6px;' +
    'background:rgba(247,251,249,.92);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-radius:12px;' +
    'box-shadow:0 2px 8px rgba(0,55,60,.08),0 12px 32px -4px rgba(0,55,60,.18);font:500 12px/16px "Mazzard:M Medium",sans-serif;letter-spacing:-.12px;color:#00373c}' +
    '.pnav__list{display:flex;gap:2px;overflow-x:auto;white-space:nowrap;scrollbar-width:thin}' +
    '.pnav__label{flex:none;padding:0 6px 0 4px;color:#648586}' +
    '.pnav a{flex:none;padding:8px 10px;border-radius:8px;color:#00373c;text-decoration:none;transition:background-color .15s ease-out}' +
    '.pnav a:hover{background:rgba(0,55,60,.06)}' +
    '.pnav a[aria-current="page"]{background:#00373c;color:#f7fbf9}' +
    '.pnav__toggle{flex:none;display:flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:0;border-radius:8px;background:transparent;color:#00373c;cursor:pointer}' +
    '.pnav__toggle:hover{background:rgba(0,55,60,.06)}' +
    '.pnav__toggle svg{transition:transform .2s ease-out}' +
    '.pnav--collapsed{left:8px;bottom:8px;padding:2px;border-radius:50%}' +
    '.pnav--collapsed .pnav__label,.pnav--collapsed .pnav__list{display:none}' +
    '.pnav--collapsed .pnav__toggle{border-radius:50%}' +
    '.pnav--collapsed .pnav__toggle svg{transform:rotate(180deg)}' +
    /* у низа страницы панель уезжает вправо: слева нижняя строка подвала (копирайт, политика), справа она пустая */
    '.pnav--right{left:auto;right:16px}' +
    '.pnav--collapsed.pnav--right{right:8px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var nav = document.createElement('nav');
  nav.className = 'pnav'; nav.setAttribute('aria-label', 'Страницы прототипа');
  var links = PAGES.map(function (p) {
    return '<a href="' + p[0] + '"' + (p[0] === file ? ' aria-current="page"' : '') + '>' + p[1] + '</a>';
  }).join('');
  nav.innerHTML = '<button class="pnav__toggle" type="button"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M10 4L6 8l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<span class="pnav__label">Страницы</span><div class="pnav__list">' + links + '</div>';
  var btn = nav.querySelector('.pnav__toggle');

  function set(collapsed) {
    nav.classList.toggle('pnav--collapsed', collapsed);
    btn.setAttribute('aria-expanded', String(!collapsed));
    btn.setAttribute('aria-label', collapsed ? 'Показать страницы прототипа' : 'Свернуть панель страниц');
    try { localStorage.setItem(KEY, collapsed ? '1' : '0'); } catch (e) {}
  }
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  set(saved === '1');
  btn.addEventListener('click', function () { set(!nav.classList.contains('pnav--collapsed')); });

  document.body.appendChild(nav);
  function dodge() {
    var f = document.querySelector('footer[data-name="Footer"]') || document.querySelector('[data-name="section / Footer"]');
    if (!f) return;
    var r = f.getBoundingClientRect();
    nav.classList.toggle('pnav--right', r.bottom - 120 < window.innerHeight);
  }
  window.addEventListener('scroll', dodge, { passive: true });
  window.addEventListener('resize', dodge);
  setInterval(dodge, 400);
  dodge();
  var cur = nav.querySelector('[aria-current="page"]');
  if (cur && cur.scrollIntoView) { var l = nav.querySelector('.pnav__list'); l.scrollLeft = cur.offsetLeft - l.offsetLeft - 40; }
})();

// Новости и статьи / Статья (Figma 2815:18411): рейка с оглавлением прилипает при прокрутке, активный пункт по разделу в зоне видимости,
// «Скопировать ссылку». CSS sticky внутри масштабированной .page не работает (transform и overflow hidden), поэтому считаем сами, как proto.js.
(function () {
  var page = document.querySelector('.page'), rail = document.querySelector('.nw-rail'), cols = document.querySelector('.nw-cols');
  var links = [].slice.call(document.querySelectorAll('.nw-toc a'));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var TOP = 100; // под закреплённой шапкой: 16 + 68 + 16
  var zoom = function () { return page.getBoundingClientRect().width / page.offsetWidth || 1; };
  var offTop = function (el) { var y = 0; while (el && el !== page) { y += el.offsetTop; el = el.offsetParent; } return y; };

  function sync() {
    var z = zoom(), y = scrollY / z;
    var start = offTop(cols), max = cols.offsetHeight - rail.offsetHeight;
    var t = Math.max(0, Math.min(max, y + TOP - start));
    rail.style.transform = t ? 'translate3d(0,' + t + 'px,0)' : '';
    // активный раздел: последний, чей верх выше трети окна
    var line = y + innerHeight / z / 3, on = 0;
    secs.forEach(function (s, i) { if (s && offTop(s) <= line) on = i; });
    links.forEach(function (a, i) { a.classList.toggle('is-on', i === on); if (i === on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  if (window.lenis) window.lenis.on('scroll', sync);
  sync();

  // «Читайте также»: стрелки листают ленту на карточку, на краях неактивны
  var strip = document.querySelector('.nw-related__row'), rp = document.querySelector('.nw-rel-prev'), rn = document.querySelector('.nw-rel-next');
  var ends = function () { var max = strip.scrollWidth - strip.clientWidth; rp.disabled = strip.scrollLeft <= 1; rn.disabled = strip.scrollLeft >= max - 1; };
  var step = function (d) { var c = strip.children; strip.scrollBy({ left: d * (c[1].offsetLeft - c[0].offsetLeft), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  rp.addEventListener('click', function () { step(-1); });
  rn.addEventListener('click', function () { step(1); });
  strip.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();

  var copy = document.querySelector('.nw-copy'), label = copy.textContent, timer;
  copy.addEventListener('click', function () {
    var done = function () { copy.textContent = 'Ссылка скопирована'; clearTimeout(timer); timer = setTimeout(function () { copy.textContent = label; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, done);
    else { var ta = document.createElement('textarea'); ta.value = location.href; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
  });
  // ссылки «поделиться» с адресом этой страницы
  var u = encodeURIComponent(location.href), ttl = encodeURIComponent(document.title);
  [].slice.call(document.querySelectorAll('.nw-social')).forEach(function (a) {
    a.href = /vk\.com/.test(a.href) ? 'https://vk.com/share.php?url=' + u : 'https://t.me/share/url?url=' + u + '&text=' + ttl;
  });
})();

// Прототип главной GreenDent: карусель акций, лента брендов, масштаб под узкий экран
(function () {
  var W = 1440, page = document.querySelector('.page');
  function fit() {
    var z = Math.min(1, document.documentElement.clientWidth / W);
    page.style.transform = z < 1 ? 'scale(' + z + ')' : '';
    page.style.marginLeft = z < 1 ? '0' : '';
    document.body.style.height = z < 1 ? (3675 * z) + 'px' : '';
  }
  fit(); addEventListener('resize', fit);

  // лента брендов: копия, чтобы не было дыры
  var strip = document.querySelector('[data-node-id="77:1225"]');
  if (strip) [].slice.call(strip.children).forEach(function (c) {
    var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true');
    strip.appendChild(k);
  });

  // карусель: 5 карточек плюс их копия, шаг 312
  var row = document.querySelector('[data-node-id="77:1275"]');
  var btns = document.querySelectorAll('[data-node-id="77:1268"] > *');
  if (!row || btns.length < 2) return;
  [].slice.call(row.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); row.appendChild(k); });
  var STEP = 312, VISIBLE = 4, i = 0, max = row.children.length - VISIBLE;
  function go(n) {
    i = Math.max(0, Math.min(max, n));
    row.style.transform = 'translateX(' + (-i * STEP) + 'px)';
    btns[0].setAttribute('aria-disabled', i === 0); btns[1].setAttribute('aria-disabled', i === max);
  }
  btns[0].setAttribute('role', 'button'); btns[1].setAttribute('role', 'button');
  btns[0].setAttribute('aria-label', 'Назад'); btns[1].setAttribute('aria-label', 'Вперёд');
  btns[0].addEventListener('click', function () { go(i - 1); });
  btns[1].addEventListener('click', function () { go(i + 1); });
  go(0);
})();

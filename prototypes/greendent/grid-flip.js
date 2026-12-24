// Смена набора карточек в сетке без скачка (Проекты, Новости). gridFlip(сетка, узлы или HTML-строка, анимировать)
//   карточка, которая остаётся: transform · старое место → новое · 400ms · easing/standard
//   новая карточка: opacity · 0 → 1 · 250ms · easing/standard
// Узлы переиспользует страница, поэтому фото не мигают. prefers-reduced-motion: смена мгновенная.
window.gridFlip = function (grid, list, anim) {
  var E = 'cubic-bezier(.2,0,0,1)', was = new Map(), z = 1;
  var move = anim && grid.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (move) {
    z = grid.getBoundingClientRect().width / grid.offsetWidth || 1; // .page бывает под масштабом
    [].slice.call(grid.children).forEach(function (n) { was.set(n, n.getBoundingClientRect()); });
  }
  if (typeof list === 'string') grid.innerHTML = list; else grid.replaceChildren.apply(grid, list);
  if (!move) return;
  [].slice.call(grid.children).forEach(function (n) {
    (n._flip || []).forEach(function (a) { a.cancel(); });
    var a = was.get(n), b = n.getBoundingClientRect();
    if (!a) n._flip = [n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: E })];
    else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) n._flip = [n.animate([{ transform: 'translate(' + (a.left - b.left) / z + 'px,' + (a.top - b.top) / z + 'px)' }, { transform: 'none' }], { duration: 400, easing: E })];
  });
};

// Низ страницы (Bottom 3432:3103): блоки появляются по одному, свечение разгорается из углов и потом медленно дышит.
// Вне экрана дыхание стоит на паузе. prefers-reduced-motion: ничего не прячем и не двигаем.
(function () {
  var bt = document.querySelector('.bt'); if (!bt || !('IntersectionObserver' in window)) return;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)'); if (rm && rm.matches) return;
  function arm(root, sel) {
    var list = [].slice.call(root.querySelectorAll(sel));
    list.forEach(function (el, i) { el.classList.add('bt-mo'); el.style.setProperty('--d', i * 80 + 'ms'); });
  }
  var consult = bt.querySelector('.bt__consult'), foot = bt.querySelector('.bt__footer');
  if (consult) arm(consult, '.bt__title, .bt__lead, .bt__row, .bt__check, a.bt__btn');
  arm(foot, '.bt__contacts, .bt__col, .bt__sub, .bt__legal');
  bt.classList.add('is-armed');
  // подвал и заявка показываются отдельно: каждая часть, когда сама дошла до экрана
  function reveal(part, cb) {
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); cb();
    }, { threshold: 0.12 });
    io.observe(part);
  }
  function play(part) {
    [].slice.call(part.querySelectorAll('.bt-mo')).forEach(function (el) {
      var d = parseInt(el.style.getPropertyValue('--d'), 10) || 0;
      el.animate([{ opacity: 0, transform: 'translate3d(0,24px,0)' }, { opacity: 1, transform: 'none' }],
        { duration: 400, delay: d, easing: 'cubic-bezier(.2,0,0,1)', fill: 'backwards' });
      el.classList.remove('bt-mo');
    });
  }
  if (consult) reveal(consult, function () { play(consult); });
  reveal(foot, function () { play(foot); });
  reveal(bt, function () {
    bt.classList.add('is-in');
    setTimeout(function () { bt.classList.remove('is-armed', 'is-in'); bt.classList.add('is-alive'); }, 1300);
  });
  new IntersectionObserver(function (es) { bt.classList.toggle('is-away', !es[es.length - 1].isIntersecting); }).observe(bt);
})();

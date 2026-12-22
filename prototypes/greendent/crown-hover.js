// Контакты: волна зуба едет за курсором (приём с hellopearl.com, решение Дианы 22.12.2026).
// Триггер pointermove · сдвиг слоёв по карте глубины · передний край до 34 px по x и 12 px по y, задний меньше · догоняние 220 мс.
// Картинка в разметке остаётся запасной: тач, prefers-reduced-motion, нет WebGL.
(function () {
  var img = document.querySelector('.contacts__crown');
  if (!img || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;
  cv.className = img.className; cv.setAttribute('aria-hidden', 'true');
  ['nodeId', 'name'].forEach(function (k) { if (img.dataset[k]) cv.dataset[k] = img.dataset[k]; });

  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var p = gl.createProgram();
  gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform sampler2D i,d;uniform vec2 m;void main(){vec2 q=u;for(int k=0;k<6;k++)q=u-m*texture2D(d,q).r;gl_FragColor=vec4(texture2D(i,clamp(q,.001,.999)).rgb,1.);}'));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(p, 'p'), um = gl.getUniformLocation(p, 'm');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var tx = 0, ty = 0, x = 0, y = 0, last = 0, run = false, seen = false;
  function draw() { gl.uniform2f(um, x * 34 / (cv.clientWidth || 1600), y * 12 / (cv.clientHeight || 1067)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function size() {
    var r = Math.min(window.devicePixelRatio || 1, 2), w = Math.min(3200, Math.round(cv.clientWidth * r)), h = Math.min(2134, Math.round(cv.clientHeight * r));
    if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    draw();
  }
  function tick(t) {
    var k = 1 - Math.exp(-Math.min(50, Math.max(0, t - last)) / 220); last = t;
    x += (tx - x) * k; y += (ty - y) * k; draw();
    if (seen && Math.abs(tx - x) + Math.abs(ty - y) > .0008) requestAnimationFrame(tick); else run = false;
  }
  function go() { if (!run && seen) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }

  Promise.all([load('assets/home/contacts-crown-hover.webp?v=1'), load('assets/home/contacts-crown-depth.png?v=1')]).then(function (a) {
    a.forEach(function (im, n) {
      gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(p, n ? 'd' : 'i'), n);
    });
    img.replaceWith(cv); size();
    cv.addEventListener('webglcontextlost', function () { cv.replaceWith(img); });
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else addEventListener('resize', size);
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }).observe(cv);
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; go(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { tx = ty = 0; go(); });
  }).catch(function () {});
})();

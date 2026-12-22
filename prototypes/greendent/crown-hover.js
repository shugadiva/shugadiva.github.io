// Контакты: волна зуба едет за курсором (приём с hellopearl.com, решение Дианы 22.12.2026).
// Триггер pointermove · передний край до ±26 px по x и ±13 px по y, задний ряд навстречу до ∓20 и ∓9 (у Pearl замерено 20 и 17) · догоняние 130 мс.
// Слои без потерь (qa/Contacts/crown-hover/layers.py), выборка бикубическая, лёгкий шум против полос на градиенте.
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
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, [
    'precision highp float;varying vec2 u;uniform sampler2D b,f,k,d;uniform vec2 mf,mb;',
    'const vec2 S=vec2(1536.,1024.);',
    // бикубика Катмулла-Рома: картинка 1536 растягивается до 1600 и шире, билинейная мылит
    'vec3 cub(sampler2D t,vec2 q){vec2 s=clamp(q,.002,.998)*S,c=floor(s-.5)+.5,r=s-c;vec2 w0=r*(-.5+r*(1.-.5*r)),w1=1.+r*r*(-2.5+1.5*r),w2=r*(.5+r*(2.-1.5*r)),w3=r*r*(-.5+.5*r),w=w1+w2,o=w2/w;',
    'vec2 a=(c-1.)/S,m=(c+o)/S,z=(c+2.)/S;',
    'return texture2D(t,vec2(a.x,a.y)).rgb*w0.x*w0.y+texture2D(t,vec2(m.x,a.y)).rgb*w.x*w0.y+texture2D(t,vec2(z.x,a.y)).rgb*w3.x*w0.y',
    '+texture2D(t,vec2(a.x,m.y)).rgb*w0.x*w.y+texture2D(t,m).rgb*w.x*w.y+texture2D(t,vec2(z.x,m.y)).rgb*w3.x*w.y',
    '+texture2D(t,vec2(a.x,z.y)).rgb*w0.x*w3.y+texture2D(t,vec2(m.x,z.y)).rgb*w.x*w3.y+texture2D(t,vec2(z.x,z.y)).rgb*w3.x*w3.y;}',
    'float rnd(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){vec2 q=u;for(int n=0;n<5;n++)q=u-mb*(1.-texture2D(d,q).r);',
    'vec2 g=u-mf;vec3 c=mix(cub(b,q),cub(f,g),texture2D(k,clamp(g,.001,.999)).r);',
    'gl_FragColor=vec4(c+(rnd(gl_FragCoord.xy)-.5)/255.,1.);}'
  ].join('\n')));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(p, 'p'), uf = gl.getUniformLocation(p, 'mf'), ub = gl.getUniformLocation(p, 'mb');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var tx = 0, ty = 0, x = 0, y = 0, last = 0, run = false, seen = false;
  function draw() { var w = 1600, h = 1067; gl.uniform2f(uf, x * 26 / w, y * 13 / h); gl.uniform2f(ub, -x * 20 / w, -y * 9 / h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function size() {
    var r = Math.min(window.devicePixelRatio || 1, 2), w = Math.min(4096, Math.round(cv.clientWidth * r)), h = Math.min(2732, Math.round(cv.clientHeight * r));
    if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    draw();
  }
  function tick(t) {
    var k = 1 - Math.exp(-Math.min(50, Math.max(0, t - last)) / 130); last = t;
    x += (tx - x) * k; y += (ty - y) * k; draw();
    if (seen && Math.abs(tx - x) + Math.abs(ty - y) > .0008) requestAnimationFrame(tick); else run = false;
  }
  function go() { if (!run && seen) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }

  Promise.all(['back.webp', 'front.webp', 'mask.png', 'depth.png'].map(function (n) { return load('assets/home/contacts-crown-' + n + '?v=2'); })).then(function (a) {
    a.forEach(function (im, n) {
      gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(p, 'bfkd'[n]), n);
    });
    img.replaceWith(cv); size();
    cv.addEventListener('webglcontextlost', function () { cv.replaceWith(img); });
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else addEventListener('resize', size);
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }).observe(cv);
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; go(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { tx = ty = 0; go(); });
  }).catch(function () {});
})();

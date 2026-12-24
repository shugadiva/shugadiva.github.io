// Сквозной образ страницы: стеклянное кольцо с раскрытием, как в знаке GREEN DENT. Рисуется кодом (WebGL), без картинок.
// Ring(canvas, { r, w, gap, x, y, dark }) → { set(props) }: r радиус осевой линии, w половина толщины (в долях высоты), gap раскрытие в радианах.
(function () {
  var FS = [
    'precision highp float;',
    'uniform vec2 R; uniform float T, r, w, gap, rot, dark, bar; uniform vec2 c;',
    // фон: сверху ровно цвет блока, свет снизу
    'vec3 bg(float y){',
    '  vec3 a=vec3(.0,.216,.235), b=vec3(.0,.216,.235), d=vec3(.118,.447,.373), e=vec3(.514,.776,.643), f=vec3(.906,.957,.918);',
    '  y=clamp(y,0.,1.);',
    '  vec3 k=mix(a,b,smoothstep(0.,.20,y)); k=mix(k,d,smoothstep(.16,.52,y)); k=mix(k,e,smoothstep(.46,.78,y)); k=mix(k,f,smoothstep(.72,1.,y));',
    '  return k; }',
    'float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
    // дуга со скруглёнными концами
    'float arc(vec2 p,float ra,float rb,float g){',
    '  float s=sin(rot),q=cos(rot); p=mat2(q,-s,s,q)*p; vec2 o=p; p=vec2(p.y,-p.x); p.x=abs(p.x);',
    '  float an=3.14159265-g*.5; vec2 sc=vec2(sin(an),cos(an));',
    '  float d=(sc.y*p.x>sc.x*p.y ? length(p-sc*ra) : abs(length(p)-ra))-rb;',
    // язычок внутрь от нижнего конца, как у G в знаке; bar 0..1 длина
    '  if(bar<.01) return d; vec2 A=ra*vec2(cos(g*.5),sin(g*.5)), B=A-vec2(ra*.62*bar,ra*.04), pa=o-A, ba=B-A;',
    '  float e=length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-rb*.74, k=rb*.55, h=max(k-abs(d-e),0.)/k; return min(d,e)-h*h*k*.25; }',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/R; uv.y=1.-uv.y; float asp=R.x/R.y;',
    '  vec2 p=vec2((uv.x-.5)*asp,uv.y-.5)-c;',
    '  float d=arc(p,r,w,gap); vec2 h=vec2(.0012,0.);',
    '  vec2 n=vec2(arc(p+h.xy,r,w,gap)-arc(p-h.xy,r,w,gap),arc(p+h.yx,r,w,gap)-arc(p-h.yx,r,w,gap)); n/=max(length(n),1e-5);',
    '  float y=mix(uv.y,uv.y*.46,dark);',
    '  vec3 col=bg(y);',
    // мягкое свечение вокруг
    '  float a=atan(p.y,p.x);',
    '  float glow=exp(-max(d,0.)*7.)*.16*(.6+.4*sin(a*1.+T*.16)); col+=vec3(.32,.86,.42)*glow*(1.-smoothstep(.45,1.,y)*.9);',
    // стекло: край гнёт свет, середина прозрачная
    '  float t=clamp(-d/w,0.,1.); float bend=pow(1.-t,2.4);',
    '  vec3 gl=bg(y-n.y*bend*.34-.035*dark); gl=mix(gl,gl*vec3(.90,1.,.94)+vec3(.0,.02,.012),.8);',
    // резкость края живёт: спереди тонкая линия, сбоку уходит в размытие
    '  float foc=.5+.5*cos(a-1.05+sin(T*.11)*.35); foc=mix(foc,.5+.5*cos(2.*(a+.6)+T*.07),.45);',
    '  float soft=mix(.030,.0016,smoothstep(.12,.72,foc));',
    '  float px=1.2/R.y; float inside=smoothstep(soft+px,-soft-px,d);',
    '  col=mix(col,gl,inside);',
    '  float lt=.5-.5*n.y;', // верхние кромки ловят свет, нижние дают тень
    '  float line=exp(-pow(d/(soft*.9+px),2.));',
    '  float rim=exp(-max(-d,0.)/(w*.20))*inside;',
    '  vec3 hi=mix(vec3(.74,.97,.84),vec3(.36,.90,.42),.5+.5*sin(a*2.+T*.13));',
    '  float str=mix(.22,.95,smoothstep(.12,.72,foc));',
    '  col+=hi*line*str*mix(.25,.62,lt)*(1.-smoothstep(.50,.92,y)*.85);',
    '  col+=hi*rim*.17*lt*(1.-smoothstep(.5,.95,y));',
    '  col=mix(col,vec3(.03,.33,.27),line*str*smoothstep(.50,.92,y)*.62);',
    '  col=mix(col,vec3(.20,.58,.44),rim*.30*smoothstep(.55,1.,y)*(1.-lt));',
    '  col+=(hash(gl_FragCoord.xy)-.5)/170.;',
    '  gl_FragColor=vec4(col,1.); }'].join('\n');
  window.Ring = function (cv, o) {
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var U, ok = false;
    function sh(t, src) { var x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; }
    function init() {
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      ok = !gl.isContextLost() && gl.getProgramParameter(pr, gl.LINK_STATUS); cv.style.visibility = 'hidden'; if (!ok) return; // под холстом лежит градиент, он и останется
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      U = {}; ['R', 'T', 'r', 'w', 'gap', 'rot', 'dark', 'bar', 'c'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    }
    init();
    // видеокарта может сбросить контекст: прячем холст и собираем заново
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ok = false; cv.style.visibility = 'hidden'; });
    cv.addEventListener('webglcontextrestored', function () { init(); kick(); });
    var s = Object.assign({ r: .3, w: .1, gap: .5, rot: 0, dark: 0, bar: 0, x: 0, y: 0 }, o), on = false, still = o.still, t0 = performance.now(), raf = 0;
    function size() { var k = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(cv.clientWidth * k), H = Math.round(cv.clientHeight * k); if (W && (cv.width !== W || cv.height !== H)) { cv.width = W; cv.height = H; } gl.viewport(0, 0, cv.width, cv.height); }
    function draw(now) {
      raf = 0; if (!ok) return; size(); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, still ? 6 : (now - t0) / 1000 + 6);
      ['r', 'w', 'gap', 'rot', 'dark', 'bar'].forEach(function (k) { gl.uniform1f(U[k], s[k]); }); gl.uniform2f(U.c, s.x, s.y); gl.drawArrays(gl.TRIANGLES, 0, 3); if (cv.style.visibility) cv.style.visibility = '';
      if (on && !still) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on) kick(); }, { rootMargin: '100px' }).observe(cv);
    addEventListener('resize', kick);
    return { set: function (p) { Object.assign(s, p); if (on) kick(); }, get: s };
  };
})();

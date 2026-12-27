// The bull and the bear at the top of the website. They meet in the middle and become the logo.
// Plain WebGL, no library. The shapes are in heads.bin, made from icons/logo.svg.
(() => {
  const box = document.getElementById('duel'); if (!box) return;
  const cv = box.querySelector('canvas'), btn = box.querySelector('button'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fail = () => { box.classList.add('flat'); btn.hidden = true; };
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return fail();
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('link'); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  // H moves one head, W moves both together. The cut is made between the two, so the halves always fit
  const VS = `attribute vec3 a;attribute vec3 n;uniform mat4 H,W,P;uniform vec3 S;varying vec3 vN,vP;varying float vX;
void main(){vec4 g=H*vec4(a*S,1.);vX=g.x;vec4 w=W*g;vP=w.xyz;vN=mat3(W[0].xyz,W[1].xyz,W[2].xyz)*(mat3(H[0].xyz,H[1].xyz,H[2].xyz)*n);gl_Position=P*w;}`;
  const FS = `precision highp float;uniform vec3 C,E,R;uniform float side,cut,shine,hot;varying vec3 vN,vP;varying float vX;
void main(){if(side*vX>-cut)discard;
if(!gl_FrontFacing){gl_FragColor=vec4(C*.34+R*.05,1.);return;}
vec3 N=normalize(vN),V=normalize(E-vP),L=normalize(vec3(-.35,.75,.95)),L2=normalize(vec3(side*.9,-.15,.35));
float d=max(dot(N,L),0.),b=max(dot(N,L2),0.),s=pow(max(dot(N,normalize(L+V)),0.),46.),r=pow(1.-max(dot(N,V),0.),3.);
vec3 c=C*(.42+.72*d)+C*b*.16+vec3(1.)*s*shine+R*r*.55+C*hot;gl_FragColor=vec4(c,1.);}`;
  // little candles that fly out when they meet
  const VC = `attribute vec3 a;attribute vec3 n;uniform mat4 H,P;varying vec3 vN;void main(){vN=mat3(H[0].xyz,H[1].xyz,H[2].xyz)*n;gl_Position=P*H*vec4(a,1.);}`;
  const FC = `precision mediump float;uniform vec4 C;varying vec3 vN;void main(){float d=.55+.55*max(dot(normalize(vN),normalize(vec3(-.35,.75,.95))),0.);gl_FragColor=vec4(C.rgb*d,1.)*C.a;}`;
  let A, B, cube; try { A = prog(VS, FS, ['a', 'n']); B = prog(VC, FC, ['a', 'n']); } catch (e) { return fail(); }
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  { const v = [], x = []; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((n, k) => { const u = [n[1], n[2], n[0]], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v.push(...[0, 1, 2].map(q => (n[q] + u[q] * i + w[q] * j) / 2), ...n); x.push(...[0, 1, 2, 0, 2, 3].map(q => q + k * 4)); }); cube = { v: buf(gl.ARRAY_BUFFER, new Float32Array(v)), i: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x)) }; }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]), Sc = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }, Ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, Rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const all = (...m) => m.reduce(mul), cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, q = (t, a, b) => cl((t - a) / (b - a)), sin = Math.sin;
  const rnd = i => { const x = sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
  // seconds: apart, step back, charge, meet, turn as one, let go
  const BACK = 2.5, GO = 3.15, HIT = 3.55, OFF = 9.4, END = 10.4, D = 620;
  let M = [], t = 0, first = 1, last = 0, on = 0, seen = 1, run = !calm, tx = 0, ty = 0, px = 0, py = 0, raf = 0;
  function frame() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const asp = w / h, far = Math.max(112, Math.min(250, 112 * asp * .5));
    let k = t < BACK ? 0 : t < GO ? -.09 * sm(q(t, BACK, GO)) : t < HIT ? mix(-.09, 1, q(t, GO, HIT) ** 2.4) : t < OFF ? 1 : 1 - sm(q(t, OFF, END));
    const enter = first ? 1 - (1 - q(t, 0, .9)) ** 3 : 1, one = cl(k), x = far * (1 - k) + (1 - enter) * 260, a = t - HIT, met = a > 0 && t < OFF + .1;
    const jolt = met ? Math.exp(-a * 5) * sin(a * 24) : 0, hot = met ? Math.exp(-a * 5) * .4 : 0, turn = met ? sm(q(a, .35, 1.3)) * (1 - sm(q(t, OFF - .7, OFF))) : 0;
    const halfH = mix(Math.max(112, (far + 98) / asp), Math.max(108, 104 / asp), sm(one)), P = mul(new Float32Array([D / halfH / asp / 1, 0, 0, 0, 0, D / halfH, 0, 0, 0, 0, -1.4, -1, 0, 0, -400, 0]), T(0, 0, -D));
    px += (tx - px) * .08; py += (ty - py) * .08;
    const W = all(T(0, met ? sin(a * 1.5) * 3 * turn : 0, 0), Ry(turn * sin((a - .35) * 1.25) * .36 + px * .35 * (.4 + turn)), Rx(turn * sin(a * .9) * .09 + py * .2), Sc(1 + jolt * .09, 1 - jolt * .07, 1));
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(16640); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.useProgram(A.p); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    gl.uniformMatrix4fv(A.u.P, false, P); gl.uniformMatrix4fv(A.u.W, false, W); gl.uniform3f(A.u.E, 0, 0, D); gl.uniform1f(A.u.cut, 3); gl.uniform1f(A.u.hot, hot);
    for (const s of [-1, 1]) { // -1 the bull on the left, 1 the bear on the right
      const f = 1 - one, i = t * (s < 0 ? 1.7 : 1.45) + (s < 0 ? 0 : 1.2), charge = q(t, BACK, GO) * (1 - q(t, GO + .15, HIT)), nod = f * (sin(i) * .07 + (s < 0 ? charge * .42 : -charge * .16)), yaw = f * (-s * .52 + sin(i * .7) * .2), roll = f * (sin(i * .9) * .05 + s * charge * .08);
      const H = all(T(s * x, f * sin(i * 1.1) * 4, f * 10), Ry(yaw), Rx(nod), Rz(roll)); gl.uniformMatrix4fv(A.u.H, false, H); gl.uniform1f(A.u.side, -s);
      gl.uniform3f(A.u.S, .005, .005, s < 0 ? .0061 : .005); const c = s < 0 ? [.122, .651, .478] : [.898, .282, .302]; const rim = s < 0 ? [.62, 1, .84] : [1, .72, .66];
      for (const j of [0, 1]) { const m = M[(s < 0 ? 0 : 2) + j]; gl.uniform3f(A.u.C, ...(j ? [.05, .043, .04] : c)); gl.uniform3f(A.u.R, ...(j ? [.1, .1, .1] : rim)); gl.uniform1f(A.u.shine, j ? .3 : .38); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 10, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 10, 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
    }
    if (met && a < 1.7) { gl.useProgram(B.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(B.u.P, false, P); gl.bindBuffer(gl.ARRAY_BUFFER, cube.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cube.i);
      const al = 1 - sm(q(a, .7, 1.7)); for (let i = 0; i < 34; i++) { const an = (i + rnd(i)) / 34 * 6.283, v = 150 + 330 * rnd(i + 50), e = (1 - Math.exp(-a * 2.6)) / 2.6, up = i % 2, X = Math.cos(an) * v * e * 1.25, Y = sin(an) * v * e * .8 - 60 * a * a, m = all(T(X, Y, -30 + 60 * rnd(i + 9)), Ry(a * 4 * (rnd(i + 7) - .5) + i), Rz((rnd(i + 3) - .5) * .9 + a * (rnd(i + 5) - .5) * 3)), z = 4 + 5 * rnd(i + 20); gl.uniform4f(B.u.C, ...(up ? [.16, .74, .55] : [.93, .33, .35]), al); for (const [sx, sy] of [[z, z * 2.2], [z * .22, z * 4]]) { gl.uniformMatrix4fv(B.u.H, false, mul(m, Sc(sx, sy, sx))); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0); } } }
    box.style.setProperty('--one', sm(one).toFixed(3)); box.style.setProperty('--hit', hot.toFixed(3));
  }
  function loop(now) { raf = 0; const d = Math.min(.05, (now - last) / 1000 || 0); last = now; t += d; if (t >= END) { t -= END; first = 0; } frame(); go(); }
  function go() { if (on && run && seen && !document.hidden && !raf) raf = requestAnimationFrame(loop); }
  const REST = OFF - .02, still = () => { t = REST; frame(); };
  const label = () => { btn.setAttribute('aria-label', run ? 'Pause the animation' : 'Play the animation'); btn.classList.toggle('off', !run); };
  btn.onclick = () => { run = !run; label(); last = performance.now(); if (run && t === REST) t = 0; go(); }; label();
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; }); box.addEventListener('pointerleave', () => { tx = ty = 0; });
  document.addEventListener('visibilitychange', () => { last = performance.now(); go(); }); new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); go(); }).observe(box); addEventListener('resize', () => { if (on && !raf) frame(); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = 0; fail(); });
  fetch('heads.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => {
    const h = new Uint32Array(b, 0, 8); let o = 32; for (let i = 0; i < 4; i++) { const nv = h[i * 2], ni = h[i * 2 + 1], v = buf(gl.ARRAY_BUFFER, new Uint8Array(b, o, nv * 10)); o += nv * 10; const x = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, o, ni * 2)); o += ni * 2; o += (4 - (o - 32) % 4) % 4; M.push({ v, i: x, n: ni }); }
    on = 1; box.classList.add('on'); window.__duel = s => { t = s; first = s < .9; frame(); }; if (run) { last = performance.now(); go(); } else still();
  }).catch(fail);
})();

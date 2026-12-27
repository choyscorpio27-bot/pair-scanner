// The bull and the bear at the top of the website. They meet in the middle and become the logo.
// The drawing in index.html is the finished logo, so the page looks right without this file too.
(() => {
  const box = document.getElementById('duel'); if (!box) return;
  const $ = q => box.querySelector(q), sv = $('svg'), btn = $('button'), both = $('#dk'), bull = $('#db'), bear = $('#dr'), eyeB = $('#de'), eyeR = $('#df'), earL = $('#dl'), earR = $('#dm'), scan = $('#ds'), bits = $('#dc');
  const cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, q = (t, a, b) => cl((t - a) / (b - a)), sin = Math.sin, set = (e, s) => e.setAttribute('transform', s);
  const rnd = i => { const x = sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); }, N = 26;
  bits.innerHTML = Array.from({ length: N }, (_, i) => { const h = 9 + 13 * rnd(i + 20), w = 5 + 4 * rnd(i + 31); return `<g fill="${i % 2 ? '#1fa67a' : '#e5484d'}"><rect x="-1" y="${-h}" width="2" height="${2 * h}"/><rect x="${-w / 2}" y="${-h * .58}" width="${w}" height="${h * 1.16}" rx="1"/></g>`; }).join('');
  const bit = [...bits.children];
  // seconds: apart, step back, charge, meet, one logo, let go
  const BACK = 2.6, GO = 3.25, HIT = 3.6, OFF = 8.6, END = 9.5, REST = OFF - .02;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let t = 0, first = 1, last = 0, seen = 1, run = !calm, raf = 0, w = 0, h = 0;
  const size = () => { const r = box.getBoundingClientRect(); w = r.width; h = r.height; sv.setAttribute('viewBox', `${-w / 2} ${-h / 2} ${w} ${h}`); };
  const blink = (t, at) => { const x = Math.abs(t - at); return x < .09 ? .12 + .88 * x / .09 : 1; };
  function frame() {
    const asp = w / h, far = Math.max(108, Math.min(230, 54 * asp)), k = t < BACK ? 0 : t < GO ? -.1 * sm(q(t, BACK, GO)) : t < HIT ? mix(-.1, 1, q(t, GO, HIT) ** 2.4) : t < OFF ? 1 : 1 - sm(q(t, OFF, END));
    const one = cl(k), f = 1 - one, a = t - HIT, met = a > 0 && t < OFF, enter = first ? 1 - (1 - q(t, 0, .8)) ** 3 : 1, x = far * (1 - k) + (1 - enter) * 260;
    const jolt = met ? Math.exp(-a * 5.5) * sin(a * 26) : 0, hot = met ? Math.exp(-a * 6) : 0, calmly = met ? sm(q(a, .8, 1.6)) * (1 - sm(q(t, OFF - .6, OFF))) : 0;
    const z = h / 2 / mix(Math.max(106, (far + 100) / asp), 103, sm(one)), pulse = 1 + calmly * .03 * sin((a - .8) * 2.6);
    set(both, `scale(${z}) translate(0 ${calmly * 2 * sin(a * 1.7)}) rotate(${calmly * 3.5 * sin((a - .8) * 1.5)}) scale(${pulse * (1 + jolt * .12)} ${pulse * (1 - jolt * .1)})`);
    const ch = q(t, BACK, GO) * (1 - q(t, GO + .1, HIT)), run1 = sin(Math.PI * q(t, GO, HIT));
    set(bull, `translate(${-x} ${f * (3 * sin(t * 2.1) + ch * 7)}) rotate(${f * (3.5 * sin(t * 1.5) + 3) + ch * 13}) scale(${1 + run1 * .08} ${1 - run1 * .06})`);
    set(bear, `translate(${x} ${f * (3 * sin(t * 1.8 + 1.4) - ch * 4)}) rotate(${f * (3.5 * sin(t * 1.35 + 2) - 3) - ch * 9}) scale(${1 + run1 * .08 + ch * .04} ${1 - run1 * .06 + ch * .04})`);
    const e1 = Math.min(blink(t, 1.3), blink(t, 5.9)) * (1 - ch * .35), e2 = Math.min(blink(t, 1.9), blink(t, 5.9)) * (1 - ch * .35);
    set(eyeB, `translate(0 ${102 * (1 - e1)}) scale(1 ${e1})`); set(eyeR, `translate(0 ${98.5 * (1 - e2)}) scale(1 ${e2})`);
    const flick = 13 * sin(t * 26) * (q(t, 1.55, 1.65) * (1 - q(t, 1.9, 2.05)) + q(t, 6.7, 6.8) * (1 - q(t, 7, 7.2)));
    set(earL, `rotate(${flick} 58 86)`); set(earR, `rotate(${-flick} 142 86)`);
    const s = q(a, 1.7, 2.9), on = met && s > 0 && s < 1; scan.style.display = on ? '' : 'none'; if (on) { set(scan, `translate(${mix(-108, 108, sm(s))} 0)`); scan.style.opacity = Math.min(1, s * 8, (1 - s) * 8); }
    const fly = met && a < 1.5; bits.style.display = fly ? '' : 'none';
    if (fly) { bits.style.opacity = 1 - sm(q(a, .7, 1.5)); bit.forEach((b, i) => { const an = (i + rnd(i)) / N * 6.283, v = (190 + 260 * rnd(i + 50)) * (1 - Math.exp(-a * 3)) / 2.2; set(b, `scale(${z}) translate(${Math.cos(an) * v * 1.35} ${sin(an) * v * .8 + 50 * a * a}) rotate(${(rnd(i + 3) - .5) * 70 + a * (rnd(i + 5) - .5) * 200})`); }); }
    box.style.setProperty('--one', sm(one).toFixed(3)); box.style.setProperty('--hit', (hot * .5).toFixed(3));
  }
  function loop(now) { raf = 0; t += Math.min(.05, (now - last) / 1000 || 0); last = now; if (t >= END) { t -= END; first = 0; } frame(); go(); }
  function go() { if (run && seen && !document.hidden && !raf) raf = requestAnimationFrame(loop); }
  const label = () => { btn.setAttribute('aria-label', run ? 'Pause the animation' : 'Play the animation'); btn.classList.toggle('off', !run); };
  btn.onclick = () => { run = !run; label(); last = performance.now(); if (run && t === REST) t = 0; go(); };
  document.addEventListener('visibilitychange', () => { last = performance.now(); go(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); go(); }).observe(box);
  addEventListener('resize', () => { size(); if (!raf) frame(); });
  window.__duel = s => { t = s; first = s < .9; frame(); };
  btn.hidden = false; label(); size(); if (calm) t = REST; frame(); last = performance.now(); go();
})();

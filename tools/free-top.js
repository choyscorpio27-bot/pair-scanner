// The top of the clients' app: it starts as the logo, then the bull and the bear pull apart and stretch the name between them.
// It plays when the app opens, when someone comes back after a minute, and when the top is tapped. A new tab gives a short tug.
(() => {
  const top = document.getElementById('top'), [bull, word, bear] = top.children; if (!bear || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, q = (t, a, b) => cl((t - a) / (b - a)), all = [bull, word, bear];
  let raf = 0, away = 0, g;
  const clear = () => { for (const e of all) e.style.transform = e.style.clipPath = e.style.opacity = ''; top.style.overflow = ''; };
  const measure = () => { clear(); const b = bull.getBoundingClientRect(), n = word.getBoundingClientRect(), r = bear.getBoundingClientRect(); g = { d: (r.left - b.left) / 2, h: b.width, pad: n.left - b.right, n: n.width }; return g.n > 0; };
  // p: 0 is the logo, 1 is the normal top of the app, more than 1 is overstretched
  const pose = (p, lean, z, shake) => {
    const off = g.d * (1 - p) + shake, w = Math.max(0, 2 * (g.d - g.d * (1 - p)) - g.h - 2 * g.pad) / g.n, cut = Math.max(0, g.h / 2 - g.d * p + g.h * .015) / g.h * 100;
    bull.style.transform = `translateX(${off}px) rotate(${-lean}deg) scale(${z})`; bear.style.transform = `translateX(${shake * 2 - off}px) rotate(${lean}deg) scale(${z})`;
    bull.style.clipPath = cut > 0 ? `inset(-20% ${cut}% -20% -20%)` : ''; bear.style.clipPath = cut > 0 ? `inset(-20% -20% -20% ${cut}%)` : '';
    word.style.transform = `translateX(${shake}px) scale(${w},${Math.max(.9, Math.min(1.22, 1 + .3 * (1 - w)))})`; word.style.opacity = cl(w * 5 - .25);
  };
  const PULL = 1.05, HARD = 1.4, SNAP = 2.25, DONE = 3.5;
  const open = t => {
    if (t < PULL) { const pop = 1 - Math.exp(-t * 9) * Math.cos(t * 16), wind = sm(q(t, .78, PULL)); return pose(0, 0, mix(.7, 1.2, pop) - wind * .16, 0); }
    if (t < HARD) { const k = sm(q(t, PULL, HARD)); return pose(.6 * k, 11 * k, mix(1.04, 1, k), 0); }
    if (t < SNAP) { const k = q(t, HARD, SNAP); return pose(.6 + .16 * k, 11 + 5 * k, 1, Math.sin(t * 62) * (.5 + 1.1 * k)); }
    const a = t - SNAP, p = a < .09 ? mix(.76, 1.07, a / .09) : 1 + .07 * Math.exp(-(a - .09) * 5) * Math.cos((a - .09) * 21); pose(p, 16 * Math.exp(-a * 7), 1, 0);
  };
  const tug = t => { const e = Math.sin(Math.PI * q(t, 0, .3)), a = t - .3; pose(t < .3 ? 1 - .05 * e : 1 + .05 * Math.exp(-a * 6) * Math.sin(a * 24), 9 * Math.sin(Math.PI * q(t, 0, .5)), 1, 0); };
  const play = (f, end) => { cancelAnimationFrame(raf); if (!measure()) return; let s = 0; f(0); const step = n => { s = s || n; const t = (n - s) / 1000; if (t >= end) return clear(); f(t); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  const start = () => play(open, DONE);
  start(); top.addEventListener('click', start); addEventListener('resize', () => { cancelAnimationFrame(raf); clear(); });
  document.addEventListener('click', e => { if (e.target.closest('nav [data-p]')) play(tug, 1.1); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 6e4) start(); });
  top.__at = t => { cancelAnimationFrame(raf); measure(); open(t); };
})();

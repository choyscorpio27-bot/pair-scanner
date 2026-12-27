// The logo at the top of the website and of both apps. It starts as the official logo, opens smoothly, and the name shows in the middle.
// It plays when the page opens, when someone comes back after a minute, and when the logo is tapped. Joy wants it smooth: no pulling, no shaking.
(() => {
  const top = document.getElementById('top'), [bull, word, bear] = top ? top.children : []; if (!bear || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cl = x => Math.max(0, Math.min(1, x)), ease = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }, HOLD = 1, OPEN = 1.8, SOFT = 34, DONE = HOLD + OPEN;
  let raf = 0, away = 0, g;
  const clear = () => { for (const e of [bull, word, bear]) e.style.transform = e.style.clipPath = e.style.opacity = ''; word.style.webkitMaskImage = word.style.maskImage = ''; };
  const measure = () => { clear(); const b = bull.getBoundingClientRect(), n = word.getBoundingClientRect(), r = bear.getBoundingClientRect(); g = { d: (r.left - b.left) / 2, h: b.width, pad: n.left - b.right, n: n.width }; return g.n > 0; };
  const pose = t => {
    const p = ease((t - HOLD) / OPEN), off = g.d * (1 - p), show = cl(t / .45), z = 1 + .12 * (1 - p), cut = Math.max(0, g.h / 2 - g.d * p + g.h * .015) / g.h * 100;
    bull.style.transform = `translateX(${off}px) scale(${z})`; bear.style.transform = `translateX(${-off}px) scale(${z})`; bull.style.opacity = bear.style.opacity = show;
    bull.style.clipPath = cut > 0 ? `inset(-20% ${cut}% -20% -20%)` : ''; bear.style.clipPath = cut > 0 ? `inset(-20% -20% -20% ${cut}%)` : '';
    const side = (g.n - Math.max(0, 2 * g.d * p - g.h - g.pad)) / 2 - SOFT * cl((p - .82) / .18), m = `linear-gradient(90deg,transparent ${side}px,#000 ${side + SOFT}px,#000 ${g.n - side - SOFT}px,transparent ${g.n - side}px)`; word.style.webkitMaskImage = word.style.maskImage = m; word.style.opacity = 2 * g.d * p > g.h + g.pad ? cl((p - .3) / .45) : 0;
  };
  const play = () => { cancelAnimationFrame(raf); if (!measure()) return; let s = 0; pose(0); const step = n => { s = s || n; const t = (n - s) / 1000; if (t >= DONE) return clear(); pose(t); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  play(); top.addEventListener('click', play); addEventListener('resize', () => { cancelAnimationFrame(raf); clear(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 6e4) play(); });
  top.__at = t => { cancelAnimationFrame(raf); measure(); pose(t); };
})();

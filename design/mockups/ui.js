/* ChristmEscape mockups: the interface behaviour (decision-log 2026-12-14 18:11).
   - views: each [data-view] is one state of the screen; a picker outside the game switches them
     (#2 in the address opens the second one). A view may set data-done (bulbs lit),
     data-doudou-label (Doudou's label, when it differs from the scene's) and data-confetti.
   - .garland: the progress, 5 bulbs on a cord; .badge and .portrait get a drawn silhouette.
   - dialogue lines are typed out; confetti bursts on the gift. Load after scene.js. */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ---------- silhouettes for the image slots ---------- */

  const CAT = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 30 L24 4 L44 22 Q50 20 56 22 L76 4 L82 30 Q92 44 88 62 Q82 90 50 92 Q18 90 12 62 Q8 44 18 30Z" style="fill:var(--decor-black, black)"/><ellipse cx="36" cy="52" rx="7" ry="8" style="fill:var(--decor-cat-eye, gold)"/><ellipse cx="64" cy="52" rx="7" ry="8" style="fill:var(--decor-cat-eye, gold)"/><ellipse cx="36" cy="53" rx="2.4" ry="6" style="fill:var(--decor-black, black)"/><ellipse cx="64" cy="53" rx="2.4" ry="6" style="fill:var(--decor-black, black)"/><path d="M45 66 Q50 70 55 66" style="fill:none;stroke:var(--decor-red-light, red);stroke-width:3;stroke-linecap:round"/></svg>';
  const BUST = '<svg viewBox="0 0 100 120" aria-hidden="true"><circle cx="50" cy="38" r="24"/><path d="M8 120 Q10 74 50 70 Q90 74 92 120Z"/></svg>';
  const SANTA = '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M24 34 Q30 6 62 10 Q84 14 86 40 Z"/><circle cx="88" cy="40" r="7"/><circle cx="50" cy="44" r="22"/><path d="M28 52 Q50 92 72 52 Q72 70 50 78 Q28 70 28 52Z"/><path d="M4 120 Q8 76 50 74 Q92 76 96 120Z"/></svg>';

  document.querySelectorAll('.badge').forEach(b => { b.insertAdjacentHTML('afterbegin', CAT); });
  document.querySelectorAll('.portrait').forEach(p => {
    const who = p.dataset.who;
    p.insertAdjacentHTML('afterbegin', who === 'mimoune' ? CAT : who === 'doudou' ? SANTA : BUST);
  });

  /* ---------- the garland ---------- */

  const garlands = [...document.querySelectorAll('.garland')].map(g => {
    const total = +g.dataset.total || 5;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 460 78');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path class="cord" d="M0 6 C70 44 160 44 230 18 C300 44 390 44 460 6"/>';
    g.prepend(svg);
    const cord = svg.querySelector('path');
    const len = cord.getTotalLength();
    const bulbs = [];
    for (let i = 0; i < total; i++) {
      const target = 46 + i * (368 / (total - 1));
      let best = { x: 0, y: 0 }, bestD = 1e9;
      for (let l = 0; l <= len; l += 2) { const pt = cord.getPointAtLength(l); const d = Math.abs(pt.x - target); if (d < bestD) { bestD = d; best = pt; } }
      const grp = document.createElementNS(NS, 'g');
      grp.setAttribute('transform', `translate(${best.x.toFixed(1)} ${best.y.toFixed(1)}) rotate(${(i - 2) * 4})`);
      grp.innerHTML = '<rect class="cap" x="-5" y="0" width="10" height="9" rx="2"/><path class="off" d="M0 8 C-13 14 -14 34 0 44 C14 34 13 14 0 8Z"/>';
      svg.append(grp);
      bulbs.push(grp.querySelector('path'));
    }
    return { set: done => bulbs.forEach((b, i) => b.setAttribute('class', i < done ? 'on' : 'off')) };
  });

  /* ---------- typing the dialogue ---------- */

  const timers = [];
  const type = root => {
    timers.splice(0).forEach(clearTimeout);
    if (reduced) return;
    let delay = 350;
    // screen readers read a hidden full copy of the box once, not the typed lines letter by letter
    root.querySelectorAll('.vn-box').forEach(box => {
      const lines = [...box.querySelectorAll('p')];
      lines.forEach(p => { p.dataset.full ??= p.textContent; p.setAttribute('aria-hidden', 'true'); });
      let copy = box.querySelector(':scope > .sr-only');
      if (!copy) { copy = document.createElement('span'); copy.className = 'sr-only'; box.append(copy); }
      copy.textContent = '';
      timers.push(setTimeout(() => { copy.textContent = lines.map(p => p.dataset.full).join(' '); }, 100));
    });
    root.querySelectorAll('.vn-box p').forEach(p => {
      const full = p.dataset.full;
      p.textContent = '';
      [...full].forEach((ch, i) => timers.push(setTimeout(() => { p.textContent += ch; }, delay + i * 16)));
      delay += full.length * 16 + 250;
    });
  };

  /* ---------- confetti ---------- */

  let confettiRaf = 0;
  const stopConfetti = () => {
    cancelAnimationFrame(confettiRaf);
    const cv = document.getElementById('confetti');
    if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
  };
  const confetti = () => {
    stopConfetti();
    if (reduced) return;
    let cv = document.getElementById('confetti');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.append(cv); }
    const ctx = cv.getContext('2d');
    const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colours = [css('--color-primary'), css('--decor-red-light'), css('--decor-green-light'), css('--color-text'), css('--color-accent')].filter(Boolean);
    const bits = Array.from({ length: 170 }, () => {
      const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 10;
      return { x: W / 2, y: H * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colours[Math.floor(Math.random() * colours.length)] };
    });
    const t0 = performance.now();
    const step = now => {
      ctx.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.vy += 0.25; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.rot += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.fillStyle = b.c;
        ctx.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2); ctx.restore();
      }
      if (now - t0 < 5000) confettiRaf = requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
    };
    confettiRaf = requestAnimationFrame(step);
  };

  /* ---------- views and the picker ---------- */

  const views = [...document.querySelectorAll('[data-view]')];
  // a view without its own label shows the scene's label again
  const setSlot = label => { const s = document.querySelector('.scene'); s?.setDoudouLabel?.(label ?? s.dataset.doudouLabel); };
  const show = n => {
    stopConfetti();
    views.forEach((v, i) => { v.hidden = i !== n; });
    const v = views[n];
    if (!v) return;
    const done = v.dataset.done ?? document.body.dataset.done;
    if (done !== undefined) garlands.forEach(g => g.set(+done));
    setSlot(v.dataset.doudouLabel);
    type(v);
    if (v.dataset.confetti !== undefined) confetti();
    if (select) { select.value = String(n); select.parentNode.dataset.n = n + 1; }
  };

  let select = null;
  if (views.length > 1) {
    const box = document.createElement('div');
    box.className = 'mock-switch';
    select = document.createElement('select');
    select.setAttribute('aria-label', 'État de la maquette');
    views.forEach((v, i) => select.add(new Option(v.dataset.viewLabel, String(i))));
    select.addEventListener('change', () => { history.replaceState(null, '', '#' + (+select.value + 1)); show(+select.value); });
    box.append(select);
    document.body.append(box);
  }
  const fromHash = () => Math.min(Math.max((parseInt(location.hash.slice(1), 10) || 1) - 1, 0), Math.max(views.length - 1, 0));
  addEventListener('hashchange', () => show(fromHash()));
  if (views.length) show(fromHash());
})();

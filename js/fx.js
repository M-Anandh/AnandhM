/* Custom cursor + ambient background effects (particle field, shooting stars, cursor sparkle trail). */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const pointer = { x: -999, y: -999, on: false };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = true; pointer.t = performance.now(); }, { passive: true });
  document.addEventListener('pointerleave', () => pointer.on = false);

  /* ---------- Background particles + shooting stars ---------- */
  const bg = document.getElementById('fx');
  if (bg) {
    const ctx = bg.getContext('2d'); let W, H, dpr, parts = [], stars = [], nextStar = 1800;
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; bg.width = W * dpr; bg.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(70, Math.round(W * H / 20000));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.4 + .4, z: Math.random() * .8 + .2, c: Math.random() < .25 ? '93,255,176' : '59,227,255' }));
    }
    size(); addEventListener('resize', size);
    let last = 0;
    function frame(t) {
      if (!reduce) requestAnimationFrame(frame);
      if (document.hidden) return;
      const dt = Math.min(40, t - last); last = t;
      ctx.clearRect(0, 0, W, H);
      const sy = scrollY;
      for (const p of parts) {
        p.x += p.vx * dt * .06 * 16 / 16; p.y += p.vy * dt * .06;
        // gentle push away from the cursor
        const dx = p.x - pointer.x, dy = (p.y - sy * p.z * .15 % H) - pointer.y, d2 = dx * dx + dy * dy;
        if (pointer.on && d2 < 14000) { const f = (1 - d2 / 14000) * .9; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; }
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        p.ry = ((p.y - sy * p.z * .15) % H + H) % H;
      }
      // links
      ctx.lineWidth = .6;
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i];
        for (let j = i + 1; j < parts.length; j++) {
          const b = parts[j], dx = a.x - b.x, dy = a.ry - b.ry, d = dx * dx + dy * dy;
          if (d < 12000) { ctx.strokeStyle = `rgba(59,227,255,${(1 - d / 12000) * .16})`; ctx.beginPath(); ctx.moveTo(a.x, a.ry); ctx.lineTo(b.x, b.ry); ctx.stroke(); }
        }
        if (pointer.on) { const dx = a.x - pointer.x, dy = a.ry - pointer.y, d = dx * dx + dy * dy; if (d < 26000) { ctx.strokeStyle = `rgba(93,255,176,${(1 - d / 26000) * .4})`; ctx.beginPath(); ctx.moveTo(a.x, a.ry); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); } }
      }
      for (const p of parts) { ctx.fillStyle = `rgba(${p.c},${.25 + p.z * .55})`; ctx.beginPath(); ctx.arc(p.x, p.ry, p.r * p.z * 1.4, 0, 6.283); ctx.fill(); }
      // shooting stars
      nextStar -= dt; if (nextStar <= 0 && !reduce) { nextStar = 3500 + Math.random() * 5000; const x = Math.random() * W * .8 + W * .2; stars.push({ x, y: Math.random() * H * .4, vx: -(6 + Math.random() * 4), vy: 3 + Math.random() * 2.5, life: 1 }); }
      stars = stars.filter(s => s.life > 0);
      for (const s of stars) {
        s.x += s.vx; s.y += s.vy; s.life -= .012;
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14); g.addColorStop(0, `rgba(210,250,255,${s.life})`); g.addColorStop(1, 'rgba(59,227,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14); ctx.stroke();
      }
    }
    requestAnimationFrame(frame);
  }

  if (!fine) return;

  /* ---------- Custom cursor ---------- */
  document.body.classList.add('has-cursor');
  const dot = document.createElement('div'), ring = document.createElement('div'), lab = document.createElement('span');
  dot.className = 'cur-dot'; ring.className = 'cur-ring'; ring.appendChild(lab); document.body.append(ring, dot);
  let rx = innerWidth / 2, ry = innerHeight / 2, scale = 1;
  const HOVER = 'a,button,[data-open],.card,.magnetic,.icon-btn,.ring-stage,summary,label';
  document.addEventListener('pointerover', e => {
    const t = e.target.closest && e.target.closest('input,textarea,select');
    document.body.classList.toggle('cur-text', !!t);
    const h = e.target.closest && e.target.closest(HOVER);
    ring.classList.toggle('hover', !!h && !t);
    const o = e.target.closest && e.target.closest('[data-open]'); lab.textContent = o ? 'VIEW' : (e.target.closest && e.target.closest('.ring-stage') ? 'DRAG' : '');
    ring.classList.toggle('label', !!lab.textContent);
  });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    ring.classList.add('down');
    const r = document.createElement('i'); r.className = 'cur-ripple'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 700);
    if (!reduce) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + Math.random() * .4, v = 2 + Math.random() * 4; sp.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.6, l: 1, c: i % 2 ? '59,227,255' : '93,255,176', g: .93 }); }
  });
  addEventListener('pointerup', () => ring.classList.remove('down'));
  document.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = ring.style.opacity = 1; });

  /* ---------- Sparkle trail ---------- */
  const tr = document.createElement('canvas'); tr.className = 'trail'; document.body.appendChild(tr);
  const tc = tr.getContext('2d'); let sp = [], tw, th, td;
  function tsize() { td = Math.min(devicePixelRatio || 1, 1.5); tw = innerWidth; th = innerHeight; tr.width = tw * td; tr.height = th * td; tc.setTransform(td, 0, 0, td, 0, 0); }
  tsize(); addEventListener('resize', tsize);
  let lx = 0, ly = 0, cleared = false; const hist = [];
  addEventListener('pointermove', e => {
    if (reduce) return; const d = Math.hypot(e.clientX - lx, e.clientY - ly); if (d < 7) return; lx = e.clientX; ly = e.clientY;
    sp.push({ x: lx + (Math.random() - .5) * 6, y: ly + (Math.random() - .5) * 6, vx: (Math.random() - .5) * .6, vy: Math.random() * .6 + .1, r: Math.random() * 2.2 + .8, l: 1, c: Math.random() < .5 ? '59,227,255' : '93,255,176' });
    if (sp.length > 70) sp.shift();
  }, { passive: true });

  (function loop() {
    requestAnimationFrame(loop);
    rx += (pointer.x - rx) * .16; ry += (pointer.y - ry) * .16;
    dot.style.transform = `translate(${pointer.x}px,${pointer.y}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    const act = sp.length > 0 || performance.now() - (pointer.t || 0) < 600;
    if (!act) { if (!cleared) { tc.clearRect(0, 0, tw, th); hist.length = 0; cleared = true; } return; }
    cleared = false; tc.clearRect(0, 0, tw, th);
    if (!reduce && pointer.on) {
      hist.push([pointer.x, pointer.y]); if (hist.length > 22) hist.shift();
      tc.shadowBlur = 0; tc.lineCap = 'round';
      for (let i = 1; i < hist.length; i++) { const k = i / hist.length; tc.strokeStyle = `rgba(${k > .5 ? '93,255,176' : '59,227,255'},${k * .55})`; tc.lineWidth = k * 6; tc.beginPath(); tc.moveTo(hist[i - 1][0], hist[i - 1][1]); tc.lineTo(hist[i][0], hist[i][1]); tc.stroke(); }
    }
    sp = sp.filter(p => p.l > .02);
    for (const p of sp) { p.x += p.vx; p.y += p.vy; if (p.g) { p.vx *= p.g; p.vy *= p.g; } p.l -= .028; tc.fillStyle = `rgba(${p.c},${p.l * .8})`; tc.shadowColor = `rgba(${p.c},.9)`; tc.shadowBlur = 8; tc.beginPath(); tc.arc(p.x, p.y, Math.max(.1, p.r * p.l), 0, 6.283); tc.fill(); }
  })();
})();

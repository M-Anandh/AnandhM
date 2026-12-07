/* Dependency-free 3D scenes (Canvas 2D with real perspective projection):
   1. Hero "neural globe" — nodes, links, travelling signal pulses, orbit rings and 3D-orbiting tech chips.
   2. Contact wireframe torus.                                                                         */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { mouse.x = (e.clientX / innerWidth - .5) * 2; mouse.y = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  // gentle device-tilt fallback
  addEventListener('deviceorientation', e => { if (e.gamma != null) { mouse.x = Math.max(-1, Math.min(1, e.gamma / 30)); mouse.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); } }, { passive: true });
  window.__mouse = mouse;

  function fit(c) {
    const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d));
    const ctx = c.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }
  function glowSprite(rgb) {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.25, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, s, s); return c;
  }
  const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };

  const scenes = [];
  function register(canvas, factory) {
    if (!canvas) return;
    const sc = factory(canvas); sc.visible = true; sc.canvas = canvas;
    new IntersectionObserver(es => { sc.visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
    let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { sc.resize(); if (reduce) sc.draw(0); }, 80); }).observe(canvas);
    sc.resize(); scenes.push(sc); if (reduce) sc.draw(0);
  }

  /* ---------------- Hero globe ---------------- */
  function globeScene(canvas) {
    const N = 170, pts = [], edges = [], adj = Array.from({ length: N }, () => []);
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    for (let i = 0; i < N; i++) {
      const d = []; for (let j = 0; j < N; j++) if (j !== i) { const a = pts[i], b = pts[j]; d.push([(a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, j]); }
      d.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < 3; k++) { const j = d[k][1]; if (!adj[i].includes(j)) { adj[i].push(j); adj[j].includes(i) || adj[j].push(i); if (i < j || !edges.some(e => e[0] === j && e[1] === i)) edges.push([i, j]); } }
    }
    const hi = new Set(); for (let i = 3; i < N; i += 14) hi.add(i);
    const pulses = Array.from({ length: 14 }, () => { const a = (Math.random() * N) | 0; return { a, b: adj[a][(Math.random() * adj[a].length) | 0], t: Math.random(), sp: .006 + Math.random() * .008 }; });
    const gC = glowSprite('59,227,255'), gM = glowSprite('93,255,176'), gA = glowSprite('255,181,71');
    const chipEls = [...document.querySelectorAll('.orbit-chip')];
    let W = 0, H = 0, ctx, R = 0;
    const sat = [{ a: 0, sp: .5, ring: 0 }, { a: 2, sp: -.35, ring: 1 }, { a: 4, sp: .7, ring: 2 }];

    return {
      resize() { const f = fit(canvas); ctx = f.ctx; W = f.w; H = f.h; R = Math.min(W, H) * (W < 400 ? .31 : .36); },
      draw(t) {
        mouse.sx += (mouse.x - mouse.sx) * .05; mouse.sy += (mouse.y - mouse.sy) * .05;
        ctx.clearRect(0, 0, W, H);
        const cx = W / 2, cy = H / 2, camY = mouse.sx * .55, camX = -.28 + mouse.sy * .28, spin = t * .00018;
        const proj = p => { const k = 2.8 / (2.8 - p[2]); return [cx + p[0] * R * k, cy + p[1] * R * k, p[2], k]; };
        const cam = p => rotX(rotY(p, camY), camX);

        // ring guides
        const rings = [[1.42, 1.2, 0], [1.22, -.55, .9], [1.62, .2, -.6]];
        rings.forEach((rg, ri) => {
          ctx.lineWidth = 1; let prev = null;
          for (let i = 0; i <= 96; i++) {
            const a = i / 96 * TAU; let p = [Math.cos(a) * rg[0], 0, Math.sin(a) * rg[0]];
            p = rotZ(rotX(p, rg[1]), rg[2] + t * .00005 * (ri + 1)); p = cam(p); const q = proj(p);
            if (prev) { ctx.strokeStyle = `rgba(${ri === 1 ? '93,255,176' : '59,227,255'},${.05 + .22 * (q[2] + 1.6) / 3.2})`; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
            prev = q;
          }
        });

        // globe nodes
        const P = pts.map(p => proj(cam(rotY(p, spin))));
        // links in 4 depth buckets
        for (let b = 0; b < 4; b++) {
          ctx.beginPath();
          for (const [i, j] of edges) { const z = (P[i][2] + P[j][2]) / 2; if (Math.min(3, Math.max(0, ((z + 1) * 2) | 0)) !== b) continue; ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); }
          ctx.strokeStyle = `rgba(59,227,255,${.06 + b * .09})`; ctx.lineWidth = .6 + b * .25; ctx.stroke();
        }
        // back nodes, then pulses, then front nodes
        const drawNodes = front => {
          ctx.beginPath();
          for (let i = 0; i < N; i++) { const q = P[i]; if ((q[2] >= 0) !== front || hi.has(i)) continue; const r = (front ? 1.7 : 1.1) * q[3]; ctx.moveTo(q[0] + r, q[1]); ctx.arc(q[0], q[1], r, 0, TAU); }
          ctx.fillStyle = front ? 'rgba(200,245,255,.95)' : 'rgba(120,190,215,.45)'; ctx.fill();
          for (const i of hi) { const q = P[i]; if ((q[2] >= 0) !== front) continue; const s = (front ? 26 : 16) * q[3], g = i % 3 === 0 ? gM : i % 7 === 0 ? gA : gC; ctx.globalAlpha = front ? 1 : .5; ctx.drawImage(g, q[0] - s / 2, q[1] - s / 2, s, s); }
          ctx.globalAlpha = 1;
        };
        drawNodes(false);
        for (const p of pulses) {
          p.t += p.sp; if (p.t >= 1) { p.t = 0; const prev = p.a; p.a = p.b; const nb = adj[p.a].filter(x => x !== prev); p.b = (nb.length ? nb : adj[p.a])[(Math.random() * (nb.length || adj[p.a].length)) | 0]; }
          const A = P[p.a], B = P[p.b], x = A[0] + (B[0] - A[0]) * p.t, y = A[1] + (B[1] - A[1]) * p.t, z = A[2] + (B[2] - A[2]) * p.t, s = 22 * (2.8 / (2.8 - z));
          ctx.globalAlpha = .35 + .65 * (z + 1) / 2; ctx.drawImage(gM, x - s / 2, y - s / 2, s, s);
        }
        ctx.globalAlpha = 1; drawNodes(true);

        // satellites on rings
        sat.forEach(s => {
          const rg = rings[s.ring], a = t * .0006 * s.sp + s.a; let p = [Math.cos(a) * rg[0], 0, Math.sin(a) * rg[0]];
          p = cam(rotZ(rotX(p, rg[1]), rg[2] + t * .00005 * (s.ring + 1))); const q = proj(p), sz = 20 * q[3];
          ctx.drawImage(gA, q[0] - sz / 2, q[1] - sz / 2, sz, sz);
        });

        // DOM chips orbiting in 3D (behind / in front of the portrait)
        const n = chipEls.length;
        chipEls.forEach((el, i) => {
          const a = t * .00042 + i / n * TAU; let p = [Math.cos(a) * 1.34, 0, Math.sin(a) * 1.34];
          p = cam(rotZ(rotX(p, .95), -.28)); const q = proj(p), sc = .72 + .38 * (q[2] + 1.4) / 2.8;
          el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
          el.style.zIndex = q[2] > .05 ? 20 : 5; el.style.opacity = (.35 + .65 * (q[2] + 1.4) / 2.8).toFixed(2);
        });
      }
    };
  }

  /* ---------------- Contact torus ---------------- */
  function torusScene(canvas) {
    const U = 44, V = 18; let W, H, ctx;
    return {
      resize() { const f = fit(canvas); ctx = f.ctx; W = f.w; H = f.h; },
      draw(t) {
        ctx.clearRect(0, 0, W, H);
        const R0 = W * .27, r0 = W * .115, cx = W / 2, cy = H / 2, ax = t * .00031 + mouse.sy * .4, ay = t * .00042 + mouse.sx * .5;
        const grid = [];
        for (let i = 0; i < U; i++) { grid[i] = []; for (let j = 0; j < V; j++) {
          const u = i / U * TAU, v = j / V * TAU;
          let p = [(R0 + r0 * Math.cos(v)) * Math.cos(u), (R0 + r0 * Math.cos(v)) * Math.sin(u), r0 * Math.sin(v)];
          p = rotY(rotX(p, ax + .9), ay); const k = 900 / (900 - p[2] * 1.2); grid[i][j] = [cx + p[0] * k, cy + p[1] * k, p[2] / (R0 + r0)];
        } }
        for (let b = 0; b < 3; b++) {
          ctx.beginPath();
          for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
            const a = grid[i][j], c = grid[(i + 1) % U][j], d = grid[i][(j + 1) % V];
            const bk = (z) => Math.min(2, Math.max(0, ((z + 1) * 1.5) | 0));
            if (bk(a[2]) === b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); }
            if (bk(a[2]) === b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(d[0], d[1]); }
          }
          ctx.strokeStyle = b === 2 ? 'rgba(93,255,176,.55)' : `rgba(59,227,255,${.12 + b * .2})`; ctx.lineWidth = .7 + b * .35; ctx.stroke();
        }
      }
    };
  }

  register(document.getElementById('globe'), globeScene);
  register(document.getElementById('torus'), torusScene);

  if (!reduce) {
    let last = 0;
    (function loop(t) {
      requestAnimationFrame(loop);
      if (document.hidden) return;
      for (const s of scenes) if (s.visible) s.draw(t);
    })(0);
  }
})();

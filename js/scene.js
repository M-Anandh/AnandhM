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
    const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.25 : 1.5);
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

  /* ---------------- Hero globe (allocation-free: one rotation matrix per object per frame) ---------------- */
  const mRx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const mRy = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mRz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mMul = (A, B) => [
    A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
    A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
    A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8]];
  const coarse = matchMedia('(pointer:coarse)').matches || innerWidth < 760;

  function globeScene(canvas) {
    const N = coarse ? 110 : 150, pts = [], edges = [], adj = Array.from({ length: N }, () => []);
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    const seen = new Set();
    for (let i = 0; i < N; i++) {
      const d = []; for (let j = 0; j < N; j++) if (j !== i) { const a = pts[i], b = pts[j]; d.push([(a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, j]); }
      d.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < 3; k++) { const j = d[k][1], key = i < j ? i * 1000 + j : j * 1000 + i; if (seen.has(key)) continue; seen.add(key); edges.push([i, j]); adj[i].push(j); adj[j].push(i); }
    }
    const hi = []; for (let i = 3; i < N; i += coarse ? 12 : 14) hi.push(i);
    const isHi = new Uint8Array(N); hi.forEach(i => isHi[i] = 1);
    const pulses = Array.from({ length: coarse ? 8 : 12 }, () => { const a = (Math.random() * N) | 0; return { a, b: adj[a][(Math.random() * adj[a].length) | 0], t: Math.random(), sp: .006 + Math.random() * .008 }; });
    const gC = glowSprite('59,227,255'), gM = glowSprite('93,255,176'), gA = glowSprite('255,181,71');
    const chipEls = [...document.querySelectorAll('.orbit-chip')];
    const PX = new Float32Array(N), PY = new Float32Array(N), PZ = new Float32Array(N), PK = new Float32Array(N);
    const rings = [[1.42, 1.2, 0], [1.22, -.55, .9], [1.62, .2, -.6]];
    const SEG = 8, PER = 12; // each ring = 8 strokes of 12 segments
    const ringPts = rings.map(rg => { const o = []; for (let i = 0; i <= SEG * PER; i++) { const a = i / (SEG * PER) * TAU; o.push(Math.cos(a) * rg[0], 0, Math.sin(a) * rg[0]); } return o; });
    let W = 0, H = 0, ctx, R = 0, lastT = 0;
    const sat = [{ a: 0, sp: .5, ring: 0 }, { a: 2, sp: -.35, ring: 1 }, { a: 4, sp: .7, ring: 2 }];
    const chipBase = mMul(mRz(-.28), mRx(.95));

    return {
      resize() { const f = fit(canvas); ctx = f.ctx; W = f.w; H = f.h; R = Math.min(W, H) * (W < 400 ? .31 : .36); },
      draw(t) {
        const dt = lastT ? Math.min(3, (t - lastT) / 16.7) : 1; lastT = t;
        mouse.sx += (mouse.x - mouse.sx) * .05 * dt; mouse.sy += (mouse.y - mouse.sy) * .05 * dt;
        ctx.clearRect(0, 0, W, H);
        const cx = W / 2, cy = H / 2, Mc = mMul(mRx(-.28 + mouse.sy * .28), mRy(mouse.sx * .55)), spin = t * .00018;
        const kf = z => 2.8 / (2.8 - z);

        // ring guides: 3 rings x 8 strokes
        for (let ri = 0; ri < 3; ri++) {
          const rg = rings[ri], M = mMul(Mc, mMul(mRz(rg[2] + t * .00005 * (ri + 1)), mRx(rg[1]))), rp = ringPts[ri];
          ctx.lineWidth = 1;
          for (let sg = 0; sg < SEG; sg++) {
            ctx.beginPath(); let zm = 0;
            for (let i = sg * PER; i <= (sg + 1) * PER; i++) {
              const x = rp[i * 3], z0 = rp[i * 3 + 2];
              const X = M[0] * x + M[2] * z0, Y = M[3] * x + M[5] * z0, Z = M[6] * x + M[8] * z0, k = kf(Z);
              if (i === sg * PER) ctx.moveTo(cx + X * R * k, cy + Y * R * k); else ctx.lineTo(cx + X * R * k, cy + Y * R * k);
              if (i === sg * PER + (PER >> 1)) zm = Z;
            }
            ctx.strokeStyle = `rgba(${ri === 1 ? '93,255,176' : '59,227,255'},${(.05 + .22 * (zm + 1.6) / 3.2).toFixed(3)})`; ctx.stroke();
          }
        }

        // globe nodes
        const Mg = mMul(Mc, mRy(spin));
        for (let i = 0; i < N; i++) {
          const p = pts[i], X = Mg[0] * p[0] + Mg[1] * p[1] + Mg[2] * p[2], Y = Mg[3] * p[0] + Mg[4] * p[1] + Mg[5] * p[2], Z = Mg[6] * p[0] + Mg[7] * p[1] + Mg[8] * p[2], k = kf(Z);
          PX[i] = cx + X * R * k; PY[i] = cy + Y * R * k; PZ[i] = Z; PK[i] = k;
        }
        for (let b = 0; b < 4; b++) {
          ctx.beginPath();
          for (let e = 0; e < edges.length; e++) { const i = edges[e][0], j = edges[e][1]; const z = (PZ[i] + PZ[j]) / 2; if (Math.min(3, Math.max(0, ((z + 1) * 2) | 0)) !== b) continue; ctx.moveTo(PX[i], PY[i]); ctx.lineTo(PX[j], PY[j]); }
          ctx.strokeStyle = `rgba(59,227,255,${.06 + b * .09})`; ctx.lineWidth = .6 + b * .25; ctx.stroke();
        }
        const drawNodes = front => {
          ctx.beginPath();
          for (let i = 0; i < N; i++) { if ((PZ[i] >= 0) !== front || isHi[i]) continue; const r = (front ? 1.7 : 1.1) * PK[i]; ctx.moveTo(PX[i] + r, PY[i]); ctx.arc(PX[i], PY[i], r, 0, TAU); }
          ctx.fillStyle = front ? 'rgba(200,245,255,.95)' : 'rgba(120,190,215,.45)'; ctx.fill();
          ctx.globalAlpha = front ? 1 : .5;
          for (const i of hi) { if ((PZ[i] >= 0) !== front) continue; const s = (front ? 26 : 16) * PK[i], g = i % 3 === 0 ? gM : i % 7 === 0 ? gA : gC; ctx.drawImage(g, PX[i] - s / 2, PY[i] - s / 2, s, s); }
          ctx.globalAlpha = 1;
        };
        drawNodes(false);
        for (const p of pulses) {
          p.t += p.sp * dt; if (p.t >= 1) { p.t = 0; const prev = p.a; p.a = p.b; const nb = adj[p.a].filter(x => x !== prev); p.b = (nb.length ? nb : adj[p.a])[(Math.random() * (nb.length || adj[p.a].length)) | 0]; }
          const a = p.a, b = p.b, x = PX[a] + (PX[b] - PX[a]) * p.t, y = PY[a] + (PY[b] - PY[a]) * p.t, z = PZ[a] + (PZ[b] - PZ[a]) * p.t, s = 22 * kf(z);
          ctx.globalAlpha = .35 + .65 * (z + 1) / 2; ctx.drawImage(gM, x - s / 2, y - s / 2, s, s);
        }
        ctx.globalAlpha = 1; drawNodes(true);

        // satellites on rings
        for (const s of sat) {
          const rg = rings[s.ring], a = t * .0006 * s.sp + s.a, M = mMul(Mc, mMul(mRz(rg[2] + t * .00005 * (s.ring + 1)), mRx(rg[1])));
          const x = Math.cos(a) * rg[0], z0 = Math.sin(a) * rg[0], Z = M[6] * x + M[8] * z0, k = kf(Z), sz = 20 * k;
          ctx.drawImage(gA, cx + (M[0] * x + M[2] * z0) * R * k - sz / 2, cy + (M[3] * x + M[5] * z0) * R * k - sz / 2, sz, sz);
        }

        // DOM chips orbiting in 3D
        const n = chipEls.length, Mh = mMul(Mc, chipBase);
        for (let i = 0; i < n; i++) {
          const el = chipEls[i], a = t * .00042 + i / n * TAU, x = Math.cos(a) * 1.34, z0 = Math.sin(a) * 1.34;
          const X = Mh[0] * x + Mh[2] * z0, Y = Mh[3] * x + Mh[5] * z0, Z = Mh[6] * x + Mh[8] * z0, k = kf(Z), sc = .72 + .38 * (Z + 1.4) / 2.8;
          el.style.transform = `translate3d(${(cx + X * R * k).toFixed(1)}px,${(cy + Y * R * k).toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
          el.style.zIndex = Z > .05 ? 20 : 5; el.style.opacity = (.35 + .65 * (Z + 1.4) / 2.8).toFixed(2);
        }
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
    let last = 0; const minDt = coarse ? 31 : 14;   // touch devices: ~30fps, desktop: up to ~60fps
    (function loop(t) {
      requestAnimationFrame(loop);
      if (document.hidden || t - last < minDt) return;
      last = t;
      for (const s of scenes) if (s.visible) s.draw(t);
    })(0);
  }
})();
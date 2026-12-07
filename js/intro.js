/* macOS-style terminal boot intro. Plays once per browser session; skippable (click, any key, or the Skip button). */
(function () {
  'use strict';
  const root = document.documentElement, el = document.getElementById('intro');
  let resolve; const done = new Promise(r => resolve = r);
  window.INTRO = { done };
  if (!el || !root.classList.contains('intro-on')) { resolve(); return; }

  const body = document.getElementById('introBody'), clock = document.getElementById('introClock'), skip = document.getElementById('introSkip');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let skipped = false, finished = false;
  const tick = () => { const d = new Date(); clock.textContent = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }) + '  ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  tick(); const ci = setInterval(tick, 20000);

  function line(html, cls) { const d = document.createElement('div'); d.className = 'tl ' + (cls || ''); d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; return d; }
  async function type(cmd) {
    const d = line('<span class="ps"><b>anandh</b>@macbook <em>~</em> %</span> <span class="cmd"></span><i class="blk"></i>');
    const c = d.querySelector('.cmd');
    for (const ch of cmd) { if (skipped) break; c.textContent += ch; await wait(26 + Math.random() * 38); }
    if (skipped) c.textContent = cmd;
    d.querySelector('.blk').remove();
  }
  const out = async (html, ms = 160) => { line(html, 'out'); if (!skipped) await wait(ms); };

  async function bar() {
    const d = line('<span class="bar">[<span class="fill"></span>]</span> <span class="pct">0%</span> <span class="msg">booting portfolio…</span>', 'out');
    const fill = d.querySelector('.fill'), pct = d.querySelector('.pct'), msg = d.querySelector('.msg');
    const steps = ['loading experience…', 'compiling projects…', 'wiring 3D scene…', 'almost there…'];
    const N = 24; for (let i = 1; i <= N; i++) { fill.textContent = '█'.repeat(i) + '░'.repeat(N - i); pct.textContent = Math.round(i / N * 100) + '%'; msg.textContent = steps[Math.min(3, (i / N * 4) | 0)]; if (!skipped) await wait(42); }
  }

  function finish() {
    if (finished) return; finished = true; clearInterval(ci);
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) { }
    el.classList.add('leaving');
    setTimeout(() => { el.remove(); root.classList.remove('intro-on'); resolve(); }, 900);
  }
  const doSkip = () => { skipped = true; };
  skip.addEventListener('click', e => { e.stopPropagation(); doSkip(); });
  addEventListener('keydown', function k(e) { if (!finished) { doSkip(); } else removeEventListener('keydown', k); });
  el.addEventListener('click', doSkip);

  (async function run() {
    await wait(350);
    line('Last login: ' + new Date().toString().slice(0, 24) + ' on ttys001', 'dim'); await wait(260);
    await type('whoami'); await out('<span class="hl">Anandh M</span> — Backend Developer | AI Agent Developer');
    await type('cat role.txt'); await out('Tata Consultancy Services (TCS) · Chennai, India');
    await type('ls ./stack'); await out('<span class="c1">java</span>  <span class="c2">spring-boot</span>  <span class="c1">microservices</span>  <span class="c2">postgresql</span>  <span class="c1">agentic-ai</span>  <span class="c2">playwright</span>', 260);
    await type('./launch-portfolio.sh'); await bar();
    await out('<span class="ok">✔</span> Ready. Welcome to my portfolio.', 650);
    finish();
  })();
  setTimeout(finish, 20000); // failsafe
})();

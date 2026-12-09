(function () {
  'use strict';
  const S = window.SITE, D = window.DATA;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const ico = (n, cls = '') => `<svg class="ico ${cls}"><use href="#i-${n}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tags = (arr, i = 0) => arr.map((t, k) => `<span class="tag ${(k + i) % 4 === 3 ? 'alt' : ''}">${esc(t)}</span>`).join('');
  const tenureFrom = date => {
    const [year, month, day] = date.split('-').map(Number);
    const start = new Date(year, month - 1, day), now = new Date();
    let totalMonths = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
    if (now.getDate() < start.getDate()) totalMonths--;
    totalMonths = Math.max(0, totalMonths);
    return { start, totalMonths, years: Math.floor(totalMonths / 12), months: totalMonths % 12 };
  };

  /* ---- links from config ---- */
  $$('[data-link]').forEach(a => { const k = a.dataset.link; a.href = k === 'email' ? 'mailto:' + S.email : (S[k] || '#'); });
  $('#emailText').textContent = S.email;
  const pj = $('#stProj'); if (pj) pj.dataset.count = D.projects.length;
  $$('[data-resume]').forEach(a => { a.href = S.resume; a.setAttribute('download', 'Anandh_M_Resume.pdf'); });
  $('#yr').textContent = new Date().getFullYear();
  const phoneCard = $('#phoneCard'), phoneText = $('#phoneText');
  const hasPhone = S.phone && /\d{6,}/.test(S.phone.replace(/\D/g, '').padEnd(6, 'x'));
  if (S.phone && S.phone.replace(/\D/g, '').length >= 6) { phoneText.textContent = S.phone; phoneCard.classList.remove('placeholder'); phoneCard.href = 'tel:' + S.phone.replace(/[^\d+]/g, ''); }
  else { phoneText.textContent = S.phonePlaceholder; phoneCard.removeAttribute('href'); phoneCard.setAttribute('aria-disabled', 'true'); }

  /* ---- marquee ---- */
  const mq = ['Java', 'Spring Boot', 'Microservices', 'REST APIs', 'PostgreSQL', 'Agentic AI', 'Playwright', 'MCP', 'TypeScript', 'Python', 'Azure'];
  $('#marquee').innerHTML = [0, 1].map(() => `<span>${mq.map(esc).join('</span><span>')}</span>`).join('');

  /* ---- experience ---- */
  const tcsTenure = tenureFrom(S.startDate);
  const tcsStart = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(tcsTenure.start);
  const tenureLabel = [
    tcsTenure.years ? `${tcsTenure.years} yr${tcsTenure.years === 1 ? '' : 's'}` : '',
    tcsTenure.months ? `${tcsTenure.months} mo${tcsTenure.months === 1 ? '' : 's'}` : ''
  ].filter(Boolean).join(' ') || '0 mos';
  $('#timeline').insertAdjacentHTML('beforeend', D.experience.map(e => `
    <div class="tl-item reveal"><article class="card exp" data-tilt-soft>
      <div class="exp-top"><div><h3>${esc(e.role)}</h3><div class="org">${esc(e.org)}</div>
        <div class="meta"><span>${ico('calendar')}${esc(e.current ? `${tcsStart} – Present · ${tenureLabel}` : e.period)}</span><span>${ico('pin')}${esc(e.place)}</span></div></div>
        ${e.current ? '<span class="now"><i class="pulse" style="background:#02131a;animation:none"></i>CURRENT</span>' : ''}</div>
      ${e.primary ? `<div class="primary">${ico('server')}<span>${esc(e.primary)}</span></div>` : ''}
      <ul>${e.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <div class="tags">${tags(e.tags)}</div></article></div>`).join(''));

  /* ---- skills ---- */
  $('#skillGrid').innerHTML = D.skills.map((s, i) => `
    <div class="card skill-card ${s.ai ? 'ai' : ''} reveal" style="--d:${(i % 2) * .08}s" data-tilt><h3><span class="ico-wrap">${ico(s.icon)}</span>${esc(s.title)}</h3><div class="tags">${tags(s.items)}</div></div>`).join('');

  /* ---- 3D orbit ring ---- */
  (function () {
    const ring = $('#ring'), stage = $('#ringStage'), n = D.orbit.length;
    const items = D.orbit.map(t => { const el = document.createElement('div'); el.className = 'ring-item'; el.textContent = t; ring.appendChild(el); return el; });
    let rot = 0, vel = reduce ? 0 : .18, drag = false, lastX = 0, visible = true;
    const radius = () => Math.max(150, Math.min(stage.clientWidth * .44, 215));
    function paint() {
      const R = radius(), step = 360 / n;
      items.forEach((el, i) => {
        const a = i * step + rot, c = Math.cos(a * Math.PI / 180);
        el.style.transform = `translate(-50%,-50%) rotateY(${a}deg) translateZ(${R}px) rotateY(${-a}deg) `;
        el.style.opacity = (.3 + .7 * (c + 1) / 2).toFixed(2);
        el.style.zIndex = Math.round((c + 1) * 50);
        el.style.filter = c < 0 ? 'blur(.6px)' : 'none';
      });
      ring.style.transform = 'rotateX(-20deg)';
    }
    new IntersectionObserver(e => visible = e[0].isIntersecting).observe(stage);
    stage.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; rot += dx * .45; vel = dx * .12; });
    ['pointerup', 'pointercancel'].forEach(ev => stage.addEventListener(ev, () => { drag = false; if (Math.abs(vel) < .08) vel = .18; }));
    (function loop() { requestAnimationFrame(loop); if (!visible) return; if (!drag) { rot += vel; vel += (.18 - vel) * .02; } paint(); })();
    if (reduce) paint();
  })();

  /* ---- projects ---- */
  const byId = id => D.projects.find(p => p.id === id);
  const linkHTML = (p, cls = 'btn btn-ghost') => (p.links || []).map(([l, k], i) => `<a class="${i ? 'btn btn-ghost' : 'btn btn-primary'}" href="${esc(S[k])}" target="_blank" rel="noopener noreferrer" data-stop>${esc(l)}${ico('ext')}</a>`).join('');

  const agentVisual = `<div class="flow" data-tilt-visual>
    <div class="flow-node"><span class="ni">${ico('file')}</span><span><b>API automation need</b><small>Specs &amp; scenarios</small></span></div><div class="flow-link"></div>
    <div class="flow-node core"><span class="ni">${ico('bot')}</span><span><b>Playwright Orchestrator Agent</b><small>Coordinates AI-assisted workflow</small></span></div><div class="flow-link"></div>
    <div class="flow-node"><span class="ni">${ico('code')}</span><span><b>Playwright + TypeScript</b><small>Generated automation code</small></span></div><div class="flow-link"></div>
    <div class="flow-node"><span class="ni">${ico('flask')}</span><span><b>Cucumber scenarios</b><small>Readable, repeatable tests</small></span></div>
    <div class="flow-note">Conceptual overview · internal details are confidential</div></div>`;
  const apiVisual = `<div class="codewin" data-tilt-visual>
    <div class="code-bar"><i></i><i></i><i></i><span>ItemController.java</span></div>
    <pre class="code"><span class="a">@RestController</span>
<span class="a">@RequestMapping</span>(<span class="s">"/api/v1/items"</span>)
<span class="k">public class</span> <span class="t">ItemController</span> {

  <span class="a">@GetMapping</span>(<span class="s">"/{id}"</span>)
  <span class="k">public</span> <span class="t">ResponseEntity</span>&lt;<span class="t">ItemDto</span>&gt; <span class="f">get</span>(<span class="a">@PathVariable</span> <span class="t">Long</span> id) {
    <span class="k">return</span> <span class="t">ResponseEntity</span>.<span class="f">ok</span>(service.<span class="f">find</span>(id));
  }
}</pre>
    <div class="layers"><span>Controller</span><i></i><span>Service</span><i></i><span>Repository</span><i></i><span class="db">PostgreSQL</span></div>
    <div class="flow-note">Illustrative example · not company code</div></div>`;
  const slides = (p, n) => `<div class="slides">${p.gallery.slice(0, n).map((g, i) => `<img data-gal="${p.id}" data-i="${i}" alt="${esc(g.cap)}" width="1440" height="900">`).join('')}</div>`;
  const inisaiVisual = `<div class="devices" data-tilt-visual>
    <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>in-isai.vercel.app</span></div>${slides(byId('inisai'), 4)}</div>
    <div class="phone"><img src="assets/img/inisai-mobile2.webp" alt="InIsai home screen on mobile" loading="lazy" width="390" height="844"></div></div>`;
  const node = (ic, t, s, core) => `<div class="flow-node ${core ? 'core' : ''}"><span class="ni">${ico(ic)}</span><span><b>${t}</b><small>${s}</small></span></div>`;
  const shotsVisual = (p, inner) => `<div class="shots-visual" data-tilt-visual>
    <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>${esc(p.title)}</span></div>${slides(p, 7)}</div>
    <div class="diagram flow">${inner}</div></div>`;
  const skillswapVisual = p => shotsVisual(p, node('layout', 'Skill Swap platform', 'Experts and learners, one place', true) + '<div class="flow-link"></div>' + node('grad', 'User module', 'Search experts, book meetings, chat, feedback') + '<div class="flow-link"></div>' + node('code', 'Creator module', 'Resources, meeting links, messages, reports') + '<div class="flow-link"></div>' + node('server', 'Admin module', 'Approvals, monitoring, announcements'));
  const bonafideVisual = p => shotsVisual(p, node('grad', 'Student', 'Registers, applies, tracks status') + '<div class="flow-link"></div>' + node('briefcase', 'Staff', 'Reviews and approves requests') + '<div class="flow-link"></div>' + node('award', 'HOD', 'Final decision', true) + '<div class="flow-link"></div>' + node('file', 'Certificate', 'Approved bonafide viewed by student'));
  const visualFor = p => ({ agent: () => agentVisual, api: () => apiVisual, inisai: () => inisaiVisual, skillswap: () => skillswapVisual(p), bonafide: () => bonafideVisual(p) })[p.featured]();

  const featCard = (p, i) => `
    <article class="card feat ${i % 2 ? 'rev' : ''} reveal" data-open="${p.id}" tabindex="0" role="button" aria-label="Open details: ${esc(p.title)}">
      <div class="feat-body"><div class="badge-row">${(p.badges || [p.when || 'Academic project', 'Web application']).map((b, k) => `<span class="tag ${k ? 'alt' : 'warm'}">${esc(b)}</span>`).join('')}</div>
        <h3>${esc(p.title)}</h3><div class="cat">${esc(p.cat)}</div><p>${esc(p.desc)}</p>
        <div class="tags">${tags(p.tech)}</div>
        <div class="acts">${p.links ? linkHTML(p) : `<span class="more">View details &amp; screenshots ${ico('arrow')}</span>`}</div></div>
      <div class="feat-visual">${visualFor(p)}</div></article>`;
  const feats = D.projects.filter(p => p.featured);
  $('#featured').innerHTML = feats.filter(p => ['api', 'agent', 'inisai'].includes(p.featured)).map(featCard).join('');
  $('#projGrid').innerHTML = feats.filter(p => ['skillswap', 'bonafide'].includes(p.featured)).map((p, i) => featCard(p, i + 1)).join('');

  /* ---- education / certs ---- */
  $('#eduGrid').innerHTML = D.education.map((e, i) => `<div class="card edu reveal" style="--d:${i * .1}s" data-tilt><span class="ico-wrap">${ico('grad')}</span><div><h3>${esc(e.degree)}</h3><div class="school">${esc(e.school)}</div><div class="yr">${esc(e.years)}</div></div></div>`).join('');
  $('#certGrid').innerHTML = D.certifications.map((c, i) => `<div class="card cert reveal" style="--d:${i * .1}s" data-tilt><span class="ico-wrap">${ico('award')}</span><div><h3>${esc(c.title)}</h3>${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</div></div>`).join('');

  /* ---- gallery images: local file, then remote fallback, then captioned placeholder ---- */
  function loadGallery(root) {
    $$('img[data-gal]', root).forEach(img => {
      if (img.dataset.ready) return; img.dataset.ready = 1;
      const g = byId(img.dataset.gal).gallery[+img.dataset.i]; const chain = [g.src, g.remote].filter(Boolean); let k = 0;
      const next = () => { if (k < chain.length) img.src = chain[k++]; else { img.classList.add('missing'); const sh = img.closest('.shot'); if (sh) sh.classList.add('missing'); } };
      img.addEventListener('error', next); img.addEventListener('load', () => { img.classList.add('ok'); const sh = img.closest('.shot'); if (sh) sh.classList.add('ok'); });
      next();
    });
  }
  loadGallery(document);

  /* ---- lightbox ---- */
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-hidden', 'true');
  lb.innerHTML = `<button class="lb-x" aria-label="Close">${ico('x')}</button><button class="lb-nav prev" aria-label="Previous">${ico('arrow')}</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-nav next" aria-label="Next">${ico('arrow')}</button>`;
  document.body.appendChild(lb);
  let lbP = null, lbI = 0;
  function showShot(i) {
    const g = lbP.gallery; lbI = (i + g.length) % g.length; const it = g[lbI], im = $('img', lb), chain = [it.src, it.remote].filter(Boolean); let k = 0;
    const next = () => { if (k < chain.length) im.src = chain[k++]; else im.removeAttribute('src'); }; im.onerror = next; next();
    im.alt = it.cap; $('figcaption', lb).textContent = `${it.cap}  ·  ${lbI + 1}/${g.length}`;
  }
  function openShot(id, i) { lbP = byId(id); showShot(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); $('.lb-x', lb).focus(); }
  function closeShot() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  lb.addEventListener('click', e => { if (e.target.closest('.lb-x') || e.target === lb) closeShot(); else if (e.target.closest('.prev')) showShot(lbI - 1); else if (e.target.closest('.next')) showShot(lbI + 1); });
  document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') { e.stopPropagation(); closeShot(); } if (e.key === 'ArrowLeft') showShot(lbI - 1); if (e.key === 'ArrowRight') showShot(lbI + 1); }, true);
  document.addEventListener('click', e => { const sh = e.target.closest('[data-shot]'); if (sh) { e.stopPropagation(); openShot(sh.dataset.shot, +sh.dataset.i); } }, true);

  /* ---- screenshot slideshows: only loaded images take part; the diagram shows until one loads ---- */
  $$('.slides').forEach(sl => {
    const host = sl.closest('[data-tilt-visual]'), imgs = $$('img', sl); let cur = -1;
    const show = k => { imgs.forEach((im, j) => im.classList.toggle('on', j === k)); cur = k; };
    const ready = () => imgs.map((im, j) => im.classList.contains('ok') ? j : -1).filter(j => j >= 0);
    imgs.forEach(im => im.addEventListener('load', () => { if (host) host.classList.add('has'); if (cur < 0) show(imgs.indexOf(im)); }));
    if (!reduce) setInterval(() => { const r = ready(); if (r.length > 1) show(r[(r.indexOf(cur) + 1) % r.length]); }, 3200);
  });

  /* ---- modal ---- */
  const modal = $('#modal'), box = $('#modalBox'); let lastFocus = null;
  function openProject(id) {
    const p = byId(id); if (!p) return; lastFocus = document.activeElement;
    box.innerHTML = `<div class="badge-row" style="margin:0">${(p.badges || [p.when || 'Academic project']).map((b, k) => `<span class="tag ${k ? 'alt' : 'warm'}">${esc(b)}</span>`).join('')}</div>
      <h3 id="mTitle">${esc(p.title)}</h3><div class="cat">${esc(p.cat)}${p.when ? ' · ' + esc(p.when) : ''}</div><p>${esc(p.desc)}</p>
      ${p.highlights ? `<h5>Highlights</h5><ul class="hl">${p.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      ${p.gallery ? `<h5>Screenshots</h5><div class="gallery">${p.gallery.map((g, i) => `<button type="button" class="shot" data-shot="${p.id}" data-i="${i}" aria-label="Enlarge: ${esc(g.cap)}"><img data-gal="${p.id}" data-i="${i}" alt="${esc(g.cap)}" loading="lazy"><span>${esc(g.cap)}</span></button>`).join('')}</div>` : ''}
      <h5>Technologies</h5><div class="tags">${tags(p.tech)}</div>
      ${p.note ? `<div class="note">${esc(p.note)}</div>` : ''}
      ${p.links ? `<div class="acts">${linkHTML(p)}</div>` : ''}`;
    loadGallery(box); modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('#modalX').focus();
  }
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-stop]')) return;
    const t = e.target.closest('[data-open]'); if (t) openProject(t.dataset.open);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeMenu(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open]')) { e.preventDefault(); openProject(e.target.dataset.open); }
    if (e.key === 'Tab' && modal.classList.contains('open')) { const f = $$('a,button', modal).filter(x => x.offsetParent); if (!f.length) return; const a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
  });
  $('#modalX').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal || e.target.classList.contains('modal-wrap')) closeModal(); });

  /* ---- mobile menu ---- */
  const burger = $('#burger'), mmenu = $('#mmenu');
  function closeMenu() { mmenu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); mmenu.setAttribute('aria-hidden', 'true'); burger.innerHTML = ico('menu'); document.body.style.overflow = modal.classList.contains('open') ? 'hidden' : ''; }
  burger.addEventListener('click', () => { const o = !mmenu.classList.contains('open'); mmenu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); mmenu.setAttribute('aria-hidden', !o); burger.innerHTML = ico(o ? 'x' : 'menu'); document.body.style.overflow = o ? 'hidden' : ''; $$('a', mmenu).forEach((a, i) => a.style.transitionDelay = o ? (i * .045) + 's' : '0s'); });
  $$('a', mmenu).forEach(a => a.addEventListener('click', closeMenu));

  /* ---- typed roles ---- */
  (function () {
    const el = $('#typed'); if (reduce) return; let r = 0, c = D.roles[0].length, del = true, wait = 0;
    setInterval(() => {
      if (wait > 0) { wait--; return; }
      const w = D.roles[r];
      if (del) { c--; if (c <= 0) { del = false; r = (r + 1) % D.roles.length; } } else { c++; if (c >= D.roles[r].length) { del = true; wait = 26; } }
      el.textContent = D.roles[r].slice(0, c) || '​';
    }, 70); wait = 30;
  })();

  /* ---- experience counter ---- */
  (function () {
    const yrs = tcsTenure.totalMonths / 12;
    $('#stExp').textContent = yrs < 1 ? Math.max(1, tcsTenure.totalMonths) + ' mo' : yrs.toFixed(1) + '+';
    $('#stExp').closest('.stat').querySelector('.l').textContent = yrs < 1 ? 'Months at TCS' : 'Years at TCS';
  })();

  /* ---- reveal + counters ---- */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; en.target.classList.add('in'); io.unobserve(en.target);
    $$('[data-count]', en.target).forEach(countUp);
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  (window.INTRO ? window.INTRO.done : Promise.resolve()).then(() => $$('.reveal').forEach(el => io.observe(el)));
  function countUp(el) {
    const to = +el.dataset.count; if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  // safety: if reveal never triggered (e.g. print), show everything after load
  addEventListener('beforeprint', () => $$('.reveal').forEach(e => e.classList.add('in')));

  /* ---- scroll: progress, nav active, timeline fill, to-top ---- */
  const prog = $('#progress'), toTop = $('#toTop'), links = $$('.nav-links a'), secs = links.map(a => $(a.getAttribute('href'))), tl = $('#timeline'), fill = $('#tlFill');
  let tick = false;
  function onScroll() {
    tick = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`; toTop.classList.toggle('show', y > 700);
    let cur = 0; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur && y > 200));
    const r = tl.getBoundingClientRect(); fill.style.setProperty('--fill', Math.max(0, Math.min(100, ((innerHeight * .6 - r.top) / r.height) * 100)) + '%');
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---- cursor glow, spotlight, tilt, magnetic ---- */
  if (fine && !reduce) {
    const glow = $('#glow'); let gx = 0, gy = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.style.opacity = 1; }, { passive: true });
    (function g() { gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; requestAnimationFrame(g); })();

    $$('[data-tilt]').forEach(el => {
      const max = el.classList.contains('pcard') ? 9 : 6;
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.classList.remove('resting');
        el.style.transform = `perspective(900px) rotateX(${((.5 - y) * max).toFixed(2)}deg) rotateY(${((x - .5) * max).toFixed(2)}deg) translateZ(6px)`; });
      el.addEventListener('pointerleave', () => { el.classList.add('resting'); el.style.transform = ''; });
    });
    $$('.card').forEach(el => el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }));
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px'); el.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px'); });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });
    // feature visuals react to the pointer in 3D
    $$('.feat').forEach(card => {
      const v = $('[data-tilt-visual]', card); if (!v) return; const base = [6, -10];
      card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; v.style.transition = 'transform .15s ease-out'; v.style.transform = `rotateX(${base[0] - y * 10}deg) rotateY(${base[1] + x * 14}deg)`; });
      card.addEventListener('pointerleave', () => { v.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1)'; v.style.transform = ''; });
    });
  }


  /* ---- contact form (Formspree) ---- */
  (function () {
    const form = $('#cform'), st = $('#fStatus'), btn = $('#fSubmit'); if (!form) return;
    const home = location.origin + location.pathname + '#home';
    $('#f-next').value = home;
    const ready = S.formspree && !/YOUR_FORM_ID/.test(S.formspree);
    if (ready) form.action = S.formspree;
    const say = (m, c) => { st.textContent = m; st.className = 'f-status ' + (c || ''); };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.elements._gotcha.value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!ready) { say('The form is not connected yet. Add your Formspree endpoint in js/config.js.', 'err'); return; }
      btn.disabled = true; say('Sending…');
      try {
        const r = await fetch(S.formspree, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error('bad');
        form.reset(); say('Thanks! Your message was sent. Taking you back to the portfolio…', 'ok');
        setTimeout(() => { location.href = home; if (location.hash === '#home') scrollTo({ top: 0, behavior: 'smooth' }); btn.disabled = false; say(''); }, 1800);
      } catch (err) { btn.disabled = false; say('Something went wrong. Please try again, or use the email address above.', 'err'); }
    });
  })();

  /* ---- hero portrait 3D tilt (pointer anywhere in hero, or device tilt) ---- */
  (function () {
    const pc = $('#photoCard'), frame = $('.photo-frame'); if (reduce) return;
    const hero = $('#home'); let on = false, heroVis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { heroVis = es[0].isIntersecting; }).observe(hero);
    function set(x, y) { pc.classList.remove('resting'); pc.style.transform = `rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`; frame.style.setProperty('--gx', (50 + x * 40) + '%'); frame.style.setProperty('--gy', (30 + y * 40) + '%'); }
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; on = true; const r = $('#stage').getBoundingClientRect(); set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2))), Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)))); });
    hero.addEventListener('pointerleave', () => { on = false; pc.classList.add('resting'); pc.style.transform = ''; });
    // idle sway so the 3D reads even on touch / when the pointer is still
    let t0 = performance.now(); (function sway(t) { requestAnimationFrame(sway); if (on || !heroVis || document.hidden) return; const k = (t - t0) / 1000; pc.classList.remove('resting'); pc.style.transform = `rotateY(${(Math.sin(k * .8) * 6).toFixed(2)}deg) rotateX(${(Math.cos(k * .6) * 3).toFixed(2)}deg)`; })(t0);
  })();

  /* pause CSS animations in sections that are scrolled out of view */
  (function () {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '150px' });
    document.querySelectorAll('section, footer').forEach(s => io.observe(s));
  })();
})();

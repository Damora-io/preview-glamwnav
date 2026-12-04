/* Glam With Nav: headlines rise word by word, the pain list strikes through, the ticket stub tears, numbers count up,
   and the phone menu. Every move finishes while it is on screen; reduced motion shows everything at once. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. split headlines into words (keeps <em> around its own words)
  let wi = 0;
  const wrapText = (node) => {
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
      const w = document.createElement('span'); w.className = 'w';
      const i = document.createElement('span'); i.textContent = part; i.style.setProperty('--wd', (wi++ * 0.035).toFixed(3) + 's');
      w.appendChild(i); frag.appendChild(w);
    });
    node.replaceWith(frag);
  };
  $$('[data-split]').forEach((h) => {
    wi = 0;
    if (!h.getAttribute('aria-label')) h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) wrapText(n);
      else if (n.nodeType === 1) [...n.childNodes].forEach((c) => c.nodeType === 3 && wrapText(c));
    });
    $$('.w', h).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  });

  // 2. the pain list stagger
  const pains = $('[data-pains]');
  if (pains) [...pains.children].forEach((li, i) => li.style.setProperty('--d', (i * 0.12).toFixed(2) + 's'));

  // 3. count-ups
  const count = (el) => {
    const to = +el.dataset.count, from = +(el.dataset.from || 0), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; el.classList.add('counted'); return; }
    const t0 = performance.now(), dur = 520;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e) + suf; if (k < 1) requestAnimationFrame(step); else el.classList.add('counted'); };
    requestAnimationFrame(step);
  };

  const once = (el, fn, thr = 0.2) => {
    if (reduce || !('IntersectionObserver' in window)) { fn(el); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(el); io.disconnect(); } }), { threshold: thr });
    io.observe(el);
  };
  $$('[data-split]').forEach((h) => {
    if (h.closest('.copy-a')) { requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('split-in'))); return; }
    if (h.closest('.copy-b')) { h.classList.add('split-in'); return; }   // the engine reveals the payoff
    once(h, (el) => el.classList.add('split-in'), 0.1);
  });
  if (pains) once(pains, (el) => el.classList.add('in'), 0.3);
  $$('[data-ticket]').forEach((t) => once(t, (el) => el.classList.add('torn'), 0.2));
  $$('[data-count]').forEach((n) => once(n, count, 0));

  // 4. phone menu
  const btn = $('.menu-btn'), menu = $('#menu');
  if (btn && menu) {
    const set = (open) => {
      menu.hidden = !open; btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
      document.documentElement.classList.toggle('menu-open', open);
      $$('main, footer').forEach((el) => { el.inert = open; });
      if (open) requestAnimationFrame(() => { document.documentElement.classList.add('menu-open'); const f = $('a', menu); if (f) f.focus(); });
    };
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches && !menu.hidden) set(false); });
    btn.addEventListener('click', () => set(menu.hidden));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  }
})();

/* the student-area watermark jumps to a new spot every few seconds (as the real one will) */
(() => {
  const wm = document.querySelector('[data-wm]');
  if (!wm || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const narrow = matchMedia('(max-width: 600px)').matches;
  const spots = narrow ? [[6, 12], [30, 70], [18, 40], [34, 20], [8, 78]] : [[8, 12], [52, 70], [30, 40], [60, 18], [12, 78]];
  let k = 0;
  setInterval(() => { k = (k + 1) % spots.length; wm.style.left = spots[k][0] + '%'; wm.style.top = spots[k][1] + '%'; }, 4000);
})();

/* bling: switch the glints on only while the film rests on its last frame (the bridal table) */
(() => {
  const b = document.querySelector('.bling');
  if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let on = false;
  addEventListener('scrollfilmtick', (e) => {
    const n = (window.ScrollFilm && window.ScrollFilm.n) || 264;
    const want = e.detail.cur >= n - 1.6;
    if (want !== on) { on = want; b.classList.toggle('on', on); }
  });
})();

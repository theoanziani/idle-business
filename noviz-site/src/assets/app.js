'use strict';
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, root = $('.nv');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = n => Math.random() * n;
const KEY = 'noviz-theme';
let stored = null;
try { stored = localStorage.getItem(KEY); } catch (e) {}

/* ---------- Encre (canvas), repris de la maquette ---------- */
const P = { x: 0, y: 0, on: 0, dark: html.classList.contains('dark'), hero: 800, bx: 40, by: 38, lx: 195, ly: 200, lr: 80 };
const LIGHT = ['43,89,255', '233,185,73', '200,85,61'], DARK = ['127,163,234', '233,185,73', '224,122,95'];
const circles = () => { const OFF = P.lr * .55; return [[-OFF, -OFF * .8, 0, 1], [OFF, -OFF * .8, 1, -1], [0, OFF * .9, 2, 1]]; };

function makeDraw(g, W, H) {
  const CX = P.lx, CY = P.ly, R = P.lr;
  const S = [], N = Math.round(40 + R * .9);
  circles().forEach(([ox, oy, ci, dir]) => { for (let i = 0; i < N; i++) S.push({ cx: CX + ox, cy: CY + oy, a: rnd(7), r: R + (rnd(1) - .5) * R * .12, w: .5 + rnd(.6), dir, ci, x: 0, y: 0, vx: 0, vy: 0 }); });
  const HERO = P.hero;
  const F = Array.from({ length: Math.round(W * H / 3200) }, () => ({ x: rnd(W), y: HERO + rnd(H - HERO), l: rnd(200) }));
  const D = [];
  let t0 = null, lastDrop = 0;
  const reset = t => {
    t0 = t;
    // Après un redimensionnement, l'encre reprend sur les cercles au lieu de rejouer la pluie.
    if (P.warm) { P.warm = false; t0 = t - 4; S.forEach(s => { s.x = s.cx + Math.cos(s.a) * s.r; s.y = s.cy + Math.sin(s.a) * s.r; s.vx = s.vy = 0; }); return; }
    S.forEach(s => { s.x = CX + (rnd(2) - 1) * W * .6; s.y = CY - 300 - rnd(500); s.vx = -1.2; s.vy = 4 + rnd(4); });
  };
  return t => {
    const pal = P.dark ? DARK : LIGHT, bg = P.dark ? '18,21,28' : '244,242,238';
    if (t0 === null || (P.idle && t - t0 > 26)) reset(t);
    const T = t - t0, k = T < 1.8 ? 0 : Math.min(.06, (T - 1.8) * .03);
    g.fillStyle = 'rgba(' + bg + ',' + (T < 4 ? .1 : .13) + ')'; g.fillRect(0, 0, W, H);
    g.lineWidth = R > 90 ? 1.6 : 1.3;
    for (const s of S) {
      s.a += s.w * .02 * s.dir;
      const rr = s.r + Math.sin(t * 2 + s.a * 3) * 4, tx = s.cx + Math.cos(s.a) * rr, ty = s.cy + Math.sin(s.a) * rr;
      if (k === 0) { s.vy += .15; s.vx *= .99; } else { s.vx += (tx - s.x) * k; s.vy += (ty - s.y) * k; s.vx *= .82; s.vy *= .82; }
      const dx = s.x - P.x, dy = s.y - P.y, d = Math.hypot(dx, dy) || 1;
      if (!P.idle && T > 4 && d < 120) { s.vx += dx / d * 5; s.vy += dy / d * 5; }
      if (P.burst && t - P.burst < .5) { const bx = s.x - P.bx, by = s.y - P.by, bd = Math.hypot(bx, by) || 1; s.vx += bx / bd * 3; s.vy += by / bd * 3; }
      const nx = s.x + s.vx, ny = s.y + s.vy;
      g.strokeStyle = 'rgba(' + pal[s.ci] + ',' + (k === 0 ? .7 : .55) + ')';
      g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(nx, ny); g.stroke();
      s.x = nx; s.y = ny;
    }
    g.lineWidth = 1.1;
    for (const f of F) {
      const a = Math.sin(f.x * .01 + t * .3) * 2.2 + Math.cos(f.y * .006 - t * .2) * 2;
      let vx = Math.cos(a) * 1.4, vy = Math.sin(a) * 1.4;
      const dx = f.x - P.x, dy = f.y - P.y, d = Math.hypot(dx, dy) || 1;
      if (d < 110) { vx += dx / d * 3; vy += dy / d * 3; }
      g.strokeStyle = 'rgba(' + pal[0] + ',.28)'; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + vx, f.y + vy); g.stroke();
      f.x += vx; f.y += vy;
      if (--f.l < 0 || f.x < 0 || f.x > W || f.y < HERO || f.y > H) { f.x = rnd(W); f.y = HERO + rnd(H - HERO); f.l = 100 + rnd(200); }
    }
    if (t - lastDrop > .55) { lastDrop = t; D.push({ x: rnd(W), y: HERO + 40 + rnd(Math.max(60, H - HERO - 60)), t, c: pal[(rnd(3)) | 0] }); }
    while (D.length && t - D[0].t > 2) D.shift();
    for (const d of D) {
      const age = t - d.t;
      g.fillStyle = 'rgba(' + d.c + ',' + Math.max(0, .5 - age * .6) + ')'; g.beginPath(); g.arc(d.x, d.y, 3 + age * 3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(' + d.c + ',' + Math.max(0, .45 - age * .25) + ')'; g.lineWidth = 1.2; g.beginPath(); g.arc(d.x, d.y, 6 + age * 26, 0, 7); g.stroke();
    }
    if (P.burst && t - P.burst < 1.2) {
      const age = t - P.burst;
      for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(' + pal[i] + ',' + Math.max(0, .8 - age * .7) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(P.bx, P.by, 10 + age * (180 + i * 70), 0, 7); g.stroke(); }
    }
  };
}

// Mouvement réduit : une seule image fixe des trois cercles, sans boucle.
function drawStatic(g, W, H) {
  const pal = P.dark ? DARK : LIGHT;
  g.clearRect(0, 0, W, H); g.lineWidth = P.lr > 90 ? 1.6 : 1.3;
  circles().forEach(([ox, oy, ci]) => {
    for (let i = 0; i < 14; i++) {
      const r = P.lr + (rnd(1) - .5) * P.lr * .12, a = rnd(7);
      g.strokeStyle = 'rgba(' + pal[ci] + ',.55)'; g.beginPath(); g.arc(P.lx + ox, P.ly + oy, r, a, a + 4 + rnd(2.3)); g.stroke();
    }
  });
}

const cv = $('#cv');
let redraw = () => {};
if (cv && root) {
  let g, W, H, draw, raf = 0;
  const size = () => {
    W = root.offsetWidth; H = root.offsetHeight;
    const rb = root.getBoundingClientRect(), la = $('.la', root);
    if (la) { const b = la.getBoundingClientRect(); P.lx = b.left - rb.left + b.width / 2; P.ly = b.top - rb.top + b.height / 2; P.lr = Math.min(b.width, b.height) * .27; P.hero = b.bottom - rb.top; }
    const r = Math.min(2, devicePixelRatio || 1);
    cv.width = W * r; cv.height = H * r; g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0);
    P.x = W / 2; P.y = P.ly;
    if (reduce) drawStatic(g, W, H); else draw = makeDraw(g, W, H);
  };
  redraw = () => { if (reduce) drawStatic(g, W, H); };
  size();
  new ResizeObserver(() => { if (Math.abs(root.offsetWidth - W) > 4 || Math.abs(root.offsetHeight - H) > 40) { P.warm = true; size(); } }).observe(root);
  if (!reduce) {
    const pos = e => { const b = root.getBoundingClientRect(); P.x = (e.clientX - b.left) * W / b.width; P.y = (e.clientY - b.top) * H / b.height; P.on = performance.now(); };
    root.addEventListener('pointermove', pos, { passive: true }); root.addEventListener('pointerdown', pos, { passive: true });
    const loop = now => {
      const t = now / 1000;
      if (now - P.on > 2500) { P.x = P.lx + Math.sin(t * .7) * W * .3; P.y = P.ly + Math.sin(t * 1.1) * 200; P.idle = true; } else P.idle = false;
      if (P.burstPending) { P.burst = t; P.burstPending = false; }
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const run = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(loop); };
    document.addEventListener('visibilitychange', run);
    run();
  }
}

/* ---------- Thème ---------- */
const tg = $('#themeBtn');
const label = () => { const l = P.dark ? 'Passer en mode clair' : 'Passer en mode sombre'; tg.setAttribute('aria-label', l); tg.title = l; };
const setDark = on => { P.dark = on; html.classList.toggle('dark', on); label(); redraw(); };
let ft;
const flip = (on, e) => {
  if (e && e.clientX != null && root) {
    html.style.setProperty('--vx', e.clientX + 'px'); html.style.setProperty('--vy', e.clientY + 'px');
    const b = root.getBoundingClientRect(); P.bx = e.clientX - b.left; P.by = e.clientY - b.top;
  }
  P.burstPending = true;
  if (document.startViewTransition && !reduce) { document.startViewTransition(() => setDark(on)); return; }
  html.classList.add('fade'); setDark(on);
  clearTimeout(ft); ft = setTimeout(() => html.classList.remove('fade'), 800);
};
if (tg) {
  label();
  tg.addEventListener('click', e => { const on = !P.dark; try { localStorage.setItem(KEY, on ? 'dark' : 'light'); } catch (_) {} stored = on; const b = tg.getBoundingClientRect(); flip(on, e.detail ? e : { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 }); });
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (stored == null) flip(e.matches, null); });

/* ---------- Menu téléphone ---------- */
const mb = $('#menuBtn'), menu = $('#menu');
if (mb && menu) {
  const open = on => { menu.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); mb.textContent = on ? 'Fermer' : 'Menu'; };
  mb.addEventListener('click', () => open(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { open(false); mb.focus(); } });
}

/* ---------- Compteurs (même courbe que la maquette : 1,6 s) ---------- */
const count = el => {
  const n = +el.dataset.count, t0 = performance.now();
  const step = now => { const x = Math.min(1, (now - t0) / 1600); el.textContent = Math.round(n * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

/* ---------- Apparition au défilement ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  if (!reduce) $$('[data-count]', e.target).forEach(count);
}), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));

/* ---------- Mot tournant du héros ---------- */
const word = $('#word');
if (word && !reduce) {
  const WORDS = ['salon', 'institut', 'atelier', 'commerce']; let w = 0, el = word;
  setInterval(() => { w = (w + 1) % WORDS.length; const n = el.cloneNode(); n.textContent = WORDS[w]; el.replaceWith(n); el = n; }, 2200);
}

/* ---------- FAQ : une seule question ouverte, la première au départ ---------- */
$$('.faq').forEach((f, i) => {
  const b = $('button', f), a = $('.ans', f), id = 'faq' + i;
  a.id = id; b.setAttribute('aria-controls', id); b.id = id + 'q'; a.setAttribute('aria-labelledby', b.id);
});
const groups = new Set($$('.faq').map(f => f.parentElement));
groups.forEach(gp => {
  const items = $$('.faq', gp);
  const set = idx => items.forEach((f, i) => { f.classList.toggle('open', i === idx); $('button', f).setAttribute('aria-expanded', i === idx); });
  set(0);
  items.forEach((f, i) => $('button', f).addEventListener('click', () => set(f.classList.contains('open') ? -1 : i)));
});

/* ---------- Frise : la ligne se remplit au défilement ---------- */
const steps = $('#steps');
if (steps) {
  const items = $$('.step', steps);
  const upd = () => {
    const b = steps.getBoundingClientRect(), vh = innerHeight;
    const l = reduce ? 1 : Math.min(1, Math.max(0, (vh * .85 - b.top) / (b.height + vh * .35)));
    steps.style.setProperty('--p', l.toFixed(3));
    items.forEach((s, i) => s.classList.toggle('on', l >= (i + .4) / items.length));
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
}

/* ---------- Assistant de devis ---------- */
const form = $('#wiz');
if (form) {
  const FORMS = { page: 'Site 1 page', vitrine: 'Site vitrine', refonte: 'Refonte', aide: 'Je ne sais pas encore' };
  const OPTS = [['anim', 'Design animé'], ['google', 'Fiche Google'], ['maint', 'Maintenance']];
  const panes = $$('.pane', form), bars = $$('.prog i', form);
  const fresh = () => ({ step: 0, type: null, form: null, pages: 0, anim: false, google: false, maint: false, delay: null });
  let s = fresh(), est = 0, tick = 0;
  const target = () => !s.form || s.form === 'refonte' || s.form === 'aide' ? 0 : (s.form === 'page' ? 500 : 900) + s.pages * 100 + (s.anim ? (s.form === 'page' ? 300 : 400) : 0);
  const need = () => [s.type, s.form, 1, s.delay, 1][s.step] == null;
  const fmt = n => n.toLocaleString('fr-FR') + ' €';
  const estMain = () => { const t = target(); return !s.form ? '—' : t ? fmt(Math.abs(est - t) < 2 ? t : Math.round(est)) : 'Sur devis'; };
  const estSub = () => !s.form ? 'Choisissez une formule' : [s.maint ? '+ 40 €/mois' : '', s.google ? 'Fiche Google sur devis' : ''].filter(Boolean).join(' · ') || 'Sans maintenance';
  const recap = () => [s.type, FORMS[s.form], s.pages ? s.pages + ' page' + (s.pages > 1 ? 's' : '') + ' en plus' : '', ...OPTS.filter(([k]) => s[k]).map(o => o[1]), s.delay].filter(Boolean).join(' · ');
  const paintEst = () => { $('#estMain').textContent = estMain(); };
  const animEst = () => {
    if (reduce) { est = target(); return paintEst(); }
    if (tick) return;
    tick = setInterval(() => { const t = target(); est += (t - est) * .25; if (Math.abs(est - t) < 2) { est = t; clearInterval(tick); tick = 0; } paintEst(); }, 50);
  };
  const render = () => {
    panes.forEach((p, i) => p.classList.toggle('on', i === s.step));
    bars.forEach((b, i) => b.classList.toggle('on', i <= s.step));
    $('#stepN').textContent = 'Étape ' + (s.step + 1) + ' sur 5';
    $$('[data-nav="-1"]', form).forEach(b => { b.style.visibility = s.step === 0 ? 'hidden' : 'visible'; });
    $$('[data-nav="1"]', form).forEach(b => b.setAttribute('aria-disabled', need()));
    $$('.pick', form).forEach(p => $$('.pk', p).forEach(b => { const on = s[p.dataset.key] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
    $$('[data-opt]', form).forEach(b => { b.classList.toggle('on', s[b.dataset.opt]); b.setAttribute('aria-checked', s[b.dataset.opt]); });
    $('#pages').textContent = s.pages;
    $('#pgInc').textContent = s.form === 'page' ? '1 page incluse' : '5 pages déjà incluses';
    $('#recap').textContent = recap();
    $('#estSub').textContent = estSub();
    paintEst(); animEst();
  };

  // Messages de validation en français.
  const MSG = { email: 'Veuillez saisir une adresse e-mail valide (ex. nom@exemple.fr).', url: 'Veuillez saisir une adresse complète, qui commence par https://' };
  const valid = els => {
    for (const el of els) {
      el.setCustomValidity('');
      if (!el.checkValidity()) { el.setCustomValidity(el.validity.valueMissing ? 'Veuillez remplir ce champ.' : MSG[el.type] || ''); el.reportValidity(); return false; }
    }
    return true;
  };
  form.addEventListener('input', e => e.target.setCustomValidity && e.target.setCustomValidity(''));

  const go = d => {
    if (d > 0 && (need() || (s.step === 3 && !valid([form.site])))) return;
    s.step = Math.max(0, Math.min(4, s.step + d)); render();
    $('h2', panes[s.step]).focus({ preventScroll: true });
  };
  form.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nav) go(+b.dataset.nav);
    else if (b.dataset.v) s[b.closest('.pick').dataset.key] = b.dataset.v;
    else if (b.dataset.opt) s[b.dataset.opt] = !s[b.dataset.opt];
    else if (b.dataset.pg) s.pages = Math.max(0, Math.min(10, s.pages + +b.dataset.pg));
    else return;
    render();
  });

  const err = $('#err'), send = $('#send'), done = $('#done'), sendTxt = send.textContent;
  const finish = () => {
    done.classList.add('on');
    setTimeout(() => { done.classList.remove('on'); form.reset(); s = fresh(); est = 0; render(); }, 4000);
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (s.step < 4) return go(1); // Entrée dans un champ des étapes précédentes
    if (!valid([form.nom, form.email])) return;
    err.hidden = true;
    if (form.botcheck.checked) return finish();
    const v = n => form[n].value.trim();
    const data = {
      access_key: form.dataset.key,
      subject: 'Demande de devis – ' + (v('commerce') || v('nom')),
      from_name: 'Site Noviz',
      nom: v('nom'), commerce: v('commerce'), email: v('email'), telephone: v('telephone'), ville: v('ville'), message: v('message'),
      'Activité': s.type || '—', 'Formule': FORMS[s.form] || '—', 'Pages en plus': s.pages,
      'Options': OPTS.filter(([k]) => s[k]).map(o => o[1]).join(', ') || 'Aucune',
      'Délai': s.delay || '—', 'Site actuel': v('site') || '—',
      'Estimation': (s.form ? (target() ? fmt(target()) : 'Sur devis') : '—') + ' · ' + estSub(),
      botcheck: false,
    };
    send.disabled = true; send.textContent = 'Envoi…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.message || r.status);
      finish();
    } catch (x) {
      console.warn('Envoi du devis :', x.message);
      err.hidden = false;
    } finally {
      send.disabled = false; send.textContent = sendTxt;
    }
  });
  render();
}
})();

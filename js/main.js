/* =========================================================
   Everton Dias — portfólio v3
   ========================================================= */
(() => {
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
// animações sempre ligadas (pedido do Everton)
const reduce = false;
const hasGSAP = !!(window.gsap && window.ScrollTrigger);
const isDesktop = innerWidth > 1000 && matchMedia('(pointer: fine)').matches;
if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
const ACC = '#00c2ff', TEXT = '#eef1f4';

/* ---------------------------------------------------------
   1. Modo de visita: recrutador x cliente
   --------------------------------------------------------- */
$$('.mode-btn').forEach((b) => b.addEventListener('click', () => {
  const mode = b.dataset.mode;
  if (document.body.dataset.mode === mode) return;
  document.body.dataset.mode = mode;
  $$('.mode-btn').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
  const show = $$(`[data-for="${mode}"]`), hide = $$('[data-for]').filter((el) => el.dataset.for !== mode);
  hide.forEach((el) => (el.hidden = true));
  show.forEach((el) => (el.hidden = false));
  if (hasGSAP) gsap.fromTo(show, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .06, ease: 'power3.out' });
}));

/* ---------------------------------------------------------
   2. Relógio de Aracaju + faixa contínua
   --------------------------------------------------------- */
const clock = $('#clock');
const tick = () => {
  clock.textContent = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Maceio' }).format(new Date());
};
tick(); setInterval(tick, 15000);
const group = $('.now-group');
const clone = group.cloneNode(true); clone.setAttribute('aria-hidden', 'true');
clone.querySelector('#clock')?.removeAttribute('id');
$('.now-track').appendChild(clone);
setInterval(() => { const c = clone.querySelector('b'); if (c) c.textContent = clock.textContent; }, 15000);
clone.querySelector('b').textContent = clock.textContent;

/* ---------------------------------------------------------
   3. Ponteiro compartilhado (mouse e dedo)
   --------------------------------------------------------- */
const ptr = { x: -9999, y: -9999, on: false, t: 0 };
const setPtr = (x, y) => { ptr.x = x; ptr.y = y; ptr.on = true; ptr.t = performance.now(); wakeHero(); };
addEventListener('pointermove', (e) => setPtr(e.clientX, e.clientY), { passive: true });
addEventListener('pointerdown', (e) => setPtr(e.clientX, e.clientY), { passive: true });
addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); }, { passive: true });
addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); }, { passive: true });
const endPtr = () => { ptr.on = false; wakeHero(); };
document.addEventListener('pointerleave', endPtr);
addEventListener('touchend', endPtr, { passive: true });
addEventListener('blur', endPtr);

// empurra uma partícula para longe do ponteiro e devolve com mola
function push(p, lx, ly, R, F) {
  if (ptr.on) {
    const dx = p.bx + p.ox - lx, dy = p.by + p.oy - ly;
    const d2 = dx * dx + dy * dy;
    if (d2 < R * R) {
      const d = Math.sqrt(d2) || 1, k = 1 - d / R;
      p.vx += (dx / d) * k * k * F; p.vy += (dy / d) * k * k * F;
      p.glow = Math.max(p.glow, k);
    }
  }
  p.vx += -p.ox * .08; p.vy += -p.oy * .08;
  p.vx *= .78; p.vy *= .78;
  p.ox += p.vx; p.oy += p.vy;
  p.glow *= .93;
  return Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) + p.glow > .05;
}

/* ---------------------------------------------------------
   4. Nome feito de pontos de luz (canvas)
   --------------------------------------------------------- */
const nameCanvas = $('#nameCanvas'), fallback = $('.name-fallback');
let particles = [], nameStart = 0, nameCtx = null, nameIntroDone = false;
function fitText(el) {
  el.style.fontSize = '';
  const par = el.parentElement, pcs = getComputedStyle(par);
  const avail = par.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight);
  const need = el.getBoundingClientRect().width;
  if (need > avail) {
    const fs = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = Math.floor(fs * (avail / need) * 0.985) + 'px';
  }
}
function buildName() {
  fitText(fallback);
  const box = fallback.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, isDesktop ? 2 : 1.5);
  const W = Math.round(box.width), H = Math.round(box.height);
  nameCanvas.width = W * dpr; nameCanvas.height = H * dpr;
  nameCanvas.style.width = W + 'px'; nameCanvas.style.height = H + 'px';
  nameCanvas.style.left = fallback.offsetLeft + 'px'; nameCanvas.style.top = fallback.offsetTop + 'px';
  const ctx = nameCanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d');
  const cs = getComputedStyle(fallback);
  o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  o.letterSpacing = cs.letterSpacing;
  o.fillStyle = '#fff';
  const m = o.measureText('EVERTON');
  o.fillText('EVERTON', 0, (H + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const data = o.getImageData(0, 0, W, H).data;
  const gap = W < 600 ? 4 : W < 1100 ? 5 : 6;
  particles = [];
  for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
    if (data[(y * W + x) * 4 + 3] > 128) {
      particles.push({
        bx: x, by: y, ox: 0, oy: 0, vx: 0, vy: 0, glow: 0,
        sx: W + Math.random() * W * .6, sy: Math.random() * H * 1.6 - H * .3,
        d: Math.random() * .6, r: gap * (.32 + Math.random() * .16),
        v: Math.random() < .07, ph: Math.random() * 6.28,
      });
    }
  }
  fallback.classList.add('drawn');
  nameCtx = { ctx, W, H, gap };
}
function drawName(t) {
  const { ctx, W, H, gap } = nameCtx;
  ctx.clearRect(0, 0, W, H);
  const T = reduce ? 1 : Math.min(1, (t - nameStart) / 2200);
  if (T >= 1) nameIntroDone = true;
  const b = nameCanvas.getBoundingClientRect();
  const lx = ptr.x - b.left, ly = ptr.y - b.top;
  const R = Math.max(60, gap * 16);
  let busy = !nameIntroDone;
  for (const p of particles) {
    let k = Math.min(1, Math.max(0, (T - p.d * .55) / .45));
    k = 1 - Math.pow(1 - k, 3);
    if (nameIntroDone && push(p, lx, ly, R, gap * 1.6)) busy = true;
    const x = p.sx + (p.bx - p.sx) * k + p.ox, y = p.sy + (p.by - p.sy) * k + p.oy;
    const tw = p.v ? .55 + .45 * Math.sin(t / 500 + p.ph) : 1;
    ctx.globalAlpha = (k < 1 ? .35 + .65 * k : 1) * Math.max(tw, p.glow);
    ctx.fillStyle = p.v || p.glow > .25 ? ACC : TEXT;
    ctx.beginPath(); ctx.arc(x, y, p.r * (1 + p.glow * .6), 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
  return busy || particles.some((p) => p.v);
}

/* ---------------------------------------------------------
   5. Retrato em meio-tom (halftone) interativo
   --------------------------------------------------------- */
const photo = $('#photo'), ht = $('#halftone');
let htDots = [], htCtx = null, htW = 0, htH = 0, htP = 0, htStep = 5, htFade = 1;
function buildHalftone() {
  const box = ht.getBoundingClientRect();
  if (!box.width) return;
  const dpr = Math.min(devicePixelRatio || 1, isDesktop ? 2 : 1.5);
  htW = box.width; htH = box.height;
  ht.width = htW * dpr; ht.height = htH * dpr;
  htCtx = ht.getContext('2d'); htCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const off = document.createElement('canvas');
  off.width = Math.round(htW); off.height = Math.round(htH);
  const o = off.getContext('2d', { willReadFrequently: true });
  o.drawImage(photo, 0, 0, off.width, off.height);
  let d;
  try { d = o.getImageData(0, 0, off.width, off.height).data; } catch (e) { document.documentElement.classList.add('no-canvas'); return; }
  const step = htStep = htW < 480 ? 4.6 : 4.4;
  htDots = [];
  const cx = htW * .5, cy = htH * .32, maxD = Math.hypot(htW, htH);
  for (let y = step / 2; y < htH; y += step) {
    for (let x = step / 2; x < htW; x += step) {
      // média 2x2 para um ponto mais fiel
      let lum = 0, a = 0;
      for (const [ax, ay] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const i = (Math.min(off.height - 1, Math.floor(y) + ay) * off.width + Math.min(off.width - 1, Math.floor(x) + ax)) * 4;
        lum += (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; a += d[i + 3] / 255;
      }
      lum /= 4; a /= 4;
      if (a < .2) continue;
      const c = Math.min(1, Math.max(0, (lum - .05) / .62)); // mais contraste
      const r = Math.pow(c, .8) * step * .64 * a;
      if (r < .35) continue;
      const fade = Math.min(1, (htH - y) / (htH * .16));
      htDots.push({ dpx: Math.hypot(x - htW * .5, y - htH * .3), bx: x, by: y, ox: 0, oy: 0, vx: 0, vy: 0, glow: 0, r, dist: Math.hypot(x - cx, y - cy) / maxD, rim: x < htW * .3 && c > .35, fade });
    }
  }
}
function drawHalftone(t = performance.now()) {
  if (!htCtx) return false;
  // onda de luz que sai do rosto a cada 4,2 s
  const P = 4200, maxR = Math.hypot(htW, htH) * .8;
  const ringR = ((t % P) / P) * maxR, band = htStep * 4.5;
  htCtx.clearRect(0, 0, htW, htH);
  const b = ht.getBoundingClientRect();
  const lx = ptr.x - b.left, ly = ptr.y - b.top;
  const R = htW < 480 ? 55 : 72;
  let busy = true;
  for (const dot of htDots) {
    const k = Math.min(1, Math.max(0, (htP - dot.dist * .9) * 4));
    if (k <= 0) continue;
    if (htP >= 1.5 && push(dot, lx, ly, R, htStep * 1.3)) busy = true;
    const wv = htP >= 1.5 ? Math.max(0, 1 - Math.abs(dot.dpx - ringR) / band) : 0;
    const moved = Math.min(1, (Math.abs(dot.ox) + Math.abs(dot.oy)) / 5);
    const fx = Math.max(wv, dot.glow, moved);
    const a = Math.max(htFade * dot.fade, fx * .95 * dot.fade);
    if (a < .02) continue;
    htCtx.globalAlpha = a;
    htCtx.fillStyle = fx > .15 ? ACC : TEXT;
    htCtx.beginPath(); htCtx.arc(dot.bx + dot.ox, dot.by + dot.oy, (dot.r + wv * htStep * .15) * k * (1 + dot.glow * .35), 0, 6.283); htCtx.fill();
  }
  htCtx.globalAlpha = 1;
  return busy;
}
function initHalftone(animate) {
  buildHalftone();
  if (!htDots.length) return;
  if (!animate || reduce || !hasGSAP) { htP = 1.5; htFade = 0; photo.style.opacity = ''; photo.classList.add('shown'); wakeHero(); return; }
  htP = 0; htFade = 1;
  // os pontos montam a foto e depois se dissolvem na foto real
  gsap.to({ v: 0 }, { v: 1.5, duration: 2.4, ease: 'power2.out', delay: .3, onUpdate() { htP = this.targets()[0].v; wakeHero(); },
    onComplete() {
      photo.classList.add('shown');
      gsap.to({ f: 1 }, { f: 0, duration: 1.4, ease: 'power2.inOut', onUpdate() { htFade = this.targets()[0].f; } });
    } });
}

/* ---------------------------------------------------------
   Laço único do hero: só desenha quando algo se mexe
   --------------------------------------------------------- */
let heroRAF = 0, heroVisible = true, htBusy = true, heroFrame = 0;
function heroLoop(t) {
  heroRAF = 0;
  if (!heroVisible) return;
  if (!nameStart) nameStart = t;
  const a = nameCtx ? drawName(t) : false;
  // no celular a foto é redesenhada a 30 quadros por segundo para poupar bateria
  heroFrame++;
  const b = (isDesktop || heroFrame % 2 === 0) ? drawHalftone(t) : true;
  if (a || b || (ptr.on && performance.now() - ptr.t < 1500)) heroRAF = requestAnimationFrame(heroLoop);
}
function wakeHero() { htBusy = true; if (!heroRAF && heroVisible) heroRAF = requestAnimationFrame(heroLoop); }
async function initName() {
  try { await document.fonts.load('800 100px Syne'); } catch (e) {}
  buildName();
  wakeHero();
}
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (heroVisible) wakeHero(); }).observe($('.hero'));

/* ---------------------------------------------------------
   6. Entrada do hero
   --------------------------------------------------------- */
function heroIntro() {
  if (!hasGSAP || reduce) return;
  gsap.from('.nav', { y: -30, opacity: 0, duration: 1, ease: 'expo.out', delay: .2 });
  gsap.from('.hero-meta > *', { y: 16, opacity: 0, duration: .9, stagger: .1, ease: 'expo.out', delay: .3 });
  gsap.from('.hero-copy > *:not([hidden])', { y: 30, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', delay: 1.1 });
  gsap.from('.scroll-cue', { opacity: 0, duration: 1, delay: 1.8 });
  // ao rolar: nome sobe e o retrato afunda
  gsap.to('.hero-name', { yPercent: -35, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.portrait', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------------------------------------------------------
   6. Túnel de projetos (desktop) / lista (celular)
   --------------------------------------------------------- */
const projs = $$('.proj');
// celular: mostra só a imagem (bem mais leve); computador: carrega o site ao vivo
if (isDesktop) $$('.frame iframe[data-src]').forEach((f) => {
  f.src = f.dataset.src;
  f.addEventListener('load', () => f.parentElement.classList.add('loaded'), { once: true });
});
function fitFrames() {
  $$('.frame').forEach((f) => f.style.setProperty('--s', f.clientWidth / 1440));
}
if (window.ResizeObserver) { const ro = new ResizeObserver(fitFrames); $$('.frame').forEach((f) => ro.observe(f)); }
fitFrames();

function initTunnel() {
  const canTunnel = hasGSAP && !reduce && innerWidth > 1000;
  if (!canTunnel) {
    if (hasGSAP) projs.forEach((p) => gsap.from(p, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 85%' } }));
    return;
  }
  document.documentElement.classList.add('tunnel-on');
  const stage = $('#stage');
  const wrap = document.createElement('div');
  wrap.className = 'stage-wrap';
  stage.parentNode.insertBefore(wrap, stage);
  wrap.appendChild(stage);
  const N = projs.length, D = 1900;
  wrap.style.height = `${N * 95 + 60}vh`;

  // fragmentos nas paredes
  const frags = $('#frags');
  const fr = [];
  for (let i = 0; i < 38; i++) {
    const el = document.createElement('i');
    const side = i % 2 ? 1 : -1;
    const kind = Math.random();
    el.className = 'frag' + (kind < .05 ? ' v' : kind < .45 ? ' o' : '');
    const w = 40 + Math.random() * 140, h = w * (.55 + Math.random() * .6);
    el.style.width = w + 'px'; el.style.height = h + 'px';
    frags.appendChild(el);
    fr.push({ el, x: side * (48 + Math.random() * 28), y: (Math.random() - .5) * 90, z: -Math.random() * (N * D + 800) + 600, rot: (Math.random() - .5) * 30 });
  }
  // barra e contador
  const prog = document.createElement('div'); prog.className = 'tunnel-progress'; prog.innerHTML = '<i></i>';
  const count = document.createElement('p'); count.className = 'tunnel-count mono';
  stage.append(prog, count);
  const progI = prog.firstChild;

  const offs = projs.map((_, i) => ({ x: [0, -7, 7, 0][i % 4], y: [0, 3, -3, 0][i % 4] }));
  // cada projeto para na frente da câmera antes de seguir
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function camAt(p) {
    const sgm = Math.min(p, .9999) * (N - 1 + .35);
    const i = Math.floor(sgm), f = sgm - i;
    if (i >= N - 1) return (N - 1) * D;
    return (i + (f < .38 ? 0 : ease((f - .38) / .62))) * D;
  }
  function render(p) {
    const cam = camAt(p);
    let active = 0, best = 1e9;
    projs.forEach((el, i) => {
      const z = -i * D + cam;
      const o = offs[i];
      let op = 1;
      if (z < -2.6 * D) op = 0;
      else if (z < -.4 * D) op = 1 - (-.4 * D - z) / (2.2 * D);
      if (z > 0) op = Math.max(0, 1 - z / 380);
      el.style.transform = `translate(-50%,-50%) translate3d(${o.x * (1 - Math.min(1, Math.abs(z) / D) * 0)}vw,${o.y}vh,${z}px)`;
      el.style.opacity = op.toFixed(3);
      el.style.visibility = op < .01 ? 'hidden' : 'visible';
      el.style.pointerEvents = Math.abs(z) < 300 ? 'auto' : 'none';
      el.style.filter = z < -300 ? `blur(${Math.min(6, (-z - 300) / 400).toFixed(1)}px)` : 'none';
      if (Math.abs(z) < best) { best = Math.abs(z); active = i; }
    });
    fr.forEach((f) => {
      const z = f.z + cam;
      const vis = z < 900 && z > -5000;
      f.el.style.display = vis ? 'block' : 'none';
      if (vis) f.el.style.transform = `translate(-50%,-50%) translate3d(${f.x}vw,${f.y}vh,${z}px) rotate(${f.rot}deg)`;
    });
    progI.style.transform = `scaleX(${p})`;
    count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
  }
  render(0);
  ScrollTrigger.create({ trigger: wrap, start: 'top top', end: 'bottom bottom', scrub: .6, onUpdate: (s) => render(s.progress) });
}

/* ---------------------------------------------------------
   7. Anel de tecnologias
   --------------------------------------------------------- */
const ICON = (n) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${n}.svg`;
const STACK = [
  ['JavaScript', 'javascript/javascript-original', 'A base de tudo: interações, animações e a lógica do front-end dos meus sites.'],
  ['HTML', 'html5/html5-original', 'Estrutura semântica e acessível: este portfólio e o site da Fácil Locadora são HTML puro.'],
  ['CSS', 'css3/css3-original', 'Layouts responsivos, animações e identidade visual, sem depender de template.'],
  ['Node.js', 'nodejs/nodejs-original', 'Back-end e APIs: regras de negócio, integrações e o servidor dos meus projetos.'],
  ['SQL', 'mysql/mysql-original', 'Modelagem e consultas: os dados da Nexora com Prisma e os cadastros dos meus sistemas.'],
  ['Python', 'python/python-original', 'Lógica de programação na faculdade e scripts para automatizar tarefas.'],
  ['React', 'react/react-original', 'Componentes e rotas no projeto da Residência de Software, base do Next.js da Nexora.'],
  ['Git', 'git/git-original', 'Versionamento de tudo, do trabalho em equipe ao deploy pelo GitHub.'],
];
function initRing() {
  const ring = $('#ring'); ring.setAttribute('role', 'group'); ring.setAttribute('aria-label', 'Tecnologias');
  const chips = STACK.map(([name, icon, text], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (i === 0 ? ' is-on' : '');
    b.setAttribute('aria-pressed', i === 0);
    b.innerHTML = `<img src="${ICON(icon)}" alt="" width="36" height="36" loading="lazy"><span>${name}</span>`;
    b.addEventListener('click', () => select(i));
    ring.appendChild(b);
    return b;
  });
  const name = $('#stackName'), txt = $('#stackText');
  function select(i) {
    chips.forEach((c, j) => { c.classList.toggle('is-on', i === j); c.setAttribute('aria-pressed', i === j); });
    name.textContent = STACK[i][0]; txt.textContent = STACK[i][2];
    if (hasGSAP) gsap.fromTo([name, txt], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'power3.out' });
  }
  const state = { rot: 0 };
  function place() {
    const R = ring.clientWidth * .42;
    chips.forEach((c, i) => {
      const a = (i / chips.length) * Math.PI * 2 + state.rot * Math.PI / 180 - Math.PI / 2;
      c.style.left = `calc(50% + ${(Math.cos(a) * R).toFixed(1)}px)`;
      c.style.top = `calc(50% + ${(Math.sin(a) * R).toFixed(1)}px)`;
    });
  }
  place(); addEventListener('resize', place);
  if (hasGSAP && !reduce) {
    gsap.to(state, { rot: 135, ease: 'none', onUpdate: place, scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.from(chips, { scale: 0, opacity: 0, duration: .8, stagger: .06, ease: 'back.out(2)', scrollTrigger: { trigger: '.ring-wrap', start: 'top 80%' } });
  }
}

/* ---------------------------------------------------------
   8. Revelações gerais, linha do tempo, rodapé
   --------------------------------------------------------- */
function initReveals() {
  if (!hasGSAP) return;
  const soft = reduce;
  $$('.tunnel-head .hint, .stack-copy > p, .stack-detail, .channels li, .form').forEach((el) => {
    gsap.from(el, { y: soft ? 16 : 40, opacity: 0, duration: soft ? .6 : 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // linha da trajetória
  const tl = $('#timeline');
  const line = document.createElement('i'); line.className = 'tl-line'; tl.prepend(line);
  gsap.to(line, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 75%', end: 'bottom 60%', scrub: .5 } });
  $$('#timeline li').forEach((li) => gsap.from(li, { y: 24, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 85%' } }));
}

/* ---------------------------------------------------------
   9. Navegação: esconde ao descer, marca a seção
   --------------------------------------------------------- */
const nav = $('#nav');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('hide', y > lastY && y > 300);
  lastY = y;
}, { passive: true });
const links = $$('.nav-links a');
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => io.observe(s));

/* ---------------------------------------------------------
   10. Formulário com validação (abre o e-mail)
   --------------------------------------------------------- */
const form = $('#form');
const rules = {
  nome: (v) => v.trim().length >= 2 || 'Escreva seu nome.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Confira o e-mail (ex.: nome@empresa.com).',
  msg: (v) => v.trim().length >= 10 || 'Conte um pouco mais (mínimo de 10 letras).',
};
function check(name) {
  const input = form.elements[name], res = rules[name](input.value);
  const err = $('#e-' + name), field = input.closest('.field');
  const ok = res === true;
  field.classList.toggle('bad', !ok);
  input.setAttribute('aria-invalid', !ok);
  if (!ok) { err.textContent = res; input.setAttribute('aria-describedby', 'e-' + name); }
  else { err.textContent = ''; input.removeAttribute('aria-describedby'); }
  return ok;
}
Object.keys(rules).forEach((n) => form.elements[n].addEventListener('blur', () => form.elements[n].value && check(n)));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((n) => !check(n));
  if (bad.length) { form.elements[bad[0]].focus(); return; }
  const f = form.elements;
  const body = `${f.msg.value.trim()}\n\n— ${f.nome.value.trim()} (${f.email.value.trim()})`;
  location.href = `mailto:evertonkauandias@gmail.com?subject=${encodeURIComponent('[Portfólio] ' + f.assunto.value)}&body=${encodeURIComponent(body)}`;
  const note = $('#formNote');
  note.textContent = 'Abrimos seu aplicativo de e-mail com a mensagem pronta. É só confirmar o envio por lá.';
  note.classList.add('ok');
});

/* ---------------------------------------------------------
   11. Extras de movimento
   --------------------------------------------------------- */
const finePointer = matchMedia('(pointer: fine)').matches;
let lenis = null;

// rolagem suave (Lenis) ligada ao ScrollTrigger
function initSmooth() {
  if (!window.Lenis || !hasGSAP || reduce || !isDesktop) return;
  lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href').length < 2) return;
  const t = document.getElementById(a.getAttribute('href').slice(1));
  if (!t) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(t, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
  else t.scrollIntoView({ behavior: 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
});

// títulos que sobem letra por letra
function splitTitle(el) {
  const out = [];
  const frag = document.createDocumentFragment();
  let lastWord = null;
  [...el.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); lastWord = null; return; }
        const w = document.createElement('span'); w.className = 'sw';
        [...tok].forEach((ch) => { const c = document.createElement('span'); c.className = 'sc'; c.textContent = ch; w.appendChild(c); out.push(c); });
        frag.appendChild(w); lastWord = w;
      });
    } else if (n.nodeName === 'BR') { frag.appendChild(n); lastWord = null; }
    else {
      n.classList.add('sc'); out.push(n);
      if (lastWord) lastWord.appendChild(n); else { const w = document.createElement('span'); w.className = 'sw'; w.appendChild(n); frag.appendChild(w); }
    }
  });
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  el.innerHTML = ''; el.appendChild(frag);
  [...el.children].forEach((c) => c.setAttribute('aria-hidden', 'true'));
  return out;
}
function initTitles() {
  if (!hasGSAP) return;
  $$('.title, .you h3').forEach((el) => {
    const chars = splitTitle(el);
    gsap.from(chars, { yPercent: 115, rotate: 8, duration: 1.1, stagger: .022, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
}

// rótulos que "decodificam"
function initScramble() {
  const glyphs = '!<>-_\\/[]{}=+*^?#01';
  $$('.kicker').forEach((el) => {
    const final = el.textContent;
    const run = () => {
      let f = 0; const total = 22;
      const id = setInterval(() => {
        f++;
        el.textContent = [...final].map((ch, i) => (ch === ' ' || i < (f / total) * final.length) ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join('');
        if (f >= total) { clearInterval(id); el.textContent = final; }
      }, 35);
    };
    if (hasGSAP) ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: run });
  });
}

// botões magnéticos
function initMagnetic() {
  if (!finePointer || !hasGSAP) return;
  $$('.btn, .pill, .link, .mode').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' }));
  });
}

// luz que segue o cursor
function initSpot() {
  if (!finePointer || !hasGSAP) return;
  const spot = document.createElement('div'); spot.className = 'spot'; spot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(spot);
  const qx = gsap.quickTo(spot, 'x', { duration: .7, ease: 'power3' }), qy = gsap.quickTo(spot, 'y', { duration: .7, ease: 'power3' });
  addEventListener('pointermove', (e) => { qx(e.clientX); qy(e.clientY); spot.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => spot.classList.remove('on'));
}

// prévias dos projetos inclinam com o mouse
function initTilt() {
  if (!finePointer || !hasGSAP) return;
  $$('.proj-media').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      gsap.to(el, { rotateY: px * 10, rotateX: -py * 8, duration: .5, ease: 'power3.out', transformPerspective: 900 });
      el.style.setProperty('--gx', (px + .5) * 100 + '%'); el.style.setProperty('--gy', (py + .5) * 100 + '%');
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: .9, ease: 'power3.out' }));
  });
}

// contador do anel + pontos da trajetória que acendem
function initCounters() {
  if (!hasGSAP) return;
  const b = $('.ring-core b'), o = { v: 0 };
  gsap.to(o, { v: 8, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: '.ring-wrap', start: 'top 80%' }, onUpdate: () => (b.textContent = String(Math.round(o.v)).padStart(2, '0')) });
  $$('#timeline li').forEach((li) => ScrollTrigger.create({ trigger: li, start: 'top 62%', onToggle: (s) => li.classList.toggle('lit', s.isActive || s.progress > 0), end: 'bottom -9999' }));
  gsap.from('.now', { yPercent: 100, opacity: 0, duration: 1, ease: 'expo.out', delay: 1.6 });
}

// nome do rodapé: acende letra por letra (rolagem + mouse/dedo)
function initFootName() {
  const el = $('#footName');
  const txt = el.textContent;
  el.innerHTML = '';
  const letters = [...txt].map((ch) => {
    const s = document.createElement('span'); s.className = 'fl' + (ch === ' ' ? ' sp' : ''); s.textContent = ch === ' ' ? '\u00a0' : ch;
    el.appendChild(s); return s;
  });
  const real = letters.filter((l) => !l.classList.contains('sp'));
  if (hasGSAP) {
    ScrollTrigger.create({
      trigger: '.foot', start: 'top 95%', end: 'bottom bottom', scrub: true,
      onUpdate: (s) => { const n = Math.round(s.progress * real.length); real.forEach((l, i) => l.classList.toggle('lit', i < n)); },
    });
  } else real.forEach((l) => l.classList.add('lit'));
  const timers = new Map();
  const heat = (x, y) => {
    const r = el.getBoundingClientRect();
    if (y < r.top - 30 || y > r.bottom + 30) return;
    real.forEach((l) => {
      const b = l.getBoundingClientRect();
      const d = Math.abs(x - (b.left + b.width / 2));
      if (d < b.width * 1.1) {
        l.classList.add('hot');
        clearTimeout(timers.get(l));
        timers.set(l, setTimeout(() => l.classList.remove('hot'), 520));
      }
    });
  };
  el.addEventListener('pointermove', (e) => heat(e.clientX, e.clientY));
  el.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) heat(t.clientX, t.clientY); }, { passive: true });
  el.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) heat(t.clientX, t.clientY); }, { passive: true });
}

/* ---------------------------------------------------------
   Início
   --------------------------------------------------------- */
function start() {
  initSmooth();
  initFootName();
  fitText($('.foot-name'));
  initName();
  if (photo.complete && photo.naturalWidth) initHalftone(true); else photo.addEventListener('load', () => initHalftone(true), { once: true });
  heroIntro();
  initTunnel();
  initRing();
  initReveals();
  initTitles();
  initScramble();
  initMagnetic();
  initSpot();
  initTilt();
  initCounters();
  if (hasGSAP) ScrollTrigger.refresh();
  if (lenis) lenis.resize();
  if (location.hash.length > 1) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) { if (lenis) lenis.scrollTo(t, { immediate: true }); else scrollTo({ top: t.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }
  }
}
let rT, lastW = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === lastW) return; // no celular a barra de endereço muda só a altura
  lastW = innerWidth;
  clearTimeout(rT);
  rT = setTimeout(() => { fitText($('.foot-name')); initName(); initHalftone(false); fitFrames(); if (hasGSAP) ScrollTrigger.refresh(); if (lenis) lenis.resize(); }, 200);
});
if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();

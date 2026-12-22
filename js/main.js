const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const compact = matchMedia('(max-width: 860px)');
const PHONE = '5544999058983';

// um único laço de rolagem para todos os efeitos
const painters = [], measurers = [];
let ticking = false, lastW = 0;
const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; painters.forEach(f => f()); }); } };
const touch = matchMedia('(pointer: coarse)').matches;
function measure(force) {
  if (force !== true && touch && innerWidth === lastW) return; // a barra do navegador muda só a altura
  lastW = innerWidth; measurers.forEach(f => f()); ask();
}
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', measure);
addEventListener('load', () => measure(true));
document.fonts.ready.then(() => measure(true));

/* ---------- abertura: mergulho pelo coração ---------- */
{
  const hero = $('.hero'), pin = $('.hero-pin'), cv = $('.hero-mask'), cx = cv.getContext('2d');
  const slot = $('.hero-slot'), copy = $('.hero-copy'), end = $('.hero-end');
  const world = criarMundo($('.hero-world'));
  const path = Object.fromEntries(['pink', 'pinkIn', 'blue', 'blueIn'].map(k => [k, new Path2D(AME[k])]));
  const ecg = new Path2D('M197.5 230' + AME.ecg.map(p => 'L' + p).join('') + 'H326'), ECG_LEN = 460;
  const grad = (y0, y1, ...st) => { const g = cx.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const PAPER = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  const box = { x: 114, y: 79, w: 281, h: 253 }, focus = { x: 366, y: 158 }, solid = { x: 21, y: 34 };
  let W, H, dpr, base, fills, drawn = calm ? 1 : 0, last = -1;

  measurers.push(() => {
    W = pin.clientWidth; H = pin.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    fills = {
      pink: grad(103, 331, [0, '#ff3377'], [.35, '#ea0079'], [1, '#98005a']), pinkIn: grad(135, 300, [0, '#8f0057'], [.75, '#f0007c'], [1, '#ff3d86']),
      blue: grad(80, 320, [0, '#00aeef'], [.28, '#4cc6ff'], [.5, '#00aeef'], [1, '#006f9e']), blueIn: grad(115, 290, [0, '#0077a8'], [.4, '#0083b4'], [.75, '#22b8fb'], [1, '#4cc6ff']),
    };
    const r = slot.getBoundingClientRect(), p = pin.getBoundingClientRect(), s = Math.min(r.width / box.w, r.height / box.h);
    base = {
      s, x: r.left - p.left + (r.width - box.w * s) / 2 + (focus.x - box.x) * s,
      y: r.top - p.top + (r.height - box.h * s) / 2 + (focus.y - box.y) * s,
      end: 1.15 * Math.max(W / 2 / solid.x, H / 2 / solid.y),
    };
    world?.resize(W, H); last = -1;
  });

  function paint(p) {
    const z = clamp(p / .44), k = z * z * (3 - 2 * z), on = clamp((p - .7) / .14);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.setLineDash([]);
    cx.clearRect(0, 0, W, H);
    if (z < 1) {
      const s = base.s * Math.pow(base.end / base.s, k), m = clamp(k * 1.5);
      cx.fillStyle = PAPER; cx.fillRect(0, 0, W, H);
      cx.translate(base.x + (W / 2 - base.x) * m, base.y + (H / 2 - base.y) * m); cx.scale(s, s); cx.translate(-focus.x, -focus.y);
      cx.save();
      if (drawn < 1) { cx.beginPath(); cx.arc(271, 328, 300 * drawn, 0, 7); cx.clip(); }   // as pétalas crescem a partir da ponta
      cx.globalCompositeOperation = 'destination-out'; cx.fill(path.pink); cx.fill(path.blue);
      cx.globalCompositeOperation = 'source-over';
      cx.globalAlpha = (world ? .87 : 1) * (1 - clamp((k - .06) / .5));
      for (const n of ['pink', 'pinkIn', 'blue', 'blueIn']) { cx.fillStyle = fills[n]; cx.fill(path[n]); }
      cx.restore();
      cx.globalAlpha = 1 - clamp(k * 5); cx.strokeStyle = '#ea2a78'; cx.lineWidth = 2.4; cx.miterLimit = 12; cx.lineJoin = 'miter';
      const d = clamp((drawn - .55) / .45); cx.setLineDash([ECG_LEN * d, ECG_LEN * 2]); if (d) cx.stroke(ecg);
    } else if (on && world) {
      // o batimento atravessa a tela inteira
      const y = world.toScreen(0, 230)[1];
      cx.save(); cx.beginPath(); cx.rect(0, 0, W * on, H); cx.clip();
      cx.beginPath(); cx.moveTo(0, y); AME.ecg.forEach(q => cx.lineTo(...world.toScreen(...q))); cx.lineTo(W, y);
      cx.strokeStyle = '#fff'; cx.lineWidth = W > 860 ? 4 : 3; cx.lineJoin = 'round'; cx.stroke(); cx.restore();
    }
    const out = clamp(p / .1), say = clamp((p - .74) / .1);
    copy.style.opacity = 1 - out; copy.style.transform = `translateY(${-50 * out}px)`; copy.inert = out > .9;
    end.style.opacity = say; end.style.transform = `translateY(${40 * (1 - say)}px)`;
    world?.set({ fly: p * 1.5, gather: clamp((p - .42) / .32) });
    document.documentElement.classList.toggle('on-dark', z > .8);
  }
  painters.push(() => {
    const p = calm ? 0 : clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - H));
    if (p !== last) { last = p; paint(p); }
  });
  if (calm) measurers.push(() => world?.still());
  else new IntersectionObserver(([e]) => world?.run(e.isIntersecting)).observe(pin);

  if (drawn < 1) {
    let t0; const draw = t => {
      t0 ??= t; const q = clamp((t - t0 - 150) / 1900); drawn = 1 - Math.pow(1 - q, 3);
      if (last >= 0 && last < .44) paint(last); if (q < 1) requestAnimationFrame(draw);
    }; requestAnimationFrame(draw);
  }
}

/* ---------- cabeçalho e menu ---------- */
{
  const top = $('.top'), btn = $('.menu-btn'), hero = $('.hero'); let last = scrollY;
  const open = on => { top.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Fechar' : 'Menu'; };
  btn.onclick = () => open(!top.classList.contains('open'));
  $$('nav a', top).forEach(a => a.addEventListener('click', () => { open(false); a.blur(); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { open(false); btn.focus(); } });
  painters.push(() => {
    const y = scrollY; top.classList.toggle('solid', y > 60);
    if (Math.abs(y - last) > 4) { top.classList.toggle('hide', y > last && y > 60); last = y; }
  });
}

/* ---------- compromisso: os dois lados se encaixam ---------- */
if (!calm) {
  const duo = $('.duo'); duo.classList.add('apart');
  painters.push(() => {
    const r = duo.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    const k = 1 - clamp((innerHeight - r.top) / (Math.min(r.height, innerHeight * .8) * .95));
    duo.style.setProperty('--k', k.toFixed(3)); duo.classList.toggle('apart', k > .06);
  });
}

/* ---------- percurso: a fita é o batimento da marca ---------- */
{
  const tour = $('.tour'), track = $('.tour-track'), svg = $('.tour-line'), line = $('path', svg), intro = $('.tour-intro'), pin = $('.tour-pin');
  let dist = 0, len = 0, knots = [];         // knots: [posição na tela, comprimento da fita] para a ponta andar junto da rolagem
  const turn = (x, y, x2, y2) => `Q${x} ${y} ${x2} ${y2}`;
  // um complexo do eletro, sempre no espaço livre entre os cartões
  const beat = (x, y, w, a) => [[0, 0], [.13, -.3], [.27, 0], [.44, -1], [.66, .62], [.8, 0], [1, 0]].map(([u, v]) => `L${x + w * u} ${y + a * v}`).join('');

  measurers.push(() => {
    if (calm) return;
    const small = compact.matches, band = small ? 13 : clamp(innerWidth * .014, 14, 22);
    const items = [...track.children].filter(n => n !== svg && n !== intro), space = parseFloat(getComputedStyle(track).rowGap);
    $$('.tour-say', track).forEach(t => { t.style.margin = ''; });
    let d; knots = [];
    const mark = pos => { line.setAttribute('d', d); knots.push([pos, line.getTotalLength()]); };
    if (small) {
      track.style.transform = ''; tour.style.height = '';
      const R = 24, left = parseFloat(getComputedStyle(track).paddingLeft); let x = -band;
      items.forEach((n, i) => {
        if (n.matches('.tour-say')) { n.style.marginLeft = `${x + band / 2 + 26 - left}px`; return; }
        // atravessa a tela no vão, bate no meio do caminho e desce por trás do cartão
        const nx = n.matches('.over') ? n.offsetLeft + n.offsetWidth - 48 : n.offsetLeft + 38, dir = Math.sign(nx - x), cy = n.offsetTop - space / 2 + (i ? 0 : 14);
        if (!i) { d = `M${x} ${cy}`; mark(cy - 60); }
        else { d += `V${cy - R}`; mark(cy - 60); d += turn(x, cy, x + dir * R, cy); }
        const a = i ? x + dir * R : x, b = nx - dir * R, w = Math.min(Math.abs(b - a) * .85, 130);
        d += beat((a + b) / 2 - dir * w / 2, cy, dir * w, 50) + `L${b} ${cy}` + turn(nx, cy, nx, cy + R); mark(cy + 60); x = nx;
      });
      d += `V${track.offsetHeight + band}`; mark(track.offsetHeight); dist = 0;
    } else {
      const H = track.offsetHeight, y0 = Math.max(band * 4, intro.offsetTop - band * 3), y = Math.max(H * .44, y0 + band * 4), a = Math.min(H * .17, 150);
      d = `M${-band} ${y0}`; mark(0);
      items.forEach((n, i) => {
        const prev = n.previousElementSibling, from = prev.offsetLeft + prev.offsetWidth, gap = n.offsetLeft - from;
        if (n.matches('.tour-say')) n.style.marginTop = `${y + band / 2 + clamp(H * .05, 22, 46)}px`;
        if (!i) { const x = from + gap / 2, r = band * 1.8; d += `H${x - r}` + turn(x, y0, x, y0 + r) + `V${y - r}` + turn(x, y, x + r, y); mark(n.offsetLeft); return; }
        const w = gap - band * 2.4, x = from + band * 1.2;
        d += `H${x}`; mark(x); d += beat(x, y, w, a); mark(x + w);
      });
      d += `H${track.offsetWidth + band}`; mark(track.offsetWidth); dist = Math.max(0, track.offsetWidth - innerWidth);
      tour.style.height = dist + pin.offsetHeight + 'px';
    }
    const g = $('#fita'); g.setAttribute('x2', small ? 0 : track.offsetWidth); g.setAttribute('y2', small ? track.offsetHeight : 0);
    svg.style.setProperty('--band', band); svg.setAttribute('viewBox', `0 0 ${track.offsetWidth} ${track.offsetHeight}`);
    line.setAttribute('d', d); len = line.getTotalLength(); line.style.strokeDasharray = len;
  });
  const lengthAt = pos => {
    if (pos <= knots[0][0]) return 0;
    for (let i = 1; i < knots.length; i++) { const [p, l] = knots[i], [q, m] = knots[i - 1]; if (pos < p) return m + (l - m) * (pos - q) / (p - q); }
    return len;
  };
  painters.push(() => {
    if (calm || !knots.length) return;
    const r = tour.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    let pos;
    if (compact.matches) pos = innerHeight * .68 - r.top;
    else {
      const x = clamp(-r.top, 0, dist);
      track.style.transform = `translate3d(${-x}px,0,0)`;
      pos = x + innerWidth * (.62 + .4 * x / (dist || 1)) * clamp(1 - r.top / innerHeight);
    }
    const l = lengthAt(pos); line.style.strokeDashoffset = len - l; line.style.visibility = l > 0 ? 'visible' : 'hidden';
  });
  // teclado: leva a rolagem até o cartão em foco
  track.addEventListener('focusin', e => {
    if (calm || compact.matches || !e.target.matches(':focus-visible')) return;
    const n = e.target.closest('.stop'); if (!n) return;
    scrollTo({ top: tour.offsetTop + clamp(n.offsetLeft + n.offsetWidth / 2 - innerWidth / 2, 0, dist), behavior: 'instant' });
  });
}

/* ---------- assuntos: cartões, barra e formulário sempre iguais ---------- */
{
  const tray = $('.tray'), form = $('.lib'), boxes = $$('[name=tema]', form), picks = $$('.pick'); let inTour = false;
  const update = () => {
    const names = boxes.filter(b => b.checked).map(b => b.value), n = names.length, on = n > 0 && inTour;
    picks.forEach(p => { const c = boxes[p.dataset.pick].checked; p.setAttribute('aria-pressed', c); $('span', p).textContent = c ? 'Na sua conversa' : 'Adicionar à conversa'; });
    tray.classList.toggle('on', on); tray.inert = !on; if (!n) return;
    $('strong', tray).textContent = n === 1 ? '1 assunto na lista' : `${n} assuntos na lista`;
    $('div span', tray).textContent = names.join(', ');
  };
  picks.forEach(p => { p.setAttribute('aria-describedby', (p.closest('.stop').querySelector('h3').id = 's' + p.dataset.pick)); p.onclick = () => { const b = boxes[p.dataset.pick]; b.checked = !b.checked; update(); }; });
  boxes.forEach(b => { b.onchange = update; });
  $('.tray-x').onclick = () => { boxes.forEach(b => { b.checked = false; }); update(); };
  new IntersectionObserver(([e]) => { inTour = e.isIntersecting; update(); }, { rootMargin: '-45% 0px -45% 0px' }).observe($('.tour'));
  form.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(form), nome = f.get('nome').trim(), temas = f.getAll('tema'), quem = { 'médico(a)': 'um consultório médico', 'clínica': 'uma clínica', hospital: 'um hospital' }[f.get('quem')];
    const msg = `Olá! ${nome ? `Meu nome é ${nome} e falo` : 'Falo'} por ${quem}.` + (temas.length ? '\nQuero conversar sobre:\n' + temas.map(x => '• ' + x).join('\n') : '\nQuero conhecer os serviços da AME.');
    open(`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };
  update();
}

/* ---------- sinais vitais: dez batimentos, um benefício em cada ---------- */
{
  const tabs = $$('.beats button'), reads = $$('.read'), svg = $('.strip-line'), [ghost, live] = $$('path', svg), wrap = $('.beats');
  const amp = tabs.map(() => .3), goal = [...amp]; let cur = -1, hover = -1, raf = 0, W, H;
  const beat = (i, a) => { // um complexo do eletro, centrado no botão
    const b = tabs[i], w = b.offsetWidth, x = b.offsetLeft + w / 2, y = H * .62, h = H * .5 * a, u = Math.min(w, 130) / 100;
    return [[-34, 0], [-26, -.2], [-19, 0], [-13, .14], [-3, -1], [8, .5], [15, 0], [25, -.26], [34, 0]].map(([px, py]) => `${(x + px * u).toFixed(1)} ${(y + py * h).toFixed(1)}`).join('L');
  };
  const draw = () => {
    ghost.setAttribute('d', `M0 ${H * .62}L` + tabs.map((_, i) => beat(i, amp[i])).join('L') + `L${W} ${H * .62}`);
    if (cur >= 0) live.setAttribute('d', 'M' + beat(cur, amp[cur]));
  };
  const step = () => {
    let busy = false; amp.forEach((a, i) => { const d = goal[i] - a; if (Math.abs(d) > .004) { amp[i] = a + d * (calm ? 1 : .16); busy = true; } else amp[i] = goal[i]; });
    draw(); raf = busy ? requestAnimationFrame(step) : 0;
  };
  const aim = () => { tabs.forEach((_, i) => { goal[i] = i === cur ? 1.15 : i === hover ? .6 : .3; }); if (!raf) raf = requestAnimationFrame(step); };
  const pick = i => {
    cur = i; tabs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    reads.forEach((r, j) => r.classList.toggle('on', i === j)); aim();
  };
  // passa sozinho a cada 2 s enquanto a faixa está na tela; a escolha da pessoa encerra o giro
  let timer = 0, chosen = calm;
  const spin = on => { clearInterval(timer); timer = on && !chosen ? setInterval(() => { if (!document.hidden) pick((cur + 1) % tabs.length); }, 2000) : 0; };
  const stop = () => { chosen = true; spin(false); };
  new IntersectionObserver(([e]) => spin(e.isIntersecting), { threshold: .4 }).observe($('.strip'));
  tabs.forEach((b, i) => {
    b.onclick = () => { stop(); pick(i); }; b.onpointerenter = () => { hover = i; aim(); }; b.onpointerleave = () => { hover = -1; aim(); };
    b.onkeydown = e => { const n = tabs.length, j = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]; if (j !== undefined) { e.preventDefault(); stop(); pick(j); tabs[j].focus(); } };
  });
  measurers.push(() => { W = wrap.clientWidth; H = svg.clientHeight || wrap.clientHeight - 44; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); draw(); });
  W = wrap.clientWidth; H = wrap.clientHeight - 44; pick(0);
}

/* ---------- valores: as quatro pétalas se juntam com a rolagem ---------- */
if (!calm) {
  const petals = $('.petals');
  painters.push(() => {
    const r = petals.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    const k = 1 - clamp((innerHeight - r.top) / (Math.min(r.height, innerHeight) * .95));
    petals.style.setProperty('--k', (k * k).toFixed(3));
  });
}

measure(true);

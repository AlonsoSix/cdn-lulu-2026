/* Ayudas generales */
const $ = (i) => document.getElementById(i),
  still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const show = (n) => ['s1', 's2', 's3'].forEach((i) => $(i).classList.toggle('on', i === n));
const COL = ['#ff5d5d', '#ffd36b', '#7fe0b0', '#ffb3d1'];

/* Luces de arriba y nieve */
const cv = $('snow'),
  cx = cv.getContext('2d');
let W,
  H,
  flakes = [],
  sparks = [];
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
  flakes = Array.from({ length: Math.min(110, Math.round((W * H) / 6500)) }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1 + Math.random() * 2.6,
    p: Math.random() * 6,
  }));
  const n = Math.max(2, Math.round(W / 170)),
    s = W / n;
  let a = '',
    b = '';
  for (let i = 0; i < n; i++) {
    a += `M${i * s} 4Q${(i + 0.5) * s} 62 ${(i + 1) * s} 4`;
    for (let k = 1; k < 6; k++) {
      const t = k / 6,
        y = 4 + 116 * t * (1 - t);
      b += `<circle cx="${(i + t) * s}" cy="${y + 7}" r="6" fill="${COL[(i * 5 + k) % 4]}" style="animation-delay:-${((k * 7 + i * 3) % 10) / 3}s"/>`;
    }
  }
  $('wire').innerHTML = `<path d="${a}" fill="none" stroke="#1d0510" stroke-width="2.5"/>` + b;
  if (still) draw();
}
function draw() {
  cx.clearRect(0, 0, W, H);
  cx.fillStyle = '#fff';
  for (const f of flakes) {
    if (!still) {
      f.y += 0.3 + f.r * 0.28;
      f.p += 0.012;
      f.x += Math.sin(f.p) * 0.35;
      if (f.y > H + 4) {
        f.y = -4;
        f.x = Math.random() * W;
      }
    }
    cx.globalAlpha = 0.35 + f.r * 0.17;
    cx.beginPath();
    cx.arc(f.x, f.y, f.r, 0, 7);
    cx.fill();
  }
  sparks = sparks.filter((s) => s.t > 0);
  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.07;
    s.t -= 0.014;
    cx.globalAlpha = Math.max(0, s.t);
    cx.fillStyle = s.c;
    cx.beginPath();
    cx.arc(s.x, s.y, s.r, 0, 7);
    cx.fill();
  }
  cx.globalAlpha = 1;
  if (!still) requestAnimationFrame(draw);
}
function burst(el, n) {
  if (still) return;
  const b = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.3,
      v = 1 + Math.random() * 4;
    sparks.push({
      x: b.x + b.width / 2,
      y: b.y + b.height / 2,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 1.5,
      t: 1,
      r: 1.5 + Math.random() * 2.5,
      c: COL[i % 4],
    });
  }
}
addEventListener('resize', size);
size();
if (!still) draw();

/* Noche de paz (1818), en cajita musical: nota, duración */
const SONG =
  '67 3 69 1 67 2 64 6 67 3 69 1 67 2 64 6 74 4 74 2 71 6 72 4 72 2 67 6 69 4 69 2 72 3 71 1 69 2 67 3 69 1 67 2 64 6 69 4 69 2 72 3 71 1 69 2 67 3 69 1 67 2 64 6 74 4 74 2 77 3 74 1 71 2 72 6 76 6 72 2 67 2 64 2 67 3 65 1 62 2 60 4'
    .split(' ')
    .map(Number);
const PAUSA = 2000; // silencio antes de repetir la canción, en milisegundos
let ac,
  out,
  on = true,
  at = 0,
  timer;
function ping(m, vol, len) {
  const t = ac.currentTime + 0.03;
  [
    [1, 1],
    [2, 0.35],
    [4, 0.1],
  ].forEach(([k, g]) => {
    const o = ac.createOscillator(),
      v = ac.createGain();
    o.frequency.value = 440 * 2 ** ((m - 69) / 12) * k;
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(vol * g, t + 0.01);
    v.gain.exponentialRampToValueAtTime(0.0001, t + len / k);
    o.connect(v).connect(out);
    o.start(t);
    o.stop(t + len);
  });
}
function play() {
  if (ac.state === 'running') {
    ping(SONG[at] + 12, 0.16, 2.2);
    if (SONG[at + 1] > 2) ping(SONG[at] - 12, 0.07, 2.6);
  }
  const d = SONG[at + 1];
  at = (at + 2) % SONG.length;
  timer = setTimeout(play, d * 290 + (at ? 0 : PAUSA));
}
function start() {
  if (ac) return;
  try {
    ac = new (window.AudioContext || webkitAudioContext)();
    out = ac.createGain();
    out.gain.value = 0.6;
    out.connect(ac.destination);
    Promise.resolve(ac.resume()).catch(() => {});
    $('music').hidden = false;
    timer = setTimeout(play, 900);
  } catch (e) {
    ac = null;
  }
}
const sync = () => {
  if (ac) (on && !document.hidden ? ac.resume() : ac.suspend()).catch(() => {});
};
$('music').onclick = () => {
  on = !on;
  $('music').textContent = 'Música: ' + (on ? 'sí' : 'no');
  $('music').setAttribute('aria-pressed', on);
  sync();
};
document.addEventListener('visibilitychange', sync);

/* Sobre */
let opened = false;
$('env').onclick = () => {
  if (opened) return;
  opened = true;
  start();
  burst($('env'), 46);
  $('env').classList.add('open');
  $('s1').classList.add('bye');
  setTimeout(
    () => {
      $('front').style.visibility = 'hidden';
    },
    still ? 0 : 600,
  );
  setTimeout(
    () => {
      show('s2');
      write();
    },
    still ? 200 : 1900,
  );
};

/* Carta: aparece palabra por palabra; un toque la muestra entera */
$('msg')
  .querySelectorAll('p')
  .forEach((p) => {
    p.innerHTML = p.textContent
      .trim()
      .split(/[ \t\r\n]+/)
      .map((w) => `<b>${w}</b>`)
      .join(' ');
  });
const words = [...$('msg').querySelectorAll('b')];
let wi = 0,
  wt;
/* Avisa si queda carta por leer más abajo */
const more = () => {
  const p = $('paper');
  const last = words[Math.max(0, wi - 1)].getBoundingClientRect().bottom;
  p.classList.toggle('mas', wi > 0 && last > p.getBoundingClientRect().bottom - 4);
};
$('paper').addEventListener('scroll', more);
addEventListener('resize', more);
function write() {
  if (still) return all();
  if (wi >= words.length) {
    $('next').classList.add('v');
    more();
    return;
  }
  const w = words[wi++];
  w.classList.add('v');
  more(); // la carta no se desliza sola: cada quien baja a su ritmo
  wt = setTimeout(write, /[.:!]$/.test(w.textContent) ? 420 : /,$/.test(w.textContent) ? 200 : 80);
}
function all() {
  clearTimeout(wt);
  wi = words.length;
  words.forEach((w) => w.classList.add('v'));
  more();
  $('next').classList.add('v');
}
$('paper').onclick = () => {
  if (wi && wi < words.length) all();
};
$('next').onclick = () => show('s3');

/* Arbolito */
const BALLS = [
  [39, 35, '#e23b48', 'Que la vida nos permita seguir coincidiendo por mucho tiempo.'],
  [62, 48.5, '#f2b63c', 'Que nunca se apague esa luz tan bonita que llevás con vos.'],
  [36, 60, '#ef86ae', 'Que esta Navidad te regale momentos que se queden para siempre.'],
  [60, 73, '#e8e3f5', 'Y que sigamos teniendo mucho de qué conversar.'],
];
$('lights').innerHTML = dibujarArbol()
  .map(
    ([x, y], i) =>
      `<circle class="l" cx="${x}" cy="${y}" r="3.6" data-c="${COL[i % 4]}" style="animation-delay:-${(i % 5) / 3}s"/>`,
  )
  .join('');
const lights = [...document.querySelectorAll('.l')],
  lit = new Set();
let endT;
BALLS.forEach(([x, y, c, t], i) => {
  const b = document.createElement('button');
  b.className = 'ball';
  b.style.cssText = `left:${x}%;top:${y}%;animation-delay:-${i * 0.7}s`;
  b.setAttribute('aria-label', 'Esfera ' + (i + 1));
  b.innerHTML = `<svg viewBox="0 0 52 60"><path d="M26 0V12" stroke="#ffe3a8" stroke-width="2"/><rect x="20" y="9" width="12" height="8" rx="2" fill="#d9a441"/><circle cx="26" cy="36" r="20" fill="${c}"/><path d="M42 24A20 20 0 1 1 10 48 24 24 0 0 0 42 24Z" fill="#35091d" opacity=".22"/><ellipse cx="19" cy="28" rx="6" ry="4" fill="#fff" opacity=".75" transform="rotate(-35 19 28)"/><circle class="r" cx="26" cy="36" r="24"/></svg>`;
  b.onclick = () => {
    lit.add(i);
    b.classList.add('v');
    $('wish').textContent = t;
    burst(b, 18);
    if (ac && on) ping(84 + i * 3, 0.12, 1.5);
    lights.forEach((l, k) => {
      if (k % 4 === i) {
        l.style.fill = l.dataset.c;
        l.classList.add('v');
      }
    });
    // La primera vez, el final sale al completar las cuatro. Después, solo con la bolita roja (i === 0),
    // así se pueden releer las demás con calma. Los tiempos están en milisegundos.
    clearTimeout(endT);
    const yaTermino = $('s3').classList.contains('done');
    if (lit.size === 4 && !yaTermino) endT = setTimeout(finish, 3000);
    else if (yaTermino && i === 0) endT = setTimeout(finish, 4000);
  };
  $('tree').append(b);
});
function finish() {
  $('s3').classList.add('done');
  burst($('star'), 90);
  $('wish').innerHTML =
    '<strong>¡Feliz Navidad, Mi Lulu!</strong><button id="again"><svg viewBox="0 0 24 18" aria-hidden="true"><rect x="1" y="1" width="22" height="16" rx="2.5"/><path d="M2 3l10 7 10-7"/></svg>Leer la carta otra vez</button>';
  $('again').onclick = () => {
    $('paper').scrollTop = 0;
    $('next').textContent = 'Volver al arbolito';
    show('s2');
  };
}

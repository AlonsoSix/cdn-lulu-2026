/* Dibuja el arbolito: ramas, guirnaldas, bolitas de adorno y regalos.
   Se usa desde script.js con dibujarArbol(), que devuelve los puntos donde van las luces. */
function dibujarArbol() {
  // Azar con semilla: el árbol sale igual en todas las visitas
  let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const n = (v) => v.toFixed(1);

  /* Forma: medio ancho del árbol a cada altura, con cinco pisos de ramas */
  const ARRIBA = 46,
    ABAJO = 338,
    PISOS = 5;
  const medioAncho = (y) => {
    const t = (y - ARRIBA) / (ABAJO - ARRIBA);
    return (2 + 136 * t) * (0.76 + 0.24 * ((t * PISOS) % 1));
  };

  /* Una ramita: un tallo con agujas a los dos lados */
  const ramita = (x, y, angulo, largo) => {
    const dx = Math.sin(angulo),
      dy = Math.cos(angulo);
    let d = `M${n(x)} ${n(y)}l${n(dx * largo)} ${n(dy * largo)}`;
    for (let k = 0.12; k < 1; k += 0.15) {
      const aguja = 9.5 * (1.1 - k * 0.6);
      for (const lado of [-0.75, 0.75]) {
        const a = angulo + lado;
        d += `M${n(x + dx * largo * k)} ${n(y + dy * largo * k)}l${n(Math.sin(a) * aguja)} ${n(Math.cos(a) * aguja)}`;
      }
    }
    return d;
  };

  /* Ramas: de abajo hacia arriba, claras a la izquierda (luz) y oscuras a la derecha */
  const VERDES = ['#5fb381', '#439768', '#2f7d55', '#226345', '#184d36'];
  let ramas = '';
  for (let y = ABAJO - 16; y > ARRIBA - 4; y -= 9) {
    const w = medioAncho(y),
      cuantas = Math.max(3, Math.round(w / 6)),
      tonos = VERDES.map(() => '');
    for (let i = 0; i <= cuantas; i++) {
      const f = (i / cuantas) * 2 - 1,
        x = 160 + f * w * 0.86,
        tono = Math.max(0, Math.min(4, Math.round(1.9 + f * 1.3 + (azar() - 0.5) * 2)));
      tonos[tono] += ramita(
        x,
        y - 6,
        f * Math.min(1.05, 0.3 + w * 0.025) + (azar() - 0.5) * 0.3,
        Math.min(17, 9 + w * 0.3) + azar() * 7,
      );
    }
    ramas += tonos.map((d, k) => (d ? `<path d="${d}" stroke="${VERDES[k]}"/>` : '')).join('');
  }
  let borde = '';
  for (let y = ARRIBA; y <= ABAJO; y += 4) borde += `L${n(160 + medioAncho(y) * 0.9)} ${y}`;
  for (let y = ABAJO; y >= ARRIBA; y -= 4) borde += `L${n(160 - medioAncho(y) * 0.9)} ${y}`;

  /* Bolitas de adorno: x, y, radio, color */
  const posAdornos = [
    [163, 92, 7, '#f2b63c'],
    [181, 140, 7, '#ef86ae'],
    [154, 178, 8, '#e23b48'],
    [104, 196, 8, '#f2b63c'],
    [232, 214, 7, '#e23b48'],
    [170, 232, 8, '#e8e3f5'],
    [78, 262, 8, '#e23b48'],
    [146, 276, 8, '#f2b63c'],
    [236, 276, 8, '#ef86ae'],
    [60, 318, 8, '#ef86ae'],
    [118, 318, 9, '#e23b48'],
    [252, 322, 8, '#f2b63c'],
  ];

  /* Guirnaldas doradas, y luces repartidas cerca de ellas */
  const luces = [];
  let cuentas = '';
  [100, 156, 212, 268, 318].forEach((y, g) => {
    const w = medioAncho(y) * 0.88,
      baja = 10 + g * 3,
      total = Math.round(w / 3.6);
    for (let i = 0; i <= total; i++) {
      const f = (i / total) * 2 - 1;
      cuentas += `<circle cx="${n(160 + f * w)}" cy="${n(y - 6 + baja * (1 - f * f) + f * 7)}" r="2.3"/>`;
    }
    const focos = g < 4 ? 4 + g * 2 : 0; // abajo no: ahí van los regalos
    for (let i = 0; i < focos; i++) {
      const f = ((i + 0.5) / focos) * 2 - 1;
      luces.push([n(160 + f * w * 0.95), n(y + 9 + baja * (1 - f * f) + f * 7 + (i % 2) * 9)]);
    }
  });

  const bolita = ([x, y, r, c]) =>
    `<g transform="translate(${x} ${y})"><rect x="-2.500" y="${-r - 4}" width="5" height="5" rx="1" fill="#e0ad4b"/>
     <circle r="${r}" fill="${c}"/><path d="M${r * 0.75} ${-r * 0.66}A${r} ${r} 0 1 1 ${-r * 0.75} ${r * 0.66} ${r * 1.25} ${r * 1.25} 0 0 0 ${r * 0.75} ${-r * 0.66}Z" fill="#35091d" opacity=".25"/>
     <ellipse cx="${-r * 0.35}" cy="${-r * 0.4}" rx="${r * 0.3}" ry="${r * 0.2}" fill="#fff" opacity=".8" transform="rotate(-35 ${-r * 0.35} ${-r * 0.4})"/></g>`;
  const adornos = posAdornos.map(bolita).join('');

  /* Regalos: x, y de la base, ancho, alto, color de la caja, color de la cinta */
  const regalo = ([x, y, w, h, caja, cinta]) => {
    const m = x + w / 2,
      s = y - h,
      a = w * 0.16;
    return `<rect x="${x}" y="${s}" width="${w}" height="${h}" rx="2" fill="${caja}"/>
      <rect x="${x + w * 0.72}" y="${s}" width="${w * 0.28}" height="${h}" rx="2" fill="#35091d" opacity=".16"/>
      <rect x="${m - a / 2}" y="${s}" width="${a}" height="${h}" fill="${cinta}"/>
      <rect x="${x - 3}" y="${s - 2}" width="${w + 6}" height="${Math.max(8, h * 0.22)}" rx="2" fill="${caja}"/>
      <rect x="${x - 3}" y="${s - 2 + Math.max(8, h * 0.22)}" width="${w + 6}" height="2.500" fill="#35091d" opacity=".25"/>
      <rect x="${m - a / 2}" y="${s - 2}" width="${a}" height="${Math.max(8, h * 0.22)}" fill="${cinta}"/>
      <g transform="translate(${m} ${s - 2})" fill="${cinta}"><path d="M0 0C-5-15-20-14-17-5-15 1-6 1 0 0ZM0 0C5-15 20-14 17-5 15 1 6 1 0 0Z"/>
      <path d="M-3-2C-7-9-14-9-13-5-12-2-7-1-3-2ZM3-2C7-9 14-9 13-5 12-2 7-1 3-2Z" fill="#35091d" opacity=".25"/><circle cy="-2" r="3.500"/></g>`;
  };
  const regalos = [
    [84, 384, 48, 42, '#f2b63c', '#c3202f'],
    [190, 384, 46, 48, '#2f7f8c', '#ffe3a8'],
    [44, 392, 44, 30, '#c3202f', '#fff3ee'],
    [128, 394, 60, 32, '#fff3ee', '#c3202f'],
    [232, 392, 44, 32, '#ef86ae', '#8f1626'],
  ]
    .map(regalo)
    .join('');

  document.getElementById('ramas').innerHTML =
    `<path d="M160 ${ARRIBA}${borde}Z" fill="#123d2b"/><g fill="none" stroke-width="2.100" stroke-linecap="round">${ramas}</g>`;
  document.getElementById('adornos').innerHTML = `<g fill="#f6c65b">${cuentas}</g>${adornos}`;
  document.getElementById('regalos').innerHTML = regalos;
  // Sin foquitos encima de las bolitas
  return luces.filter(([x, y]) => posAdornos.every(([a, b, r]) => Math.hypot(x - a, y - b) > r + 5));
}

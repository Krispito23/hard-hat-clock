// Feste im Jahr: Kürbisse, Ostereier, Maibaum, Banner
import { tag0, hash } from './util.js';
import { INK } from './canvas.js';

export function ostern(j) {
  // Ostersonntag nach Gauß/Butcher
  const a = j % 19,
    b = Math.floor(j / 100),
    c = j % 100,
    d = b >> 2,
    e = b % 4,
    f = ((b + 8) / 25) | 0,
    k = ((b - f + 1) / 3) | 0,
    h = (19 * a + b - d - k + 15) % 30,
    i = c >> 2,
    l = (32 + 2 * e + 2 * i - h - (c % 4)) % 7,
    m = ((a + 11 * h + 22 * l) / 451) | 0,
    n = h + l - 7 * m + 114;
  return new Date(j, ((n / 31) | 0) - 1, (n % 31) + 1);
}

const HASE = [
  '..ww..ww..',
  '..wp..pw..',
  '..wp..pw..',
  '..wp..pw..',
  '..wwwwww..',
  '.wwwwwwww.',
  '.wkwwwwkw.',
  '.wwwppwww.',
  '..wwwwww..',
  '.wwwwwwww.',
  'wwwbbbbwww',
  'wwwbbbbwww',
  '.wwbbbbww.',
  '.www..www.',
];

export function addSeason(app) {
  const { aus, box, path, sprite, disc, turm, isTall, craneY, baumX } = app;

  // Banner: zieht der Doppeldecker hinter sich her
  function bannerText(T) {
    const b = app.E.banner,
      s = (b.text || '').trim();
    if (!b.datum) return s;
    const z = b.datum.split('-').map(Number),
      n = Math.round((new Date(z[0], z[1] - 1, z[2]) - tag0(new Date(T))) / 86400000);
    return !s || isNaN(n) || n < 0
      ? ''
      : n === 0
        ? app.TX.heute + ': ' + s + '!'
        : n === 1
          ? app.TX.morgen + ': ' + s
          : app.TX.noch(n, s);
  }

  function fest(T) {
    if (aus('feste') && Date.now() >= app.festBis) return '';
    const d = tag0(app.festtag(T)),
      m = d.getMonth(),
      t = d.getDate(),
      o = Math.round((d - ostern(d.getFullYear())) / 86400000);
    return m === 9 && t >= 24 ? 'kuerbis' : m === 4 ? 'mai' : o >= -7 && o <= 1 ? 'ostern' : '';
  }

  function kuerbis(x, b, i) {
    const y = 224 - b * 0.78,
      f = app.calm ? 0.7 : 0.65 + 0.35 * Math.sin(Date.now() / 130 + i * 2) * Math.sin(Date.now() / 310 + i);
    for (const r of [1, 0])
      for (let k = 0; k < 5; k++) {
        const w = b * [0.55, 0.8, 0.9, 0.8, 0.55][k];
        disc(x + (k - 2) * b * 0.21, y, w * 0.78 + r, r ? INK : k % 2 ? '#ff8a1f' : '#f27512');
      }
    box(x - 1.2, y - b * 0.86 - 2.5, 2.6, 4, '#4f7a32');
    app.g.globalAlpha = 0.25 * f;
    disc(x, y, b * 1.5, '#ffb52e');
    app.g.globalAlpha = 1;
    const c = f > 0.6 ? '#ffe27a' : '#ffc23f',
      z = b / 9;
    path([
      [x - 5 * z, y - 1 * z],
      [x - 1.4 * z, y - 1 * z],
      [x - 3.2 * z, y - 4.4 * z],
    ]);
    app.g.fillStyle = c;
    app.g.fill();
    path([
      [x + 5 * z, y - 1 * z],
      [x + 1.4 * z, y - 1 * z],
      [x + 3.2 * z, y - 4.4 * z],
    ]);
    app.g.fill();
    path([
      [x - 5.4 * z, y + 1.2 * z],
      [x - 3 * z, y + 2.4 * z],
      [x - 1.6 * z, y + 1.4 * z],
      [x, y + 2.6 * z],
      [x + 1.6 * z, y + 1.4 * z],
      [x + 3 * z, y + 2.4 * z],
      [x + 5.4 * z, y + 1.2 * z],
      [x + 3 * z, y + 4.8 * z],
      [x - 3 * z, y + 4.8 * z],
    ]);
    app.g.fill();
  }

  function ei(x, y, w, a, b) {
    for (const r of [1, 0])
      for (let k = -7; k < 6; k++) {
        const q = k < 0 ? k / 7.2 : k / 6,
          v = w * Math.sqrt(Math.max(0, 1 - q * q));
        box(
          x - v - r,
          y + (k * w) / 5 - r * 0.6,
          2 * v + 2 * r,
          w / 5 + 0.2 + 1.2 * r,
          r ? INK : (k + 8) % 5 < 2 ? b : a,
        );
      }
  }

  function festSchmuck(T) {
    const f = fest(T),
      x = turm() ? 16 : 0;
    if (f === 'kuerbis')
      [
        [108, 8, 0],
        [126, 10.5, 1],
        [143, 7, 2],
      ].forEach(k => kuerbis(x + k[0], k[1], k[2]));
    if (f === 'ostern') {
      const h = app.calm ? 0 : Date.now() % 3600;
      sprite(HASE, x + 101, 224 - 14 * 1.7 - (h < 420 ? Math.sin((h / 420) * Math.PI) * 4 : 0), 1.7, false, {
        w: '#f3ece0',
        p: '#ff9fb8',
        k: INK,
        b: '#ffffff',
      });
      [
        [125, '#ff5a7a', '#ffd23f'],
        [134, '#4fb4ff', '#ffffff'],
        [143, '#7ed957', '#ff8ae0'],
        [152, '#ffb52e', '#7a5cff'],
      ].forEach((k, i) => ei(x + k[0], 219.6, 4 + (i % 2) * 0.5, k[1], k[2]));
      for (let i = 0; i < 20; i++)
        box(x + 120 + i * 1.9, 224 - 2.6 - hash(i) * 2.4, 1, 5, i % 2 ? '#4fae4a' : '#3a8f3f');
    }
    if (f === 'mai') {
      // Maibaum auf dem Kranausleger
      const X = baumX(),
        y = craneY() - 6,
        t = app.calm ? 0 : Date.now(),
        h = isTall() ? 34 : 40;
      box(X - 1.8, y - h, 3.6, h, INK);
      for (let i = 0; i < h / 3; i++) box(X - 1, y - h + i * 3, 2, 3, i % 2 ? '#3a8fe0' : '#ffffff');
      [0, 1, 2].forEach(i => box(X - 4.5 + i * 1.6, y - h - 3 - i * 2.6, 9 - i * 3.2, 3, '#3f9a45'));
      const k = y - h + 9;
      ['#ff5a4a', '#ffd23f', '#59c8ff', '#ff8af0'].forEach((c, i) => {
        const s = (i - 1.5) * 5.4;
        app.g.strokeStyle = c;
        app.g.lineWidth = 1.3 * app.S;
        app.g.beginPath();
        app.g.moveTo(app.ox + (X + s) * app.S, app.oy + k * app.S);
        app.g.quadraticCurveTo(
          app.ox + (X + s * 1.2 + Math.sin(t / 600 + i) * 2) * app.S,
          app.oy + (k + 7) * app.S,
          app.ox + (X + s * 1.3 + Math.sin(t / 600 + i + 1) * 3.4) * app.S,
          app.oy + (k + 15) * app.S,
        );
        app.g.stroke();
      });
      for (let i = 0; i < 11; i++)
        box(
          X - 10 + i * 1.9,
          k - 1.6 + Math.sin((i / 10) * Math.PI) * 1.8,
          2,
          3,
          i % 3 === 1 ? '#ff6f91' : i % 2 ? '#3f9a45' : '#5dbb55',
        );
    }
  }

  Object.assign(app, { bannerText, fest, festSchmuck });
}

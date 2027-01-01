// Alles, was über den Himmel zieht: Flugzeug, Hubschrauber, Doppeldecker, Ballon, Ufo, Fahrrad, Raumschiffe (eigene Entwürfe)
import { mix, hash, abs, ramp } from './util.js';
import { EVENTS, GROSS } from './surprises.js';
import { FONT, INK } from './canvas.js';
import { CAT, WALK, SIT, LEGS } from './animals.js';

const PLANE = [
  'ww..............',
  'www.............',
  'wwwwwwwwwwwwww..',
  'wrrwbwbwbwbwbwkw',
  '.wwwwwwwwwwwwww.',
  '.....gggg.......',
  '....ggg.........',
];

const BIRD = [
  ['k...k', '.k.k.', '..k..'],
  ['.....', 'kk.kk', '..k..'],
];

export const FIRE = ['#ff5a5a', '#ffd84a', '#5affa0', '#66c8ff', '#ff8af0', '#ffffff'];

const HELI = [
  '........k.......',
  'r.....yyyyyy....',
  'rr...yyyyyyybbb.',
  'yyyyyyyyyyyybbbb',
  'rr...ryrryrryyyy',
  '......yyyyyyyyy.',
  '.......k....k...',
  '.....kkkkkkkkkkk',
];

const DOPPEL = [
  '....rrrrrrrr....',
  '.....k..h.k.....',
  'r....k.hh.k.....',
  'rr..rrrrrrrrrr..',
  'rrrrwwwwwwwwwrg.',
  '..rrrrrrrrrrrr..',
  '....rrrrrrrr....',
  '.......k..k.....',
  '.......kkkk.....',
];

const UFO = [
  '......cccc......',
  '.....caaaac.....',
  '....cckaakcc....',
  '..mmmmmmmmmmmm..',
  'mm1mm2mm1mm2mm1m',
  '..dddddddddddd..',
  '.....dddddd.....',
];

const DART = ['gg.......', '.gwww....', 'rwwwwbww.', '.gwww....', 'gg.......'];
const HAWK = ['dd..dd...', '.dddd....', 'rrdddkddd', '.dddd....', 'dd..dd...'];
// Hund für die verwandelte Katze, schaut wie sie nach rechts
const HUND = ['..oooo.', '..dokoo', '..doook', '..doow.', '..ooww.', '.ooow..', '.oooow.', 'ooooow.', 'ooo.oo.'];

const HUNDLAUF = [
  '..........oooo.',
  'o.........dokoo',
  'oo........doook',
  '.oooooooooodoo.',
  '..oooooooooooo.',
  '..oooooooowwo..',
  '..owwwwwwwwo...',
];

const ANDERS = ['alien', 'helm', 'neon', 'hund'];

const BIKE = [
  '......kkk.........',
  '.....kkkkk........',
  '.....kkkkk...kk...',
  '......kkk...kkkk..',
  '.....kkkk...kkkk..',
  '.....kkkkkk.kkkk..',
  '.....kkk.kkkkkkk..',
  '.....kkkkk..kkkk..',
  '......kkkkk.kk....',
  '..kkk...kkkkk.kkk.',
  '.k...k.kkk.k.k...k',
  '.k.k.kkkk..k.k.k.k',
  '.k...k.......k...k',
  '..kkk.........kkk.',
];

export function addFlyers(app) {
  const { box, sprite, path, label, isTall, turm, craneY, baumX, zyklus, active, laenge, line, disc } = app;

  function schnuppe(n, f, top, tall) {
    if (f < 0 || f > 1) return;
    const x = mix(-app.extra * 0.6 + 60, 290 + app.extra, hash(n)) - f * 110,
      y = (tall ? top * 0.75 : 2) + hash(n + 9) * 20 + f * 48;
    for (let i = 0; i < 22; i++) {
      app.g.globalAlpha = (1 - i / 22) * Math.min(1, (1 - f) * 3);
      box(x + i * 2.2, y - i * 0.96, i < 2 ? 2.4 : 1.4, i < 2 ? 2.4 : 1.4, i < 4 ? '#fff' : '#cfe4ff');
    }
    app.g.globalAlpha = 1;
  }

  function schnuppen() {
    // vor dem Himmel, aber hinter Kran, Hochhaus, Ziffern und Schildern
    const top = -app.y0 / app.S,
      tall = isTall();
    let p = active('schnuppe');
    if (p >= 0) schnuppe(app.force ? 3 : zyklus('schnuppe'), p / 1300, top, tall);
    p = active('regen');
    if (p >= 0)
      for (let i = 0; i < 14; i++)
        schnuppe(
          i * 37 + (app.force ? 5 : zyklus('regen')),
          (p - i * 580 - hash(i) * 400) / (900 + hash(i + 3) * 500),
          top,
          tall,
        );
  }

  // Flugzeug, Doppeldecker und Hubschrauber kommen mal von links, mal von rechts
  const rueck = kind =>
    (app.force && app.force.kind === kind
      ? Math.floor(app.force.at / 1000)
      : Math.floor(hash(zyklus(kind) * 7 + EVENTS[kind][2]) * 2)) %
      2 ===
    1;

  function flugzeug() {
    // weit weg: hinter Hochhaus, Kran, Ziffern und Schildern
    const top = -app.y0 / app.S,
      L = -app.extra - 30,
      R = 350 + app.extra,
      tall = isTall(),
      dark = app.pal.el < -4,
      p = active('flugzeug');
    if (p >= 0) {
      const links = rueck('flugzeug'),
        x = links ? mix(R, L, p / 20000) : mix(L, R, p / 20000),
        y = tall ? top * 0.8 : 3 - (p / 20000) * 2;
      for (let i = 0; i < 14; i++)
        box(
          links ? x + 19 + i * 4 : x - 5 - i * 4,
          y + 3.5,
          4.05,
          1.4,
          'rgba(255,255,255,' + (dark ? 0.18 : 0.5) * (1 - i / 14) + ')',
        );
      sprite(
        PLANE,
        x,
        y,
        1.15,
        links,
        dark
          ? { w: '#8c9dbd', r: '#a34a52', b: '#ffe3a0', k: '#ffe3a0', g: '#5f7090' }
          : { w: '#ffffff', r: '#e2483d', b: '#2f6ea8', k: '#2f6ea8', g: '#c3d0da' },
      );
      if (p % 1000 < 180) box(x + (links ? 9.4 : 7), y + 7, 2, 2, '#ff4a4a');
      if (p % 1000 > 500 && p % 1000 < 620) box(links ? x + 16.4 : x, y - 1.5, 2, 2, '#fff');
    }
  }

  function hubschrauber() {
    // ganz vorn, auch der Lichtkegel. Er fliegt ein, bleibt kurz stehen, leuchtet nachts die Baustelle ab und fliegt weiter
    const p = active('hubschrauber');
    if (p < 0) return;
    const top = -app.y0 / app.S,
      tall = isTall(),
      L = -app.extra - 30,
      R = 350 + app.extra;
    const links = rueck('hubschrauber'),
      a = links ? R : L,
      b = links ? L : R,
      halt = turm() ? 200 : 150,
      z = 1.8,
      steht = ramp(p, 7000, 8200) - ramp(p, 14500, 15700);
    const x =
        p < 8000
          ? mix(a, halt, 1 - Math.pow(1 - p / 8000, 1.6))
          : p < 15000
            ? halt + Math.sin((p - 8000) / 900) * 3
            : mix(halt + Math.sin(7000 / 900) * 3, b, Math.pow((p - 15000) / 8000, 1.6)),
      y = (tall ? top * 0.72 : 14) + Math.sin(p / 600) * 1.6;
    if (steht > 0 && app.pal.el < -3) {
      const m = x + 8 * z,
        u = m + Math.sin(p / 1100) * 34;
      app.g.globalAlpha = steht;
      path([
        [m - 1, y + 8 * z],
        [m + 1, y + 8 * z],
        [u + 17, 224],
        [u - 17, 224],
      ]);
      app.g.fillStyle = 'rgba(255,246,200,.15)';
      app.g.fill();
      app.g.globalAlpha = 1;
    }
    sprite(HELI, x, y, z, links, { y: '#ffcf2e', r: '#e2483d', b: '#9fdcff', k: '#1b2233' });
    const m = x + (links ? 7.5 : 8.5) * z,
      w = app.calm ? 17 : 6 + abs(Math.sin(p / 38)) * 13;
    box(m - w, y - 1, 2 * w, 1.1, '#c9d3df');
    const h = x + (links ? 15.5 : 0.5) * z,
      v = Math.floor(p / 60) % 2;
    box(h - (v ? 2.4 : 0.5), y + (v ? 5 : 3.1), v ? 4.8 : 1, v ? 1 : 4.8, '#c9d3df');
    if (p % 900 < 150) box(m - 1, y + 7 * z, 2, 2, '#ff4a4a');
  }

  function doppeldecker(top, tall, L, R) {
    // zieht ein Banner hinter sich her
    const p = active('doppeldecker');
    if (p < 0) return;
    const links = rueck('doppeldecker'),
      z = 1.9,
      f = p / 30000,
      y = (tall ? Math.max(top + 4, craneY() - 27) : 10) + Math.sin(p / 900) * (tall ? 1.5 : 3),
      d = links ? 1 : -1;
    const s =
        (app.force || zyklus('doppeldecker') % 3 ? app.bannerText(app.T0) : '') ||
        app
          .fensterListe(app.T0)
          .concat([[]])[0]
          .filter(q => q.t)
          .map(q => q.t)[0] ||
        app.TX.gruss(9),
      u = 11 * app.S;
    app.g.font = '800 ' + u + 'px ' + FONT;
    const w = Math.max(34, app.g.measureText(s).width / app.S + 10),
      x = links ? mix(R, L - w - 30, f) : mix(L - 20, R + w + 30, f),
      heck = links ? x + 16 * z : x,
      an = heck + d * 9,
      von = links ? an : an - w,
      welle = q => Math.sin(p / 170 - (q * d + 0) / 11) * 0.9;
    app.g.strokeStyle = '#dfe6ee';
    line(heck, y + 7, an, y + 8 + welle(0), 0.6);
    for (let i = 0; i < w; i += 2)
      (box(von + i, y + 0.8 + welle(links ? i : i - w), 2.05, 16, '#fff7e2'),
        box(von + i, y + 0.8 + welle(links ? i : i - w), 2.05, 0.9, '#e2483d'),
        box(von + i, y + 15.9 + welle(links ? i : i - w), 2.05, 0.9, '#e2483d'));
    label(
      s,
      app.ox + (von + w / 2) * app.S,
      app.oy + (y + 12.4 + welle(links ? w / 2 : -w / 2)) * app.S,
      u,
      '#1b2233',
      'center',
      800,
    );
    sprite(DOPPEL, x, y, z, links, { r: '#e2483d', w: '#fff3df', k: '#3b2a20', h: '#ffc27b', g: '#c9d3df' });
    const n = links ? x + 0.6 * z : x + 15.4 * z,
      h = app.calm ? 4 : 1 + abs(Math.sin(p / 32)) * 5;
    box(n - 0.5, y + 7.6 - h, 1, 2 * h, '#dfe6ee');
  }

  function skyLife(T) {
    app.T0 = T;
    const top = -app.y0 / app.S,
      L = -app.extra - 30,
      R = 320 + app.extra + 30,
      tall = isTall();
    visitors(top, tall);
    let p;
    doppeldecker(top, tall, L, R);
    p = active('voegel');
    if (p >= 0)
      for (let i = 0; i < 7; i++) {
        const row = Math.ceil(i / 2),
          x = mix(R + 50, L - 50, p / 15000) + row * 13,
          y = (tall ? top * 0.42 : 24) + (i % 2 ? 1 : -1) * row * 5 + Math.sin(p / 700 + i) * 2;
        sprite(BIRD[(Math.floor(p / 190) + i) % 2], x, y, 1.7, false, { k: app.pal.shade });
      }
    app.fireworks(T, top, tall);
  }

  function verwandelt(art, lauf, x, y, z, p) {
    // lauf: Beinstellung oder null, wenn sie sitzt. Sie schaut nach links
    const hund = art === 'hund',
      rows = lauf ? (hund ? HUNDLAUF.concat(lauf.map(r => r + '.')) : WALK.concat(lauf)) : hund ? HUND : SIT,
      kx = x + 1.5 * z,
      ky = y + (lauf ? 2.5 : 1.5) * z;
    const n = app.calm ? 200 : (p / 4) % 360,
      neon = v => 'hsl(' + Math.round((n + v) % 360) + ',100%,62%)';
    const col =
      art === 'alien'
        ? { o: '#62d95c', d: '#2f9a3c', w: '#d8ffcf', k: '#10131c', p: '#2f9a3c' }
        : hund
          ? { o: '#bb8450', d: '#6e4526', w: '#f2dfc2', k: '#10131c' }
          : art === 'neon'
            ? { o: neon(0), d: neon(70), w: neon(180), k: '#ffffff', p: neon(120) }
            : CAT;
    if (art === 'neon') {
      const m = x + (lauf ? 7 : 3) * z;
      disc(m, y + 5 * z, (lauf ? 12 : 9) * z, 'hsla(' + Math.round(n) + ',100%,60%,.16)');
      disc(m, y + 5 * z, (lauf ? 8 : 6) * z, 'hsla(' + Math.round(n) + ',100%,60%,.22)');
    }
    sprite(rows, x, y, z, true, col);
    if (art === 'alien')
      [-1, 1].forEach(s => {
        const w = Math.sin(p / 180 + s) * 0.8;
        app.g.strokeStyle = '#2f9a3c';
        line(kx + s * 1.2, ky - 1.2 * z, kx + s * 3.4 + w, ky - 4.6 * z, 1);
        disc(kx + s * 3.4 + w, ky - 4.8 * z, 1.1, '#d8ff5a');
      });
    if (art === 'helm') {
      disc(kx, ky, 3.5 * z, 'rgba(255,255,255,.75)');
      disc(kx, ky, 3 * z, 'rgba(60,110,170,.95)');
      sprite(
        lauf ? WALK.slice(0, 5).map(r => r.slice(11)) : SIT.slice(0, 4).map(r => r.slice(3)),
        kx - 1.5 * z,
        ky - (lauf ? 2.5 : 1.5) * z,
        z,
        true,
        CAT,
      );
      disc(kx, ky, 3 * z, 'rgba(170,220,255,.28)');
      box(kx - 1.9 * z, ky - 1.9 * z, 1.1 * z, 0.8 * z, '#fff');
      box(kx - 2.6 * z, ky + 2.7 * z, 5.2 * z, 1 * z, '#e4e9ef');
    }
  }

  function ufo() {
    // fliegt herein, hebt die Katze an und setzt sie verwandelt wieder ab
    const p = active('ufo');
    if (p < 0) return;
    const X = 212,
      away = 320 + app.extra + 40,
      z = 1.35,
      blink = Math.floor(p / 220) % 2;
    const lift = ramp(p, 8000, 10500) - ramp(p, 13500, 16000),
      y = 224 - 9 * z - lift * 22;
    const art =
      ANDERS[
        Math.floor(
          app.force && app.force.kind === 'ufo' ? app.force.at / 1000 : (Date.now() - p) / laenge('ufo') / GROSS.length,
        ) % 4
      ]; // jedes Mal eine andere
    if (p < 5000)
      sprite(WALK.concat(LEGS[Math.floor(p / 170) % 2]), mix(away, X - 6, p / 5000), 224 - 9 * z, z, true, CAT);
    else if (p > 19500)
      verwandelt(art, LEGS[Math.floor(p / 90) % 2], mix(X - 6, -app.extra - 40, (p - 19500) / 4400), 224 - 9 * z, z, p);
    const ux =
        p < 7000
          ? mix(away, X - 14, ramp(p, 3500, 7000))
          : mix(X - 14, away + 20, Math.pow(Math.max(0, (p - 17000) / 2200), 2)),
      uy = 172 + Math.sin(p / 500) * 1.5 - Math.max(0, p - 17000) / 40;
    const beamOn = Math.min(ramp(p, 7000, 7500), 1 - ramp(p, 16200, 16800));
    if (beamOn > 0) {
      app.g.globalAlpha = beamOn;
      path([
        [ux + 9, uy + 10],
        [ux + 19, uy + 10],
        [ux + 29, 224],
        [ux - 1, 224],
      ]);
      app.g.fillStyle = 'rgba(150,255,170,.34)';
      app.g.fill();
      for (let k = 0; k < 3; k++) {
        const q = (p / 900 + k / 3) % 1,
          w = mix(14, 5, q);
        box(ux + 14 - w, mix(222, uy + 12, q), 2 * w, 1, 'rgba(220,255,225,.6)');
      }
      app.g.globalAlpha = 1;
    }
    if (p >= 5000 && p <= 19500) {
      const x = X - 4 + (lift > 0.02 ? Math.sin(p / 160) * 1.2 : 0);
      if (p < 12000) sprite(SIT, x, y, z, true, CAT);
      else verwandelt(art, null, x, y, z, p);
      const blitz = 1 - Math.abs(p - 12000) / 450;
      if (blitz > 0) {
        app.g.globalAlpha = blitz;
        disc(x + 4 * z, y + 4.5 * z, 9 * z, '#eafff0');
        app.g.globalAlpha = 1;
      }
      if (p > 16900 && Math.floor(p / 350) % 4)
        label(
          '?',
          app.ox + (x + 2 * z) * app.S,
          app.oy + (y - (art === 'alien' ? 6 : 4)) * app.S,
          9 * app.S,
          '#ffe27a',
          'center',
          800,
        ); // nanu?
    }
    if (p >= 3500 && p < 20000)
      sprite(UFO, ux, uy, 1.75, false, {
        c: '#a9d8ea',
        a: '#7bea6a',
        k: '#10131c',
        m: '#b9c3d2',
        d: '#6d788c',
        1: blink ? '#ffe45c' : '#ff5f7a',
        2: blink ? '#ff5f7a' : '#66e0ff',
      });
  }

  function balloon(cx, cy, p) {
    const C = ['#d8403a', '#ffd24a', '#f7f3e8', '#ffd24a', '#d8403a'];
    for (let y = -14; y < 17; y += 1.5) {
      const w = y < 0 ? Math.sqrt(Math.max(0, 196 - y * y)) : mix(14, 4, Math.pow(y / 17, 1.5)),
        cut = [-1, -0.72, -0.28, 0.28, 0.72, 1];
      for (let i = 0; i < 5; i++) box(cx + cut[i] * w, cy + y, (cut[i + 1] - cut[i]) * w + 0.1, 1.6, C[i]);
    }
    box(cx - 3.6, cy + 17, 0.7, 6, INK);
    box(cx + 3, cy + 17, 0.7, 6, INK);
    if (p % 5000 < 900) box(cx - 1, cy + 17.5 + (Math.floor(p / 80) % 2), 2, 3, '#ff9d2e');
    box(cx - 1.5, cy + 20.5, 3, 3, '#ffc27b');
    box(cx - 2, cy + 19.5, 4, 1.4, '#e2483d');
    box(cx - 4, cy + 23, 8, 5, '#8a5a30');
    box(cx - 4, cy + 23, 8, 1.2, '#b57b45');
  }

  function bike() {
    // Der Mond wird groß, ein Fahrrad mit Fahrgast im Korb fliegt davor vorbei
    const p = active('fahrrad');
    if (p < 0) return;
    // Der Mond wandert während des Flugs etwas zur Mitte und danach zurück. Der gezeichnete im Hintergrund ist solange weg.
    const grow = ramp(p, 0, 2800) - ramp(p, 17800, 20600),
      tanne = app.baumLage(app.T0).da && abs(app.moon[0] - baumX()) < 40 ? baumX() + 42 : app.moon[0],
      mx = mix(app.moon[0], Math.max(40, Math.min(250, tanne)), grow),
      my = app.moon[1] + (isTall() ? 0 : 5 * grow);
    if (grow > 0) {
      const R = 12 + 10 * grow;
      if (app.moon[2]) app.g.globalAlpha = Math.min(1, grow * 3);
      disc(mx, my, R + 4, 'rgba(255,240,200,.14)');
      disc(mx, my, R, '#ffeec6');
      disc(mx - R * 0.35, my - R * 0.3, R * 0.2, '#f0d9a4');
      disc(mx + R * 0.4, my + R * 0.1, R * 0.26, '#f0d9a4');
      disc(mx - R * 0.1, my + R * 0.52, R * 0.16, '#f0d9a4');
      app.g.globalAlpha = 1;
    }
    const q = (p - 2200) / 16000;
    if (q < 0 || q > 1) return;
    const v = q * 2 - 1,
      u = v * (0.22 + 0.78 * v * v),
      x = mx + u * (200 + app.extra) - 13,
      y = (isTall() ? my - 9 : my - 2) + u * u * (isTall() ? 14 : -6) + Math.sin(p / 420) * 1.2;
    [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].forEach(o => sprite(BIKE, x + o[0] * 0.8, y + o[1] * 0.8, 1.45, false, { k: 'rgba(120,150,215,.55)' }));
    sprite(BIKE, x, y, 1.45, false, { k: '#0a0e1c' });
    if (p % 1400 < 800) box(x + 24.5, y + 5.5, 2, 2, '#ff8a3c');
  }

  function visitors(top, tall) {
    bike();
    const L = -app.extra - 50,
      R = 320 + app.extra + 50;
    let p = active('ballon');
    if (p >= 0) balloon(mix(L, R, p / 30000), (tall ? top * 0.5 : 32) + Math.sin(p / 2600) * 4, p);
    p = active('jagd');
    if (p >= 0) {
      // hin: einer jagt einen, rote Schüsse. Zurück: Der Verfolgte hat zwei Freunde geholt, zu dritt schießen sie grün
      const zurueck = p >= 8300,
        t = zurueck ? p - 8300 : p,
        base = tall ? top * 0.45 : 25,
        Q = 7100;
      const at = (ms, k, h) => {
        const q = ms / Q,
          x = mix(L, R + 130, q);
        return [zurueck ? 320 - x - 12.6 : x, base + h + Math.sin(q * 14 + k) * (tall ? 20 : 9)];
      };
      const jaeger = (rows, o, col, feuer) => {
        const l = 5 + (p % 3);
        box(zurueck ? o[0] + 12.6 : o[0] - l, o[1] + 2.8, l, 1.6, feuer);
        sprite(rows, o[0], o[1], 1.4, zurueck, col);
      };
      const D1 = { g: '#8b97aa', w: '#e9eef5', r: '#ff8a4a', b: '#3f7fc0' },
        H1 = { d: '#77839a', r: '#e2483d', k: '#ff6a5a' };
      const hinten = zurueck
        ? [
            [1000, 0.5, 0],
            [1550, 0.2, -13],
            [1750, 0.8, 13],
          ]
        : [[920, 0.5, 0]];
      hinten.forEach((v, j) => {
        for (let n = 0; n < 14; n++) {
          // Schüsse gehen knapp vorbei
          const s = 600 + v[0] * 0.4 + n * (zurueck ? 640 : 420) + j * 210,
            q = (t - s) / 700;
          if (q < 0 || q > 1) continue;
          const o = at(s - v[0], v[1], v[2]);
          box(
            zurueck ? o[0] - 10 - q * 150 : o[0] + 14 + q * 150,
            o[1] + 3 + (n % 2 ? 1 : -1) * q * 9,
            9,
            1.5,
            zurueck ? '#5dff6e' : '#ff4a42',
          );
        }
      });
      jaeger(zurueck ? HAWK : DART, at(t, 0, 0), zurueck ? H1 : D1, zurueck ? '#ff9d5a' : '#7fd4ff');
      hinten.forEach(v =>
        jaeger(zurueck ? DART : HAWK, at(t - v[0], v[1], v[2]), zurueck ? D1 : H1, zurueck ? '#7fd4ff' : '#ff9d5a'),
      );
    }
  }

  Object.assign(app, { schnuppen, rueck, flugzeug, hubschrauber, skyLife, ufo });
}

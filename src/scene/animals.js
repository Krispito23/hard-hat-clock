// Tiere: Katze, Fledermaus, Eule, Eichhörnchen, Waschbär, Fuchs
import { mix, hash, abs } from './util.js';
import { ORIGIN } from './digits.js';
import { INK } from './canvas.js';

export const CAT = { o: '#f39a3d', d: '#c96f22', w: '#fff3df', k: '#10131c', p: '#ff9fa0' };

export const WALK = [
  'o..........o.o',
  'o..........ooo',
  'oo.........oko',
  '.o.........oop',
  '.ooodoodoooow.',
  '..oodoodoooo..',
  '..ooooooowwo..',
];

export const LEGS = [
  ['..o.o....o.o..', '.oo..o..oo..o.'],
  ['..oo......oo..', '..oo......oo..'],
];

export const SIT = ['...o.o', '...ooo', '...oko', '...oop', '..oow.', '.odow.', '.odow.', 'oooow.', 'oooooo'];

// Wo kann man oben auf den Ziffern stehen? [x, y] von links nach rechts
const oben = (m, d) =>
  m & 1
    ? [
        [ORIGIN[d] + 15, 67.6],
        [ORIGIN[d] + 37, 67.6],
      ]
    : (m & 32 ? [[ORIGIN[d] + 5, 74.6]] : []).concat(m & 2 ? [[ORIGIN[d] + 47, 74.6]] : []);

const FLEDER = [
  ['kk..b.b..kk', 'kkkkbbbkkkk', '.kkkebekkk.', '..k..b..k..', '...........'],
  ['....b.b....', '..kkbbbkk..', '.kkkebekkk.', 'kkk..b..kkk', 'k.........k'],
];

const HAENGT = [
  ['.b.b.', '.bkb.', 'kkbkk', 'kkbkk', 'kkbkk', '.bbb.', '.ebe.', '.b.b.'],
  ['...b.b...', '...bkb...', 'kkkbbbkkk', 'kkkkbkkkk', 'kk.bbb.kk', '...bbb...', '...ebe...', '...b.b...'],
];

const EULE = [
  'b.......b',
  'bbb...bbb',
  'bbbbbbbbb',
  'bwwwbwwwb',
  'bwkwbwkwb',
  'bwwwowwwb',
  'bbbbobbbb',
  'dbwbwbwbd',
  'dbbwbwbbd',
  'dbwbwbwbd',
  '.dbbbbbd.',
  '..o...o..',
];

const KOPF = ['b.......b', 'bbb...bbb', 'bbbbbbbbb', 'bbbwwwbww', 'bbbwkwbwk', 'bbbwwwoww', 'bbbbbbobb']; // schaut zur Seite

const SCHWINGE = [
  [
    'd...............d',
    'dd...b.....b...dd',
    'ddd..bbbbbbb..ddd',
    '.dddbbwkbwkbbddd.',
    '..ddbbwwowwbbdd..',
    '....bbbbobbbb....',
    '.....bwbwbwb.....',
    '......bbbbb......',
    '.......bbb.......',
  ],
  [
    '.....b.....b.....',
    '.....bbbbbbb.....',
    '....bbwkbwkbb....',
    '..ddbbwwowwbbdd..',
    '.dddbbbbobbbbddd.',
    'ddd..bwbwbwb..ddd',
    'dd....bbbbb....dd',
    'd......bbb......d',
  ],
];

const HOERN = [
  ['.dr.........', 'drrr.....r..', 'drrrr...rrr.', '.drrr..rrrkr', '..drrrrrrrr.', '...rrrrrww..', '..rr....rr..'],
  ['............', '.drr.....r..', 'drrrr...rrr.', 'drrrrrrrrrkr', '.dd.rrrrrrr.', '....rrrrww..', '.....rrrr...'],
];

const HOCKT = [
  '.drr.....',
  'drrrr..r.',
  'dr.rr.rrr',
  'dr..r.rkr',
  'drr.rrrr.',
  '.drrrrwn.',
  '..rrrrww.',
  '..rrrrww.',
  '..rrrrr..',
  '..rr.rr..',
];

// An welcher Seite der Ziffer m kann es klettern? Nur wo der untere Balken leuchtet, am liebsten außen und durchgehend. [Seite, oberes Ende]
const kletterSeite = (m, d, aussen) =>
  [aussen, -aussen]
    .map(s => [s, m & (s < 0 ? 16 : 4) ? (m & (s < 0 ? 32 : 2) ? 77 : 119) : 0])
    .filter(q => q[1])
    .sort((a, b) => a[1] - b[1])[0];

const FUCHS = [
  '.............d..d..',
  '.............oo.oo.',
  '.ww..........ooooo.',
  'wwwoo.......oookook',
  'wwooooooooooooowwwk',
  '.wooooooooooooowww.',
  '...ooooooooooooww..',
  '....oooooooooo.....',
];

const PFOTEN = [
  ['.....d.d.....d.d...', '....d...d...d...d..'],
  ['......dd.....dd....', '......dd.....dd....'],
];

const WASCH = [
  '.............g..g..',
  '.............gggg..',
  '.gk.........gwwwwg.',
  'ggkgk......gkekkek.',
  'kgkgkgggggggggwwwwk',
  '.gkgkggggggggggww..',
  '....gggggggggggg...',
  '....gggggggggggg...',
];

const TATZEN = [
  ['.....k..k....k..k..', '....k....k..k....k.'],
  ['......kk......kk...', '......kk......kk...'],
];

const GUCKT = [
  'gg.....gg',
  'ggggggggg',
  'gwwwgwwwg',
  'kkekgkekk',
  'kkkkwkkkk',
  '.wwwkwww.',
  '..wwwww..',
  '.ggggggg.',
  'gggwwwggg',
  'kggwwwggk',
  '.ggwwwgg.',
  '.ggggggg.',
  '.kkk.kkk.',
];

export function addAnimals(app) {
  const { zyklus, active, box, sprite, gedreht, path, craneY, wide, D } = app;

  function katze() {
    // Lauf der Katze: herein, hinsetzen, schauen, weiter
    const p = active('katze');
    if (p < 0 || active('ufo') >= 0) return null;
    const left = (app.force ? 1 : zyklus('katze')) % 2 === 0,
      L = -app.extra - 24,
      R = 320 + app.extra + 8,
      stop = 205,
      from = left ? R : L,
      to = left ? L : R;
    return {
      p,
      left,
      x: p < 10000 ? mix(from, stop, p / 10000) : p < 16000 ? stop : mix(stop, to, (p - 16000) / 10000),
    };
  }

  function cat() {
    const k = katze();
    if (!k) return;
    const { p, left, x } = k,
      z = 1.35,
      jagt = app.schar.spatzen && !app.schar.spatzen.weg;
    if (p >= 10000 && p < 16000) {
      sprite(SIT, x + 4, 224 - 9 * z, z, left, CAT);
      const tail = Math.floor(p / 400) % 2;
      box(left ? x + 4 + 6 * z : x + 4 - 3 * z, 224 - (tail ? 3 : 1.5) * z, 3 * z, 1.4 * z, CAT.o);
      if (p % 2600 < 180) box(x + 4 + (left ? 1 : 4) * z, 224 - 7 * z, z, z, CAT.o);
    } else
      sprite(WALK.concat(LEGS[Math.floor(p / (jagt ? 300 : 170)) % 2]), x, 224 - (jagt ? 8.2 : 9) * z, z, left, CAT); // sieht sie Spatzen, schleicht sie geduckt
  }

  function fledermaus(T, digits) {
    // hängen sich kopfüber an die waagerechten Balken und fliegen vor dem Umbau weg
    const p = active('fledermaus'),
      z0 = 1.15;
    if (p < 0) return; // mit offenen Flügeln so breit wie die Eule
    const n = Math.floor((Date.now() - p) / 1000),
      viele = app.fest(T) === 'kuerbis' ? 9 : 5,
      o = [],
      col = { k: '#7d6cb8', b: '#574889', e: '#ffe45c' };
    [
      [0, 78.6],
      [6, 120.6],
      [3, 162.6],
    ].forEach(([b, y]) => {
      if (b === 3 && o.length >= viele) return;
      digits.forEach((m, d) => {
        if ((m >> b) & 1) o.push([ORIGIN[d] + 17, y], [ORIGIN[d] + 35, y]);
      });
    });
    if (o.length < viele) for (let i = 0; i < viele; i++) o.push([70 + i * 22, craneY() + 1]); // 11:11 hat keine waagerechten Balken
    o.map((q, i) => [hash(n + i * 13), q])
      .sort((a, b) => a[0] - b[0])
      .slice(0, viele)
      .forEach(([z, q], i) => {
        const an = (p - i * 380) / 4600,
          ab = (p - 24600 - i * 170) / 3800;
        if (an <= 0 || ab >= 1) return;
        const f = an < 1 ? 1 - Math.pow(1 - an, 1.8) : Math.max(0, ab),
          da = an < 1 ? 1 - f : f,
          s = (i + n + (an < 1 ? 0 : 1)) % 2 ? 1 : -1;
        if (da > 0) {
          const x = mix(q[0], s > 0 ? 340 + app.extra : -app.extra - 20, da),
            y = mix(q[1] + 4, craneY() - 6 + i * 9, da) + Math.sin(p / 230 + i * 2) * 7 * Math.min(1, da * 4);
          return sprite(FLEDER[Math.floor(p / 95 + i) % 2], x - 5.5 * z0, y - 2.5 * z0, z0, false, col);
        }
        const auf = (p + i * 1900) % 7000 < 420,
          w = app.calm ? 0 : Math.sin(p / 700 + i) * 0.07;
        gedreht(q[0], q[1], w, () =>
          sprite(
            HAENGT[auf ? 1 : 0],
            q[0] - (auf ? 4.5 : 2.5) * z0,
            q[1] - 0.4,
            z0,
            false,
            (p + i * 900) % 3100 < 150 ? { ...col, e: col.b } : col,
          ),
        );
      });
  }

  function eule(digits) {
    // sitzt auf einer Stundenziffer, dreht den Kopf und blinzelt
    const p = active('eule');
    if (p < 0) return;
    const haken = (wide() ? 82 : 134) + (wide() ? 34 : 5) * Math.sin(Date.now() / 240000),
      sitz = [0, 1]
        .map(d => oben(digits[d], d))
        .filter(o => o.length)
        .map(o => (o.length > 1 && o[0][1] < 70 ? [(o[0][0] + o[1][0]) / 2, o[0][1]] : o[o.length - 1]))
        .sort((a, b) => abs(b[0] - haken) - abs(a[0] - haken))[0]; // nicht unter dem Kranhaken
    if (!sitz) return;
    const links = app.rueck('eule'),
      z = 1.25,
      col = { b: '#a9794a', d: '#7d5532', w: '#f6e7c4', k: INK, o: '#ffb02e' },
      [x, y] = sitz;
    if (p < 4000 || p > 26000) {
      // gleitet lautlos, nur ab und zu ein Flügelschlag
      const f = p < 4000 ? Math.pow(1 - p / 4000, 1.7) : Math.pow((p - 26000) / 4000, 1.5),
        weg = p < 4000 === links ? 340 + app.extra : -app.extra - 20,
        k = p < 3300 && p % 1500 > 600 ? 0 : Math.floor(p / 170) % 2;
      return sprite(
        SCHWINGE[k],
        mix(x, weg, f) - 8.5 * z,
        mix(y - 14, craneY() - 24, Math.min(1, f * 1.6)) - Math.sin(f * 3.1) * 5,
        z,
        false,
        col,
      );
    }
    const h = hash(Math.floor(p / 1700) + 7),
      seite = h < 0.3 ? -1 : h < 0.6 ? 1 : 0,
      zu = p % 3900 < 170;
    sprite(
      EULE.slice(seite ? 7 : 0),
      x - 4.5 * z,
      y - (seite ? 5 : 12) * z,
      z,
      false,
      zu && !seite ? { ...col, w: col.d, k: col.d } : col,
    );
    if (seite) sprite(KOPF, x - 4.5 * z, y - 12 * z, z, seite < 0, zu ? { ...col, w: col.d, k: col.d } : col);
  }

  function eichhorn(digits) {
    // springt an die erste Ziffer, klettert an ihren Balken hoch, oben von Zahl zu Zahl und an der letzten wieder herunter
    const p = active('eichhorn');
    if (p < 0) return;
    const links = app.rueck('eichhorn'),
      d = links ? -1 : 1,
      z = 1.3,
      col = { r: '#c4622f', d: '#8f3e1e', w: '#fff0d8', k: INK, n: '#7a4a24' };
    const da = [0, 1, 2, 3].filter(i => digits[i]);
    if (!da.length) return;
    if (links) da.reverse();
    const a = da[0],
      b = da[da.length - 1],
      A = kletterSeite(digits[a], a, -d),
      B = kletterSeite(digits[b], b, d);
    if (!A || !B) return;
    const kante = (i, q) => ORIGIN[i] + (q[0] < 0 ? -3 : 55),
      hin = kante(a, A),
      her = kante(b, B),
      U = 149;
    let o = [].concat(
      ...da.map(i => {
        const l = oben(digits[i], i);
        return links ? l.reverse() : l;
      }),
    );
    // Punkte weglassen, die es sonst rückwärts laufen müsste
    const anfang = o.filter(q => q[0] > ORIGIN[a] - 1 && q[0] < ORIGIN[a] + 53),
      schluss = o.filter(q => q[0] > ORIGIN[b] - 1 && q[0] < ORIGIN[b] + 53);
    if (A[0] === d) o = o.filter(q => anfang.indexOf(q) < 0 || q === anfang[anfang.length - 1]);
    if (B[0] === -d && a !== b) o = o.filter(q => schluss.indexOf(q) < 0 || q === schluss[0]);
    const start = links ? 340 + app.extra : -app.extra - 20,
      ziel = links ? -app.extra - 20 : 340 + app.extra,
      n = o.length,
      SP = 520,
      ruhig = (24000 - 11800 - (n - 1) * SP) / n;
    const lauf = (x, y, flip) => sprite(HOERN[Math.floor(p / 90) % 2], x - 6 * z, y - 7 * z, z, flip, col);
    const klettern = (x, y, s, ab) =>
      gedreht(x, y, ((s < 0 ? -1 : 1) * Math.PI) / 2, () => lauf(x, y + 3.5 * z, ab ? s < 0 : s > 0));
    const sprung = (P, Q, f, h) => {
      const x = mix(P[0], Q[0], f),
        y = mix(P[1], Q[1], f) - Math.sin(f * Math.PI) * h,
        s = Q[0] < P[0] ? -1 : 1;
      gedreht(x, y - 4, s * Math.atan2(Q[1] - P[1] - Math.cos(f * Math.PI) * h * 3, abs(Q[0] - P[0]) + 8) * 0.8, () =>
        sprite(HOERN[0], x - 6 * z, y - 7 * z, z, s < 0, col),
      );
    };
    const ab = [hin + A[0] * 20, 224],
      an = [her + B[0] * 20, 224];
    if (p < 3000) return lauf(mix(start, ab[0], p / 3000), 224, links);
    if (p < 3600) return sprung(ab, [hin, U + 4], (p - 3000) / 600, 8);
    if (p < 5200) return klettern(hin, mix(U, A[1], (p - 3600) / 1600), A[0]);
    if (p < 5700) return sprung([hin, A[1] + 4], o[0], (p - 5200) / 500, 9);
    let q = p - 5700;
    for (let i = 0; i < n; i++) {
      if (q < ruhig) {
        const knabbert = q % 360 < 180;
        sprite(
          HOCKT,
          o[i][0] - 4.5 * z,
          o[i][1] - 10 * z + (knabbert ? 0 : 0.4),
          z,
          (links ? 1 : 0) !== (q > ruhig * 0.35 && q < ruhig * 0.6 && i % 2 ? 1 : 0),
          col,
        );
        return;
      }
      q -= ruhig;
      if (i < n - 1) {
        if (q < SP) {
          const f = q / SP,
            P = o[i],
            Q = o[i + 1],
            w = abs(Q[0] - P[0]),
            h = Math.min(12, 4 + w * 0.14);
          gedreht(mix(P[0], Q[0], f), mix(P[1], Q[1], f) - Math.sin(f * Math.PI) * h - 4, d * (f - 0.5) * 0.9, () =>
            sprite(
              HOERN[0],
              mix(P[0], Q[0], f) - 6 * z,
              mix(P[1], Q[1], f) - Math.sin(f * Math.PI) * h - 7 * z,
              z,
              links,
              col,
            ),
          );
          return;
        }
        q -= SP;
      }
    }
    if (q < 500) return sprung(o[n - 1], [her, B[1] + 4], q / 500, 6);
    if (q < 2100) return klettern(her, mix(B[1], U, (q - 500) / 1600), B[0], true);
    if (q < 2700) return sprung([her, U + 4], an, (q - 2100) / 600, 8);
    lauf(mix(an[0], ziel, Math.min(1, (q - 2700) / 3000)), 224, links);
  }

  function fuchsX(p) {
    // [x, nach links?]
    const links = app.rueck('fuchs'),
      L = -app.extra - 30,
      R = 330 + app.extra,
      von = links ? R : L,
      zu = links ? L : R,
      d = links ? -1 : 1,
      stop = links ? 160 : 140;
    return [
      p < 8000
        ? mix(von, stop, p / 8000)
        : p < 11000
          ? stop
          : p < 12100
            ? stop + (d * 24 * (p - 11000)) / 1100
            : p < 14200
              ? stop + d * 24
              : mix(stop + d * 24, zu, (p - 14200) / 7800),
      links,
    ];
  }

  function fuchs() {
    // bleibt stehen, lauscht und springt auf eine Maus, die immer entkommt
    const p = active('fuchs');
    if (p < 0) return;
    const [x, links] = fuchsX(p),
      z = 1.35,
      d = links ? -1 : 1,
      col = { o: '#e8772e', w: '#fff3df', d: '#6b4330', k: INK },
      steht = p >= 8000 && p < 14200;
    const bild = y => sprite(FUCHS.concat(PFOTEN[steht ? 1 : Math.floor(p / 150) % 2]), x, y, z, links, col),
      m = x + 9.5 * z;
    if (p > 8600 && p < 14800) {
      // Maus
      const t = p < 11900 ? 0 : (p - 11900) / 2900,
        mx = (links ? 160 : 140 + 19 * z) + d * (26 + t * 70) + (t ? 0 : Math.sin(p / 300) * 1.5);
      if (p < 11600 || t)
        (box(mx - 2, 221.6, 4.4, 2.4, '#b9b2ad'),
          box(mx + (d > 0 ? 1.6 : -1.8), 220.6, 1.4, 1.4, '#e9a8a8'),
          box(mx + (d > 0 ? -4.6 : 2.4), 223, 2.8, 0.7, '#e9a8a8'));
    }
    if (p >= 11000 && p < 12100) {
      const f = (p - 11000) / 1100,
        h = Math.sin(f * Math.PI) * 24;
      return gedreht(m, 224 - h - 6 * z, d * (f * 1.5 - 0.55), () => bild(224 - 10 * z - h));
    }
    if (p >= 12100 && p < 13100) return gedreht(m, 220, d * 0.32, () => bild(224 - 10 * z + 1));
    if (steht && p < 11000) gedreht(m, 224, d * (p % 1500 < 750 ? 0.05 : -0.03), () => bild(224 - 10 * z));
    else bild(224 - 10 * z);
  }

  function waschbaer() {
    // steigt in die Mülltonne, guckt unter dem Deckel hervor und wirft Müll heraus
    const p = active('waschbaer');
    if (p < 0) return;
    const z = 1.3,
      col = { g: '#8d97a5', k: '#2a2f3a', w: '#eef1f5', e: '#ffffff' },
      da = app.tonneX != null,
      X = da ? app.tonneX + 9 : 246,
      geht = x => sprite(WASCH.concat(TATZEN[Math.floor(p / 160) % 2]), x - 9.5 * z, 224 - 10 * z, z, true, col);
    if (p < 4200) return geht(mix(345 + app.extra, X, p / 4200));
    if (p > 21000) return geht(mix(X, -app.extra - 30, (p - 21000) / 7000));
    const t = p - 4200,
      zu = p % 3300 < 150 ? { ...col, e: col.k } : col;
    if (!da) {
      sprite(GUCKT, X - 4.5 * z, 224 - 13 * z, z, false, zu);
      const y = 224 - 5.4 * z - (p % 700 < 350 ? 2.4 : 0);
      box(X - 2, y, 4, 3, '#e2483d');
      return;
    }
    const deckel = D.tonnen[0].deckel,
      hoch = 4 + 3 * Math.sin(t / 900) * Math.min(1, t / 900);
    box(X - 10, 196.5, 20, 7, INK);
    box(X - 8.5, 200.5, 17, 2.5, '#1a1e28'); // offene Tonne
    app.g.save();
    path([
      [X - 30, 150],
      [X + 30, 150],
      [X + 30, 203],
      [X - 30, 203],
    ]);
    app.g.clip();
    sprite(GUCKT, X - 4.5 * z, 203 - hoch - 3.6 * z, z, false, zu);
    app.g.restore();
    box(X - 9, 203, 18, 1.5, D.tonnen[0].farbe);
    const by = 203.6 - hoch - 3.6 * z;
    gedreht(X, by, Math.sin(t / 900) * 0.12, () => {
      box(X - 11, by - 3.6, 22, 4.4, INK);
      box(X - 10, by - 2.8, 20, 2.8, deckel);
    });
    for (let i = 0; i < 4; i++) {
      // Dose, Bananenschale, Knochen, Papier
      const q = (t - 1500 - i * 3600) / 1100;
      if (q < 0 || t > 16300) continue;
      const f = Math.min(1, q),
        x = X - 10 - f * (16 + i * 9),
        y = mix(199, 222, f * f) - Math.sin(f * Math.PI) * 10;
      gedreht(x, y, f * 5, () => {
        if (i === 0) (box(x - 1.6, y - 2.4, 3.4, 4.6, '#e2483d'), box(x - 1.6, y - 0.6, 3.4, 1, '#fff'));
        if (i === 1) (box(x - 3, y - 0.8, 6, 1.6, '#ffd84a'), box(x - 0.8, y - 2.6, 1.6, 4, '#ffd84a'));
        if (i === 2)
          (box(x - 3, y - 0.7, 6, 1.4, '#f3ece0'),
            box(x - 3.6, y - 1.6, 1.6, 3.2, '#f3ece0'),
            box(x + 2.2, y - 1.6, 1.6, 3.2, '#f3ece0'));
        if (i === 3) box(x - 2, y - 2, 4, 4, '#cfd8e2');
      });
    }
  }

  Object.assign(app, { katze, cat, fledermaus, eule, eichhorn, fuchsX, fuchs, waschbaer });
}

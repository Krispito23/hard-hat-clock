// Sonne, Mond, Himmelsfarben, Landschaft und Stadt
import { RAD, mix, blend, hash } from './util.js';

// Farben je Sonnenhöhe in Grad, dazwischen wird gemischt. Letzter Wert einer Farbe = Deckkraft.
const KEYS = [
  {
    el: -12,
    top: [5, 12, 32],
    mid: [20, 42, 88],
    low: [38, 76, 122],
    far: [24, 46, 82],
    near: [13, 27, 52],
    pit: [7, 14, 30],
    cloud: [70, 105, 160, 0.35],
    crane: [150, 84, 40],
    plat: [112, 142, 170],
    stripe: [190, 146, 78],
    halo: [57, 255, 115, 0.14],
    edge: [57, 255, 115],
    shade: [4, 10, 26],
    ghost: [4, 10, 26, 0.38],
    star: 1,
    win: 1,
    puff: 0,
  },
  {
    el: -5,
    top: [20, 28, 72],
    mid: [62, 58, 118],
    low: [188, 98, 104],
    far: [52, 48, 92],
    near: [28, 30, 62],
    pit: [14, 17, 38],
    cloud: [150, 100, 140, 0.4],
    crane: [142, 70, 38],
    plat: [132, 140, 168],
    stripe: [206, 152, 76],
    halo: [20, 60, 60, 0.4],
    edge: [57, 240, 125],
    shade: [14, 16, 44],
    ghost: [12, 14, 40, 0.34],
    star: 0.45,
    win: 1,
    puff: 0.3,
  },
  {
    el: 0,
    top: [44, 62, 124],
    mid: [128, 82, 128],
    low: [246, 146, 84],
    far: [112, 74, 106],
    near: [62, 46, 82],
    pit: [34, 28, 56],
    cloud: [255, 176, 140, 0.45],
    crane: [196, 84, 30],
    plat: [170, 150, 160],
    stripe: [232, 166, 66],
    halo: [34, 24, 62, 0.6],
    edge: [40, 120, 100],
    shade: [34, 24, 62],
    ghost: [34, 24, 62, 0.3],
    star: 0,
    win: 0.55,
    puff: 0.8,
  },
  {
    el: 8,
    top: [26, 98, 176],
    mid: [52, 132, 202],
    low: [150, 208, 236],
    far: [112, 160, 192],
    near: [74, 112, 146],
    pit: [46, 78, 110],
    cloud: [240, 249, 255, 0.5],
    crane: [255, 122, 14],
    plat: [206, 214, 218],
    stripe: [250, 196, 40],
    halo: [8, 38, 78, 0.62],
    edge: [14, 72, 96],
    shade: [8, 38, 78],
    ghost: [8, 38, 78, 0.2],
    star: 0,
    win: 0,
    puff: 1,
  },
];

// Der Morgen ist kühler und rosa, der Abend kräftig orange. Bei Nacht und am Tag sind beide gleich.
const FRUEH = {
  '-5': {
    top: [22, 36, 86],
    mid: [78, 80, 146],
    low: [214, 140, 168],
    far: [60, 60, 108],
    cloud: [204, 146, 184, 0.42],
  },
  0: {
    top: [60, 92, 162],
    mid: [146, 134, 184],
    low: [252, 190, 198],
    far: [116, 102, 144],
    near: [62, 60, 98],
    cloud: [255, 208, 216, 0.5],
  },
};

const SPAET = {
  '-5': { top: [22, 24, 66], mid: [92, 48, 98], low: [226, 92, 52], far: [62, 38, 74], cloud: [196, 92, 92, 0.45] },
  0: {
    top: [46, 52, 112],
    mid: [172, 78, 92],
    low: [255, 134, 40],
    far: [126, 64, 78],
    near: [68, 42, 66],
    cloud: [255, 156, 88, 0.52],
  },
};

export function palette(el, trueb, frueh) {
  let i = 0;
  while (i < KEYS.length - 2 && el > KEYS[i + 1].el) i++;
  const art = k => ({ ...k, ...(frueh ? FRUEH : SPAET)[k.el] }),
    a = art(KEYS[i]),
    b = art(KEYS[i + 1]),
    f = Math.max(0, Math.min(1, (el - a.el) / (b.el - a.el))),
    o = { raw: {} };
  Object.keys(a).forEach(k => {
    if (!a[k].map) {
      o[k] = mix(a[k], b[k], f);
      return;
    }
    const c = a[k].map((v, n) => (n < 3 ? Math.round(mix(v, b[k][n], f)) : mix(v, b[k][n], f)));
    if (trueb && /top|mid|low|far|near/.test(k)) {
      // bedeckter Himmel wird grauer und dunkler
      const y = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) * 0.86;
      for (let n = 0; n < 3; n++) c[n] = Math.round(mix(c[n], y + n * 5, trueb * 0.8));
    }
    o.raw[k] = c;
    o[k] = c.length > 3 ? 'rgba(' + c + ')' : 'rgb(' + c + ')';
  });
  o.glass = blend(o.raw.shade, [150, 200, 230], 0.28);
  return o;
}

export function addSky(app) {
  const { box } = app;

  function sun(ms) {
    const n = ms / 86400000 - 10957.5,
      M = (357.529 + 0.98560028 * n) * RAD,
      q = 280.459 + 0.98564736 * n;
    const L = (q + 1.915 * Math.sin(M) + 0.02 * Math.sin(2 * M)) * RAD,
      e = 23.439 * RAD;
    const dec = Math.asin(Math.sin(e) * Math.sin(L)),
      ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD;
    let h = (280.46062 + 360.98564737 * n + app.LON - ra) % 360;
    if (h > 180) h -= 360;
    if (h < -180) h += 360;
    const ss = Math.sin(app.LAT) * Math.sin(dec),
      cc = Math.cos(app.LAT) * Math.cos(dec);
    const h0 = Math.acos((Math.sin(-0.833 * RAD) - ss) / cc) / RAD;
    return {
      el: Math.asin(ss + cc * Math.cos(h * RAD)) / RAD,
      day: Math.abs(h) < h0,
      u: Math.abs(h) < h0 ? h / h0 : ((h < 0 ? h + 360 : h) - 180) / (180 - h0),
    };
  }

  function skyTime() {
    if (app.lapse) {
      const d = Date.now() - app.lapse;
      if (d < 24000) return Date.now() + d * 3600;
      app.lapse = 0;
      app.skyKey = '';
    }
    if (!app.mode) return Date.now();
    const d = new Date();
    d.setHours(app.mode === 3 ? 23 : 12, app.mode === 3 ? 0 : 15, 0, 0);
    let t = d.getTime();
    if (app.mode === 2) while (sun(t).el > -1 && t < d.getTime() + 432e5) t += 300000;
    if (app.mode === 4) while (sun(t).el > -1 && t > d.getTime() - 432e5) t -= 300000;
    return t;
  }

  function disc(cx, cy, R, color, lit) {
    for (let y = -R; y < R; y += 1.5) {
      const w = Math.sqrt(Math.max(0, R * R - (y + 0.75) * (y + 0.75))),
        [a, b] = lit ? lit(w) : [-w, w];
      const l = Math.round(a / 1.5) * 1.5,
        r = Math.round(b / 1.5) * 1.5;
      if (r > l) box(cx + l, cy + y, r - l, 1.5, color);
    }
  }

  function line(x1, y1, x2, y2, w) {
    app.g.lineWidth = w * app.S;
    app.g.beginPath();
    app.g.moveTo(app.ox + x1 * app.S, app.oy + y1 * app.S);
    app.g.lineTo(app.ox + x2 * app.S, app.oy + y2 * app.S);
    app.g.stroke();
  }

  function houses(seed, l, r, yMin, yVar, bottom, color, dim, wins) {
    for (let x = l - hash(seed) * 12, n = seed; x < r; n += 101) {
      const w = 16 + Math.floor(hash(n + 1) * 4) * 5,
        y = yMin + Math.floor(hash(n + 2) * yVar);
      box(x, y, w, bottom - y, color);
      if (hash(n + 3) < 0.45) box(x + 3, y - 4, w * 0.4, 4, color);
      if (hash(n + 4) < 0.3) box(x + w - 5, y - 9, 1, 9, color);
      for (let b = y + 5, k = n * 31; b < bottom - 4; b += 7)
        for (let a = x + 3; a < x + w - 3; a += 5, k++) {
          const lit = hash(k) < 0.17 * wins;
          if (lit) box(a, b, 2, 3, hash(k + 7) < 0.7 ? '#ffcf7a' : '#ffe9b8');
          else if (dim) box(a, b, 2, 3, dim);
        }
      x += w + Math.floor(hash(n + 5) * 3) * 2;
    }
  }

  Object.assign(app, { sun, skyTime, disc, line, houses });
}

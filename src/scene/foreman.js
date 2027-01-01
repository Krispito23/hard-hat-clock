// Polier mit Schirm, Funkgerät und Schweißgerät
import { mix, ramp } from './util.js';
import { INK, WHI } from './canvas.js';

export function addForeman(app) {
  const { worker, box, path, grad, nass } = app;
  const figur = p => worker(p);

  function haube(cx, y, w, h) {
    // gewölbter Regenschirm mit Zacken am Rand
    box(cx - 0.8, y - 3, 1.6, 4, INK);
    const n = 6,
      rand = k => -w + (2 * w * k) / n,
      bogen = q => y + h * (1 - Math.sqrt(Math.max(0, 1 - q * q)));
    for (let k = 0; k < n; k++) {
      const a = rand(k),
        b = rand(k + 1),
        v = [];
      for (let i = 0; i <= 6; i++) {
        const x = mix(a, b, i / 6);
        v.push([cx + x, bogen(x / w)]);
      }
      v.push([cx + b, y + h], [cx + (a + b) / 2, y + h - 2.2], [cx + a, y + h]);
      path(v);
      app.g.fillStyle = k % 2 ? '#f7f3e8' : '#e2483d';
      app.g.fill();
      app.g.strokeStyle = INK;
      app.g.lineWidth = 0.6 * app.S;
      app.g.stroke();
    }
  }

  function polier(T, busy) {
    const abend = app.tvLage();
    if (abend) return abend[0] === 'ab' && abend[1] >= 14200 ? app.tragtWeg(abend[1]) : app.fernsehabend(T, abend);
    const ms = app.still ? 0 : ((T % 60000) + 60000) % 60000,
      act = app.still ? 0 : Math.floor(T / 20000) % 3;
    app.schirm = null;
    const worker = p => {
      // bei Regen hält er in der linken Hand einen Schirm über sich
      if (!nass() || p.jubel) return figur(p);
      const y = p.feet + (p.bob || 0),
        hand = p.hands || [
          [-7, -12],
          [7, -12],
        ],
        cx = p.x - 8;
      // Der Stock steht genau unter der Schirmmitte, die Hand greift ihn vor der Brust
      p.hands = [[-8, -15], hand[1]];
      figur(p);
      box(cx - 0.7, y - 42, 1.4, 30, INK);
      box(cx - 3.3, y - 13, 4, 1.4, INK);
      box(cx - 3.3, y - 15, 1.3, 3, INK);
      box(cx - 2, y - 15.5, 4, 3.5, WHI);
      haube(cx, y - 45, 19, 12);
      app.schirm = { l: cx - 19, r: cx + 19, y: y - 44 };
    };
    const w = { x: 12, feet: 224, dir: 1, step: 0, reach: 0, carrying: false, onGround: true };
    if (grad() >= 28 && app.rockets(T) !== 420) {
      becken(w, ms, busy, worker);
      return;
    }
    if (grad() >= 24 && !busy && act !== 1 && app.rockets(T) !== 420) {
      // Eis essen und schwitzen
      const leck = ramp(ms % 4000, 900, 1500) - ramp(ms % 4000, 2200, 2800),
        ex = mix(9, 5, leck),
        ey = mix(-14, -19, leck);
      w.hands = [
        [-7, -12],
        [ex, ey],
      ];
      worker(w);
      box(12 + ex - 0.8, 224 + ey - 2, 2, 4, '#d9a45c');
      box(12 + ex - 1.8, 224 + ey - 5.5, 4, 3.8, INK);
      box(12 + ex - 1.3, 224 + ey - 5, 3, 3, '#ffa6c9');
      schweiss(12, 224);
      return;
    }
    if (grad() >= 24) schweiss(12, 224);
    if (busy) {
      // Trupp ist da: einweisen
      const up = Math.floor(ms / 450) % 2;
      w.hands = [
        [-8, -12],
        [11, up ? -25 : -19],
      ];
      worker(w);
      return;
    }
    if (app.rockets(T) === 420) {
      // Feuerwerk: jubeln
      const j = app.calm ? 0 : Math.floor(ms / 300) % 2;
      w.hands = [
        [-9, -24 - j * 3],
        [9, -27 + j * 3],
      ];
      w.bob = j ? -1.5 : 0;
      w.jubel = true;
      worker(w);
      return;
    }
    if (act === 1) {
      // Kaffee
      const sip = ramp(ms % 5000, 1200, 1900) - ramp(ms % 5000, 3000, 3700),
        cx = mix(8, 5, sip),
        cy = mix(-13, -20, sip);
      w.hands = [
        [-7, -12],
        [cx, cy],
      ];
      worker(w);
      box(12 + cx, 224 + cy - 3, 4, 4, '#fff');
      box(12 + cx + 4, 224 + cy - 2, 1, 2, '#fff');
      if (sip < 0.2)
        for (let i = 0; i < 3; i++)
          box(13 + cx + ((Math.floor(ms / 300) + i) % 2), 224 + cy - 6 - i * 2, 1, 1.2, 'rgba(255,255,255,.7)');
    } else if (act === 2) {
      // Handy
      w.hands = [
        [2, -13],
        [7, -14 + (Math.floor(ms / 500) % 5 === 0 ? 1 : 0)],
      ];
      worker(w);
      box(17, 206, 4, 6, INK);
      box(17.7, 206.8, 2.6, 4.2, Math.floor(ms / 2500) % 2 ? '#8fe3ff' : '#b8ffcf');
    } else {
      w.dir = app.still || Math.floor(ms / 5000) % 2 ? 1 : -1;
      worker(w);
    }
  }

  function schweiss(x, feet) {
    const t = app.calm ? 300 : Date.now();
    for (let i = 0; i < 4; i++) {
      const q = (t / 1500 + i / 4) % 1,
        s = i % 2 ? 1 : -1;
      app.g.globalAlpha = 1 - q;
      box(x + s * (6 + q * 5), feet - 25 - Math.sin(q * 3.1) * 4 + q * 8, 1.6, 2.4, '#8fdcff');
    }
    app.g.globalAlpha = 1;
  }

  function becken(w, ms, busy, figur) {
    // Planschbecken: der Polier weist den Trupp vom Wasser aus ein
    const x = 10,
      t = app.calm ? 0 : Date.now(),
      up = Math.floor(ms / 450) % 2;
    box(x - 19, 212, 38, 3, INK);
    box(x - 18, 212.6, 36, 3, '#3aa6e8');
    w.x = x - 3;
    w.feet = 227 + (app.calm ? 0 : Math.sin(t / 900) * 0.5);
    w.sit = true;
    w.foot = 227;
    w.hands = busy
      ? [
          [-9, -13],
          [11, up ? -25 : -19],
        ]
      : [
          [-10, -13],
          [10, -13],
        ];
    figur(w);
    const y = w.feet;
    box(w.x - 4, y - 23, 9, 2.6, INK);
    box(w.x - 3, y - 22.4, 2, 0.8, '#7fd4ff');
    box(w.x + 2, y - 22.4, 2, 0.8, '#7fd4ff'); // Sonnenbrille
    box(x - 20, 214.5, 40, 10.5, INK);
    box(x - 19, 215.5, 38, 9, '#ff7fb0');
    for (let i = 0; i < 5; i++) box(x - 17 + i * 7.6, 215.5, 3.8, 9, '#fff3df');
    box(x - 20, 213.5, 40, 2.6, '#ffd23f');
    for (let i = 0; i < 5; i++) box(x - 16 + i * 7 + Math.sin(t / 700 + i) * 1.2, 212, 4, 1.2, '#a9e2ff');
    const e = x + 11 + Math.sin(t / 1700) * 2,
      b = Math.sin(t / 600) * 0.5;
    box(e - 3, 209.5 + b, 6, 3.2, '#ffd21f');
    box(e + 0.6, 206.5 + b, 3, 3.4, '#ffd21f');
    box(e + 3.4, 208 + b, 1.6, 1.1, '#ff7a2e');
    box(e + 2.2, 207.2 + b, 0.8, 0.8, INK);
    if (!app.calm && ms % 9000 < 700)
      for (let i = 0; i < 6; i++) {
        const q = (ms % 9000) / 700;
        box(x - 14 + (i - 2.5) * q * 5, 211 - Math.sin(q * 3.1) * (6 + (i % 3) * 3), 1.6, 1.6, '#a9e2ff');
      }
  }

  Object.assign(app, { figur, haube, polier });
}

// Die Mitte zwischen den Ziffern: Sanduhr, Mauer, Betonmischer, Presslufthammer, Ampel, Punkte und der stündliche Wechsel
import { abs, ramp, hash, mix } from './util.js';
import { GX, GY } from './layout.js';
import { INK, YEL } from './canvas.js';

const FLIP = 900;
const bulb = y => Math.min(10, 1 + 9 * Math.pow(abs(y) / 15, 1.3)); // halbe Glasbreite in Zeile y
const ROWS = [];
for (let y = 0.5; y < 23; y++) ROWS.push(y);
const SAND = ROWS.reduce((n, y) => n + bulb(y), 0) * 0.72; // Sandmenge
const heap = (y, peak) => Math.max(0, Math.min(bulb(y), (y - peak) * 1.8));

function solve(want, area, lo, hi) {
  // area fällt von lo nach hi
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2;
    if (area(m) > want) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

// Jedes Teil bekommt die Millisekunden der laufenden Minute. frei ist falsch, solange es getragen wird oder am Haken hängt.
export const HAKEN = 80,
  BODEN = 143,
  AB = 224 - BODEN - 3; // AB: so tief liegt die Plattform unter dem Platz in der Mitte

const STEIN = ['#c4552f', '#b0492a', '#d06a3c'];
const REIHE = ['mauer', 'mischer', 'hammer', 'ampel', 'sanduhr'];
const altZeit = w => (w.alt === 'mauer' ? Math.min(w.ms, 11700) : w.ms); // am Haken kommt kein Stein mehr dazu

export function addCenter(app) {
  const { box, path, bars, versetzt, disc, line, craneY, worker } = app;

  function hourglass(ms) {
    const turn = !app.calm && ms < FLIP,
      f = turn ? 1 : Math.min(1, (ms - (app.calm ? 0 : FLIP)) / (59500 - FLIP));
    const row = (y, w, c) => box(GX - w, GY + y - 0.5, 2 * w, 1.05, c);
    app.g.save();
    if (turn) {
      const x = app.ox + GX * app.S,
        y = app.oy + GY * app.S;
      app.g.translate(x, y);
      app.g.rotate(Math.PI * ramp(ms, 0, FLIP) - Math.PI);
      app.g.translate(-x, -y);
      // Gedreht gezeichnet: Der volle Kolben kommt von unten nach oben
      app.g.translate(x, y);
      app.g.rotate(Math.PI);
      app.g.translate(-x, -y);
    }
    ROWS.forEach(y =>
      [-y, y].forEach(v => {
        row(v, bulb(y) + 2.4, app.pal.shade);
      }),
    );
    ROWS.forEach(y =>
      [-y, y].forEach(v => {
        row(v, bulb(y) + 1.2, '#d9f1ff');
      }),
    );
    ROWS.forEach(y =>
      [-y, y].forEach(v => {
        row(v, bulb(y), app.pal.glass);
      }),
    );
    const left = (1 - f) * SAND;
    if (left > 0.3) {
      const h = solve(
        left,
        m => -ROWS.reduce((n, y) => n + bulb(y) * Math.max(0, Math.min(1, m - y + 0.5)), 0) + 2 * left,
        0,
        23,
      );
      ROWS.forEach(y => {
        const k = Math.min(1, h - y + 0.5);
        if (k > 0) box(GX - bulb(y), GY - y + 0.5 - k, 2 * bulb(y), k + 0.05, '#ffc22e');
      });
    }
    const peak = f > 0 ? solve(f * SAND, m => ROWS.reduce((n, y) => n + heap(y, m), 0), -2, 23) : 23;
    ROWS.forEach(y => {
      const w = heap(y, peak);
      if (w > 0) row(y, w, y - peak < 2 ? '#ffdc78' : '#ffc22e');
    });
    if (!turn && f < 1)
      for (let y = -1; y < peak; y++)
        if ((y - (Math.floor(ms / 70) % 4) + 8) % 4) box(GX - 0.6, GY + y, 1.2, 1.05, '#ffdc78');
    ROWS.forEach(y => {
      if (y > 8 && y < 19)
        [-y, y].forEach(v => box(GX - bulb(y) + 1.5, GY + v - 0.5, 1.2, 1.05, 'rgba(255,255,255,.55)'));
    });
    [-1, 1].forEach(d => {
      const y = GY + d * 25;
      box(GX - 15, y - 3, 30, 6, app.pal.shade);
      box(GX - 14, y - 2, 28, 4, '#c9793a');
      box(GX - 14, y - 2, 28, 1.2, '#eba45c');
    });
    app.g.restore();
  }

  // Der Kran hat immer nur eins am Seil: Abrissbirne oder Haken. 1: Die Birne hängt ganz unten, 0: Sie ist weg
  function birne(T, teil) {
    const w = app.wechsel;
    if (app.calm) return 0;
    if (w) return w.alt === 'mauer' ? 1 - ramp(w.p, 7000, 8800) : w.neu === 'mauer' ? ramp(w.p, 27600, 29600) : 0;
    if (teil !== 'mauer') return 0;
    const p = app.baumLage(T).auf;
    return p < 0 ? 1 : 1 - ramp(p, 0, 700) + ramp(p, 11100, 12600);
  }

  const brett = () => {
    box(GX - 18, BODEN - 1, 36, 4, app.pal.shade);
    box(GX - 17, BODEN, 34, 2.4, '#c9793a');
    box(GX - 17, BODEN, 34, 0.8, '#eba45c');
  };

  function stein(i, dx, dy) {
    const reihe = i >> 1,
      lang = (reihe + i) % 2,
      x = (i % 2 ? GX + 16 - (lang ? 18.5 : 12.5) : GX - 16) + dx,
      w = lang ? 18.5 : 12.5,
      y = BODEN - 8 * (reihe + 1) - 1 + dy;
    box(x - 0.8, y - 0.8, w + 1.6, 8.6, app.pal.shade);
    box(x, y, w, 7, STEIN[Math.floor(hash(i + 40) * 3)]);
    box(x, y, w, 1.2, 'rgba(255,255,255,.25)');
  }

  function mauer(ms, frei) {
    // zwölf Steine, alle fünf Sekunden einer. Zur vollen Minute kommt die Abrissbirne
    brett();
    if (!app.calm && frei && ms < 1700) {
      const t = ms / 1000;
      app.g.globalAlpha = 1 - ramp(ms, 1200, 1700);
      for (let i = 0; i < 12; i++) {
        const vx = 14 + hash(i + 7) * 44,
          vy = -20 - hash(i + 17) * 50,
          fall = vy * t + 150 * t * t,
          tief = 224 - (BODEN - 8 * (i >> 1) - 2);
        stein(i, vx * Math.min(t, 1.1), Math.min(fall, tief));
      }
      app.g.globalAlpha = 1;
    }
    for (let i = 0; i < 12; i++) {
      const q = (ms - 1800 - i * 5000) / 380;
      if (q < 0) break;
      stein(i, 0, app.calm || q >= 1 ? 0 : -26 * (1 - q * q));
    }
    if (!app.seil || !frei) return;
    let a = 0.26 * Math.sin((ms * Math.PI) / 1000),
      len = 22;
    const weit = 0.78;
    if (ms > 56800) {
      len = mix(22, 70, ramp(ms, 57400, 58900));
      a = mix(a, -weit, ramp(ms, 56800, 58600));
      if (ms > 59000) a = -weit * Math.cos((((ms - 59000) / 1000) * Math.PI) / 2);
    } else if (ms < 3000) {
      const e = 1 - ramp(ms, 900, 3000);
      len = mix(22, 70, e);
      a = mix(a, weit * 0.8 * Math.sin((Math.min(1, ms / 800) * Math.PI) / 2), e);
    }
    // Das Seil hängt an einer Laufkatze am Ausleger. Je höher der Kran, desto länger das Seil und desto flacher der Schwung
    const oben = craneY() + 4,
      weg = Math.sin(a) * len,
      lang = 50 + len - oben,
      X = GX + weg * app.seil,
      Y = mix(oben + 9, oben + Math.sqrt(lang * lang - weg * weg), app.seil);
    app.g.strokeStyle = app.pal.shade;
    line(GX, oben, X, Y, 2.2);
    app.g.strokeStyle = '#c3ccd4';
    line(GX, oben, X, Y, 0.9);
    box(GX - 6, oben - 4, 12, 5, app.pal.shade);
    box(GX - 5, oben - 3.2, 10, 3, '#ffb02e');
    disc(X, Y, 7.2, app.pal.shade);
    disc(X, Y, 6, '#5d6874');
    box(X - 3.5, Y - 3.5, 2.5, 2.5, '#b9c6d2');
  }

  function mischer(ms, frei) {
    // kippt zur vollen Minute aus, danach leert sich die Wanne bis zur nächsten
    brett();
    const kipp = frei && !app.calm ? ramp(ms, 0, 600) - ramp(ms, 1900, 2500) : 0,
      t = app.calm ? 0 : ms;
    const voll = frei && !app.calm && ms < 1900 ? ramp(ms, 500, 1900) : 1 - Math.max(0, ms - 1900) / 58100;
    box(GX - 14, 104, 3, 38, app.pal.shade);
    box(GX - 13.2, 104, 1.5, 38, '#ffb02e');
    // Wanne
    box(GX - 10, 126, 27, 17, app.pal.shade);
    box(GX - 9, 127, 25, 15, '#40505e');
    const h = 14 * voll;
    box(GX - 9, 142 - h, 25, h, '#b9bdbc');
    if (h > 1) box(GX - 9, 142 - h, 25, 1.4, '#dfe2e0');
    for (let i = 1; i < 4; i++) box(GX + 13, 142 - i * 3.6, 3, 0.8, '#fff');
    // Trommel, die Öffnung zeigt nach rechts oben, beim Kippen nach rechts unten
    const cx = GX - 4,
      cy = 104,
      a = mix(-0.6, 0.7, kipp),
      c = Math.cos(a),
      n = Math.sin(a),
      p = (u, v) => [cx + u * c - v * n, cy + u * n + v * c];
    const form = z =>
      [
        [-12, -6],
        [-8, -10],
        [3, -11],
        [14, -6],
        [14, 6],
        [3, 11],
        [-8, 10],
        [-12, 6],
      ].map(q => p(q[0] + Math.sign(q[0]) * z, q[1] + Math.sign(q[1]) * z));
    if (kipp > 0.8 && ms > 450 && ms < 1850) {
      const m = p(15, 2);
      box(m[0] - 2.5, m[1], 5, Math.max(0, 140 - m[1]), '#b9bdbc');
    }
    path(form(1.2));
    app.g.fillStyle = app.pal.shade;
    app.g.fill();
    path(form(0));
    app.g.fillStyle = '#ffb02e';
    app.g.fill();
    app.g.strokeStyle = '#b45f12';
    for (let k = 0; k < 3; k++) {
      const v = ((t / 2400 + k / 3) % 1) * 18 - 9,
        b = (v > 0 ? 1 : 1) * Math.sqrt(1 - (v * v) / 100);
      const q = p(-9 * b, v),
        z = p(11 * b, v * 0.8);
      line(q[0], q[1], z[0], z[1], 1.7);
    }
    path([p(12, -6), p(15, -6.6), p(15, 6.6), p(12, 6)]);
    app.g.fillStyle = '#6b3a10';
    app.g.fill();
    disc(GX - 12.5, 105, 3, app.pal.shade);
    disc(GX - 12.5, 105, 2, '#c3ccd4');
  }

  function hammer(ms, frei) {
    // arbeitet sich in einer Minute nach unten
    brett();
    const f = frei && !app.calm && ms < 1300 ? 1 - ramp(ms, 0, 1300) : ms / 60000,
      d = 18 * f,
      oben = BODEN - 22,
      z = app.calm ? 0 : Math.floor(ms / 80) % 2,
      an = !app.calm && ms > 1400 && Math.floor(ms / 4000) % 4 !== 3;
    const rand = GX - 16;
    box(rand - 1, oben - 1, 34, 24, app.pal.shade);
    box(rand, oben, 32, 4, '#59636e');
    box(rand, oben + 4, 32, 8, '#a06a3a');
    box(rand, oben + 12, 32, 10, '#7c4d2a');
    for (let i = 0; i < 9; i++)
      box(rand + 1 + hash(i + 3) * 28, oben + 5 + hash(i + 33) * 15, 2.5, 1.4, i % 2 ? '#c08a55' : '#5f3a1e');
    box(rand + 4, oben, 24, d, '#241712');
    const y = oben + d + (an ? z * 0.6 : 0),
      x = GX - 2;
    worker({
      x,
      feet: oben + d,
      dir: 1,
      step: 0,
      reach: 0,
      onGround: true,
      bob: an ? z * 0.5 : 0,
      hands: [
        [3, -14],
        [11, -14],
      ],
    });
    box(x + 3, y - 14, 12, 2, INK);
    box(x + 6, y - 13, 6, 8, INK);
    box(x + 6.8, y - 12.2, 4.4, 6.4, YEL);
    box(x + 8.2, y - 5, 1.7, 5, '#d5dde4');
    if (an)
      for (let i = 0; i < 5; i++) {
        const q = (ms / 420 + i / 5) % 1;
        box(
          x + 9 + (i - 2) * 5 * q,
          oben + d - 1 - 9 * q * (1.4 - q) - (i % 2) * 2,
          1.5,
          1.5,
          i % 2 ? '#d8b48a' : '#8b949d',
        );
      }
  }

  function ampel(ms) {
    // zwei Lampen blinken im Sekundentakt wie ein Doppelpunkt, die letzten fünf Sekunden rot
    brett();
    const an = app.calm || ms % 1000 < 520,
      rot = ms >= 55000 && !app.calm,
      f = rot ? '#ff4b3a' : '#ffc21f';
    box(GX - 2.2, 88, 4.4, 55, app.pal.shade);
    box(GX - 1.2, 89, 2.4, 53, '#8a95a1');
    [98, 125].forEach(y => {
      box(GX - 11, y - 11, 22, 22, app.pal.shade);
      box(GX - 10, y - 10, 20, 20, '#ffb02e');
      box(GX - 9, y - 9, 18, 18, '#20262e');
      if (an) {
        app.g.globalAlpha = 0.3;
        disc(GX, y, 13, f);
        app.g.globalAlpha = 1;
      }
      disc(GX, y, 7.5, an ? f : '#4a3a1c');
      if (an) box(GX - 4, y - 4.5, 3, 2.4, '#fff');
      box(GX - 10, y - 12, 20, 2.4, INK);
    });
  }

  function punkte(ms) {
    // blinkender Doppelpunkt wie bei einer normalen Digitaluhr, in „Minimal plus“ steht er fest
    const v = [94, 126].map(y => [
      [GX - 5, y],
      [GX + 5, y],
      [GX + 5, y + 10],
      [GX - 5, y + 10],
    ]);
    if (app.calm || ms % 1000 < 520) bars(v);
    else {
      app.g.fillStyle = app.pal.ghost;
      v.forEach(q => {
        path(q);
        app.g.fill();
      });
    }
  }

  const TEILE = {
    mauer: ['Mauer', mauer],
    mischer: ['Betonmischer', mischer],
    hammer: ['Presslufthammer', hammer],
    ampel: ['Ampel', ampel],
    sanduhr: ['Sanduhr', hourglass],
    punkte: ['Punkte', punkte],
  };

  app.mitte = TEILE[app.E.mitte] ? app.E.mitte : 'wechsel';
  const mitteUm = T => (app.mitte === 'wechsel' ? REIHE[((Math.floor(T / 3600000) % 5) + 5) % 5] : app.mitte);

  function mitteStellen(T) {
    const p = ((T % 3600000) + 3600000) % 3600000,
      n = Math.floor(T / 3600000);
    const teil = k => (app.mitte === 'wechsel' ? REIHE[(((n + k) % 5) + 5) % 5] : app.mitte);
    app.wechsel =
      app.mitte === 'wechsel' && !app.calm && p < 30000 ? { p, ms: p % 60000, alt: teil(-1), neu: teil(0) } : null;
    return teil(0);
  }

  function mitteZeichnen(T, teil) {
    const ms = ((T % 60000) + 60000) % 60000,
      w = app.wechsel;
    if (!w || w.p >= 26000) {
      TEILE[teil][1](app.still ? (teil === 'mauer' ? 59000 : 30000) : ms, true);
      if (!w) return;
    }
    if (w.p < 12000) TEILE[w.alt][1](altZeit(w), true);
  }

  function wegtragen() {
    // kommt erst nach Solarpanel und Regentonne, das alte Teil zieht davor vorbei
    const w = app.wechsel;
    if (!w) return;
    const p = w.p,
      dx = Math.max(0, p - 14800) * 0.03;
    if (p >= 12000 && dx < 200 + app.extra)
      versetzt(dx, AB * ramp(p, 12000, 14400), () => TEILE[w.alt][1](altZeit(w), false));
    // Zwei Arbeiter kommen von beiden Seiten und tragen das alte Teil nach rechts weg
    if (p < 29900)
      [-1, 1].forEach(d => {
        const weg = Math.max(0, 11800 - p) * 0.04,
          x = GX + d * (25 + weg) + dx,
          geht = weg > 0 || dx > 0;
        if (x < -app.extra - 20 || x > 340 + app.extra) return;
        worker({
          x,
          feet: 224,
          dir: dx > 0 ? 1 : -d,
          step: geht ? (Math.floor(p / 150) % 2 ? 1 : -1) : 0,
          reach: 0,
          onGround: true,
          hands:
            p > 14300
              ? d < 0
                ? [
                    [5, -19],
                    [9, -14],
                  ]
                : [
                    [-9, -14],
                    [-5, -19],
                  ]
              : p > 11800
                ? [
                    [-5, -26],
                    [5, -26],
                  ]
                : null,
        });
      });
  }

  const mitteFluessig = T => {
    // hier lohnen sich alle Bilder, sonst reichen zwölf je Sekunde
    if (app.calm) return false;
    const ms = ((T % 60000) + 60000) % 60000;
    return !!app.wechsel || ms < 3000 || ms > 56800;
  };

  Object.assign(app, { birne, TEILE, mitteUm, mitteStellen, mitteZeichnen, wegtragen, mitteFluessig });
}

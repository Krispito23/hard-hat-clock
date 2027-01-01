// Kran: baut zur vollen Stunde einen Balken ein oder holt einen ab
import { INK } from './canvas.js';
import { tilted } from './digits.js';
import { BOUND } from './plan.js';
import { ramp, mix } from './util.js';
import { DEEP, GX } from './layout.js';
import { HAKEN, BODEN, AB } from './center.js';
import { seilHoehe } from './christmas.js';

export function addCrane(app) {
  const { box, path, versetzt, line, disc, wide, craneLen, schmal, craneX, craneY, baumX, D, beam } = app;

  function mast(x, y, bis, c) {
    // Gitterturm des großen Krans
    [
      [0.7, app.pal.rand],
      [0, c],
    ].forEach(([o, f]) => {
      app.g.strokeStyle = f;
      for (let q = y + 8; q < bis; q += 8)
        (line(x - 3, q, x + 3.5, q - 8, 0.9 + 2 * o), line(x + 3.5, q, x - 3, q - 8, 0.9 + 2 * o));
      box(x - 4.4 - o, y - o, 2 + 2 * o, bis - y + 2 * o, f);
      box(x + 2.9 - o, y - o, 2 + 2 * o, bis - y + 2 * o, f);
    });
  }

  function crane(x, y, c, lamp) {
    // Turm und Ausleger als Gitter mit dunklem Rand, die Laufkatze wandert langsam
    const e = x + craneLen(),
      a = x - 32,
      teil = (o, f) => {
        // o: Rand
        const b = (p, q, w, h) => box(p - o, q - o, w + 2 * o, h + 2 * o, f),
          z = (p, q, r, t, w) => line(p, q, r, t, w + 2 * o);
        app.g.strokeStyle = f;
        for (let p = a; p < e - 4; p += 6) (z(p, y - 1, p + 3, y - 5, 0.9), z(p + 3, y - 5, p + 6, y - 1, 0.9));
        b(a, y - 1.2, e - a, 1.7);
        b(a, y - 6.3, e - a, 1.7);
        b(x - 1.2, y - 22, 2.4, 20);
        z(x, y - 21, a + 3, y - 5, 0.8);
        z(x, y - 21, x + 105, y - 5, 0.8);
        b(x - 5, y, 14, 9);
      };
    mast(x, y, 225, c);
    teil(0.7, app.pal.rand);
    teil(0, c);
    box(a + 1.4, y - 0.6, 16.2, 9.8, app.pal.rand);
    box(a + 2, y, 15, 8.6, app.pal.last);
    box(a + 7, y, 0.7, 8.6, app.pal.rand);
    box(a + 12, y, 0.7, 8.6, app.pal.rand);
    box(x + 3, y + 2, 5, 4, lamp ? '#ffcf7a' : '#dff3ff');
    if (!lamp) return;
    const k = wide() ? 1.6 : 1; // nachts rote Warnlichter an der Spitze und am Ende des Auslegers, auf dem Tablet größer
    [
      [x, y - 23.4],
      [e - 1.4, y - 7.6],
    ].forEach(q => {
      disc(q[0], q[1], 5 * k, 'rgba(255,60,50,.16)');
      disc(q[0], q[1], 2.9 * k, 'rgba(255,60,50,.32)');
      box(q[0] - 1.2 * k, q[1] - 1.2 * k, 2.4 * k, 2.4 * k, '#ff5a4a');
    });
  }

  function windsack() {
    // hängt bei Flaute schlaff herunter und steht ab etwa 40 km/h waagerecht
    const v = D.windkmh;
    if (v == null) return;
    const x = craneX(),
      y = Math.max(craneY() - (schmal() ? 33 : 39), 3 - app.y0 / app.S),
      k = Math.min(1, v / 40),
      t = app.calm ? 0 : Date.now() / (260 - 150 * k),
      steif = Math.pow(k, 0.7);
    box(x - 0.6, y - 1, 1.2, craneY() - 21 - y, INK);
    let a = x + 0.6,
      b = y + 3.2;
    for (let i = 0; i < 5; i++) {
      const w = (1 - steif) * (1.05 + i * 0.12) + Math.sin(t - i * 0.9) * (0.05 + 0.13 * k) * (0.5 + i * 0.25),
        c = Math.cos(Math.min(1.5, w)),
        d = Math.sin(Math.min(1.5, w)),
        h = 3.2 - i * 0.4,
        n = a + 4.6 * c,
        m = b + 4.6 * d,
        h2 = h - 0.4;
      path([
        [a - d * h, b - c * -h],
        [n - d * h2, m + c * h2],
        [n + d * h2, m - c * h2],
        [a + d * h, b - c * h],
      ]);
      app.g.fillStyle = i % 2 ? '#ffffff' : '#ff4b3a';
      app.g.fill();
      app.g.strokeStyle = INK;
      app.g.lineWidth = 0.5 * app.S;
      app.g.stroke();
      a = n;
      b = m;
    }
  }

  function hoist(job, t, T, teil) {
    if (app.seil) return; // die Abrissbirne hängt am Seil
    const w = app.wechsel,
      mauerZeit = !app.calm && (w ? (w.p < 23700 ? w.alt : w.neu) : teil) === 'mauer';
    const jib = craneY(),
      home = mauerZeit ? GX : (wide() ? 82 : 134) + (app.still ? 0 : (wide() ? 34 : 5) * Math.sin(Date.now() / 240000)),
      rest = jib + 11;
    let x = home,
      y = rest,
      load = 'crate',
      lock = 0;
    if (w && w.p >= 9000 && w.p < 17000) {
      // nimmt das alte Teil an den Haken und setzt es auf der Plattform ab
      x = mix(home, GX, ramp(w.p, 9000, 10200) - ramp(w.p, 16000, 17000));
      y =
        w.p < 14600
          ? mix(rest, HAKEN, ramp(w.p, 10200, 11800)) + AB * ramp(w.p, 12000, 14400)
          : mix(HAKEN + AB, rest, ramp(w.p, 14700, 16100));
      load = w.p < 10200 || w.p > 16000 ? 'crate' : '';
    } else if (w && w.p >= 17000) {
      // hebt das neue Teil für die Mitte herauf
      x = mix(home, GX, ramp(w.p, 21500, 23700) - ramp(w.p, 27500, 29500));
      y =
        w.p < 19200
          ? mix(rest, DEEP, ramp(w.p, 17000, 19000))
          : w.p < 26200
            ? mix(mix(DEEP, 64, ramp(w.p, 19200, 21500)), HAKEN, ramp(w.p, 23800, 25800))
            : mix(HAKEN, rest, ramp(w.p, 26200, 27500));
      load = w.p < 19100 || w.p > 27400 ? 'crate' : w.p < 26000 ? 'teil' : '';
    } else if (job && t > -3000 && t < 19000) {
      const up = tilted(job.i),
        grab = job.cy - mix(12, up ? 27 : 12, 1);
      x = mix(home, job.cx, ramp(t, -3000, -1500) - ramp(t, 17000, 19000));
      if (job.install) {
        lock = ramp(t, 8000, 9800);
        y =
          t < 1650
            ? mix(rest, DEEP, ramp(t, -1500, 1500))
            : t < 10150
              ? mix(mix(DEEP, job.cy - 12, ramp(t, 1800, 6500)), grab, lock)
              : t < 13650
                ? mix(grab, DEEP, ramp(t, 10300, 13500))
                : mix(DEEP, rest, ramp(t, 13800, 17000));
        load = t < 1650 || t > 13650 ? 'crate' : t < BOUND ? 'beam' : '';
      } else {
        lock = 1 - ramp(t, 5000, 6300);
        y =
          t < 1600
            ? mix(rest, DEEP, ramp(t, -1500, 1500))
            : t < 5000
              ? mix(DEEP, grab, ramp(t, 1700, 4700))
              : t < 10650
                ? mix(mix(job.cy - 12, grab, lock), DEEP, ramp(t, 6500, 10500))
                : mix(DEEP, rest, ramp(t, 10800, 14500));
        load = t < 1600 || t > 10650 ? 'crate' : t >= 5000 ? 'beam' : '';
      }
    } else {
      const p = app.baumLage(T).auf;
      if (p >= 0) {
        x = mix(home, baumX(), ramp(p, mauerZeit ? 700 : 0, 1400) - ramp(p, 9000, 11000));
        y = p < 7600 ? seilHoehe(p, rest) : rest;
        load = p < 3100 || p > 8000 ? 'crate' : '';
      }
    }
    app.g.save();
    app.g.beginPath();
    app.g.rect(0, 0, app.W, Math.round(app.oy + 225 * app.S));
    app.g.clip();
    box(x - 3, jib, 6, 2, app.pal.crane);
    // dunkler Rand, damit das Seil auch vor den Ziffern zu sehen ist
    if (y > rest + 2) box(x - 1.1, jib + 2, 2.2, y - jib - 2, app.pal.shade);
    box(x - 0.4, jib + 2, 0.8, y - jib - 2, y > rest + 2 ? '#ffd27a' : app.pal.crane);
    if (load === 'crate') box(x - 4, y, 8, 4, '#d9a45c');
    else {
      box(x - 2, y - 2, 4, 3, '#ffb02e');
      box(x - 0.5, y + 1, 1, 2, '#ffb02e');
    }
    if (load === 'teil' || (w && w.p > 11800 && w.p < 14600)) {
      app.g.strokeStyle = '#ffd27a';
      const [b, h] = (load === 'teil' ? w.neu : w.alt) === 'mauer' ? [16.5, BODEN - HAKEN] : [13, 9]; // die Mauer ist noch niedrig und hängt an ihrem Brett
      line(x, y + 1, x - b, y + h, 0.8);
      line(x, y + 1, x + b, y + h, 0.8);
      if (load === 'teil')
        versetzt(x - GX, y - HAKEN, () => app.TEILE[w.neu][1](w.neu === 'mauer' ? 26000 : w.ms, false));
    }
    if (load === 'beam') {
      const up = tilted(job.i),
        cy = y + mix(12, up ? 27 : 12, lock);
      app.g.strokeStyle = '#ffd27a';
      if (lock < 0.5) {
        line(x, y + 1, x - 12, cy - 5, 0.8);
        line(x, y + 1, x + 12, cy - 5, 0.8);
      }
      beam(x, cy, up ? (-Math.PI / 2) * lock : 0);
    }
    app.g.restore();
  }

  Object.assign(app, { mast, crane, windsack, hoist });
}

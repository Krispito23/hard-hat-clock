// Fernsehabend des Poliers
import { hash, ramp, mix } from './util.js';
import { INK, YEL, ORA, BLUE, WHI } from './canvas.js';

const ROT = '#e2483d',
  HAUT = '#ffc27b',
  ALU = '#c3ced8';

// Nach Feierabend: Um 18 Uhr holt der Polier Fernseher und Stuhl, gegen 22 Uhr schläft er ein, um 6 Uhr räumt er alles weg
const TVX = 64,
  TVAUF = 15300,
  TVAB = 20200;

export function addTv(app) {
  const { box, gruppe, versetzt, disc, skyTime, nass, figur, haube, polX } = app;

  function mattscheibe(x, y, w, h, was, t) {
    app.g.save();
    app.g.beginPath();
    app.g.rect(app.ox + x * app.S, app.oy + y * app.S, w * app.S, h * app.S);
    app.g.clip();
    if (was === 'fussball') {
      for (let i = 0; i < 6; i++) box(x + (i * w) / 6, y, w / 6 + 0.1, h, i % 2 ? '#3fae4c' : '#4cc05a');
      box(x, y, w, 2.6, '#6b7787');
      for (let i = 0; i < 9; i++) box(x + 0.6 + i * 2.2, y + 0.7, 1.1, 1.1, ['#ffd23f', '#ff5a4a', '#fff'][i % 3]);
      box(x + w / 2 - 0.3, y + 2.6, 0.6, h, '#e9ffe9');
      box(x + w - 2.6, y + 5, 2.6, 6, '#e9ffe9');
      box(x + w - 2, y + 5.6, 2, 4.8, '#3fae4c');
      const l = Math.sin(t / 600) * 2.4;
      [
        [4 + l, 6.4, '#ff4b3a'],
        [12.5 - l, 8.6, '#2f6fe0'],
        [8.6 + l, 10, '#ff4b3a'],
      ].forEach(([a, b, c], i) => {
        box(x + a, y + b - 1.6, 1.4, 1.4, '#ffc27b');
        box(x + a - 0.3, y + b - 0.2, 2, 2.2, c);
        box(x + a - 0.2 + (Math.floor(t / 200 + i) % 2) * 0.8, y + b + 2, 0.8, 1.4, '#fff');
      });
      box(x + 6.8 + l * 1.6, y + 11, 1.2, 1.2, '#fff');
    } else if (was === 'western') {
      box(x, y, w, h, '#ff9a4a');
      box(x, y + 3.6, w, h, '#ffb868');
      disc(x + 13, y + 7, 3.4, '#fff0b0');
      box(x, y + 9.4, w, h, '#b4532c');
      box(x + 1.6, y + 6.4, 4, 3.2, '#c96a3c');
      box(x + 2.2, y + 4.8, 2.8, 2, '#c96a3c');
      box(x + 15.6, y + 5.4, 1.2, 5, '#2f6b3c');
      box(x + 14.2, y + 6.6, 1.4, 0.9, '#2f6b3c');
      box(x + 14.2, y + 5.8, 0.9, 1.2, '#2f6b3c');
      const r = x + 7.6 + Math.sin(t / 900) * 1.6,
        b = y + (Math.floor(t / 180) % 2) * 0.4; // Reiter
      box(r, b + 8, 5, 1.9, '#3b2418');
      box(r + 4.4, b + 6.4, 1.5, 2.2, '#3b2418');
      box(r + 0.3, b + 9.8, 0.8, 2, '#3b2418');
      box(r + 3.8, b + 9.8, 0.8, 2, '#3b2418');
      box(r + 1.6, b + 5.2, 1.7, 3, '#7a2620');
      box(r + 1.8, b + 4, 1.3, 1.3, '#ffc27b');
      box(r + 1, b + 3.4, 2.9, 0.8, '#2a1a12');
      box(r + 1.7, b + 2.6, 1.5, 0.9, '#2a1a12');
    } else
      for (let i = 0; i < w; i += 1.2)
        for (let j = 0; j < h; j += 1.2) {
          const v = Math.floor(hash(i * 13.7 + j * 91.3 + Math.floor(t / 90) * 7.1) * 200) + 40;
          box(x + i, y + j, 1.25, 1.25, `rgb(${v},${v},${v + 8})`);
        }
    app.g.restore();
  }

  // Kopf von der Seite, gleiche Maße wie bei den Arbeitern. Schläft er, rutscht der Helm über die Augen
  function kopf(x, y, zu, kaut, muede) {
    box(x, y, 10, 7, INK);
    box(x + 2, y + 1, 8, 5, HAUT);
    box(x + 10, y + 2.5, 1, 2, HAUT);
    if (zu) box(x + 7, y + 4.6, 2, 1.4, '#8c3d2a');
    else {
      box(x + 7, y + (muede ? 3 : 1), 2, muede ? 1 : 3, INK);
      box(x + 7, y + 5, 2.4, kaut ? 1.4 : 0.8, '#8c3d2a');
    }
    const h = zu ? 2.6 : 0;
    box(x, y - 3 + h, 10, 4, YEL);
    box(x + 2, y - 5 + h, 6, 3, YEL);
    box(x + 4, y - 4 + h, 2, 3, '#ffffa5');
    box(x - 0.5, y - 1 + h, 13, 2, ORA);
  }

  function tuete(x, y, um) {
    // Popcorn
    if (um) {
      box(x, y + 1, 8, 6, INK);
      for (let i = 0; i < 3; i++) box(x + 1, y + 2 + i * 1.4, 6, 1.4, i % 2 ? '#fff' : ROT);
      [
        [9, 5.4],
        [11.4, 5.6],
        [14, 5.4],
        [10.4, 3.6],
      ].forEach(p => box(x + p[0], y + p[1], 1.6, 1.6, '#fff3c4'));
      return;
    }
    box(x - 0.6, y - 0.6, 7.2, 8.6, INK);
    for (let i = 0; i < 5; i++) box(x + i * 1.2, y, 1.25, 7.4, i % 2 ? '#fff' : ROT);
    box(x - 0.6, y - 2.6, 7.2, 2.6, INK);
    box(x, y - 2, 2, 2, '#fff3c4');
    box(x + 2, y - 2.6, 2, 2.6, '#ffffff');
    box(x + 4, y - 2, 2, 2, '#fff3c4');
    box(x + 1, y - 3, 1.6, 1.4, '#fff3c4');
    box(x + 3.6, y - 3.2, 1.6, 1.4, '#fff3c4');
  }

  function schnarcht(x, y) {
    const ms = app.calm ? 0 : Date.now();
    for (let i = 0; i < 3; i++) {
      const f = app.calm ? i / 3 : (ms / 3600 + i / 3) % 1,
        z = 1 + f * 0.7,
        a = x + f * 9 + Math.sin(f * 6) * 1.5,
        b = y - f * 20;
      app.g.globalAlpha = Math.min(1, (1 - f) * 2.5);
      box(a, b, 4 * z, z, '#fff');
      box(a + 2 * z, b + z, z, z, '#fff');
      box(a + z, b + 2 * z, z, z, '#fff');
      box(a, b + 3 * z, 4 * z, z, '#fff');
      app.g.globalAlpha = 1;
    }
  }

  function stuhl() {
    box(-4, 203, 5, 17, INK);
    box(-3, 204, 3, 15, ROT);
    box(-3, 204, 1, 15, '#ff7a6a');
    box(-2.6, 219, 2, 5, INK);
    box(11.4, 219, 2, 5, INK);
    box(-2.1, 219, 1, 4.6, ALU);
    box(11.9, 219, 1, 4.6, ALU);
    box(-3, 217, 17, 3, INK);
    box(-2, 217.6, 15, 1.6, ROT);
  }

  function sitzt(t, art, f, muede) {
    // art: 'isst', 'schlaeft' oder 'wach' ohne Popcorn. f: wie weit die Hand am Mund ist
    const zu = art === 'schlaeft',
      b = app.calm ? 0 : Math.sin(t / (zu ? 900 : 1300)) * 0.4,
      W2 = nass() ? '#f2c200' : ORA,
      T2 = nass() ? '#d99a00' : YEL;
    box(0, 206 + b, 12, 12 - b, INK);
    box(1, 206 + b, 10, 11 - b, W2);
    box(3, 207 + b, 2, 10 - b, T2);
    box(8, 207 + b, 2, 10 - b, T2);
    box(1, 211 + b, 10, 2, WHI);
    box(-3, 217, 17, 3, INK);
    box(-2, 217.6, 15, 1.6, ROT);
    box(6, 213.6, 12, 4, BLUE);
    box(14, 216, 4, 6, BLUE);
    box(14, 221, 6.4, 3, INK);
    box(14, 221, 4, 1, WHI);
    box(6, 217.2, 8, 0.8, '#285d96');
    kopf(zu ? 2 : 1, zu ? 201 + b : 200 + b, zu, art === 'isst' && f > 0.6 && Math.floor(t / 160) % 2, muede);
    if (zu) {
      // der Arm hängt herunter, die Tüte ist umgekippt
      box(3, 208 + b, 3.4, 8, BLUE);
      box(3, 215, 3.4, 3, WHI);
      tuete(20.6, 217, true);
      return;
    }
    if (art === 'isst') tuete(12.4, 208);
    if (f > 0.5) {
      box(3, 208 + b, 3, 4, BLUE);
      box(5, 207 + b, 5, 3, BLUE);
      box(9.4, 206 + b, 3, 3, WHI);
      if (art === 'isst') box(10.4, 205 + b, 1.6, 1.4, '#fff3c4');
    } else {
      box(3, 208 + b, 3, 5, BLUE);
      box(5, 210.4, 6, 3, BLUE);
      box(10.4, 210.4, 3, 3, WHI);
    }
  }

  function tvLage() {
    // [was, Zeit in ms] oder leer
    if (app.mode === 2) return ['isst', 0]; // Vorführung am Abend
    if (app.still) return null; // in „Minimal plus“ steht er einfach da
    const jetzt = skyTime(),
      d = new Date(jetzt),
      h = d.getHours(),
      p = jetzt - new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime() - 32000,
      ruck = app.calm || app.lapse || app.mode; // zur vollen Stunde wechselt erst noch die Mitte
    if (h === 18 && p < TVAUF && !ruck) return p < 0 ? null : ['auf', p];
    if (h === 6 && p < TVAB && !ruck) return p < 0 ? ['schlaeft', 0] : ['ab', p];
    return h >= 22 || h < 6 ? ['schlaeft', 0] : h >= 18 ? ['isst', h === 21 && d.getMinutes() >= 45 ? 1 : 0] : null;
  }

  function fernseher(x, hoch, was, t) {
    // x: Mitte, hoch: so hoch wird er getragen
    versetzt(x - TVX, -hoch, () =>
      gruppe(0.74, TVX, 224, TVX, 224, () => {
        const X = TVX;
        box(X - 10, 211, 22, 13.4, INK);
        for (let i = 0; i < 3; i++) box(X - 9.2, 212 + i * 4.1, 20.4, 3.3, i % 2 ? '#b98449' : '#c99455');
        box(X - 8.6, 212, 1.8, 11.6, '#8d5f30');
        box(X + 8.8, 212, 1.8, 11.6, '#8d5f30');
        for (let i = 0; i < 5; i++) {
          box(X - 1.9 - i * 1.3, 188.6 - i * 2, 2.6, 3.4, INK);
          box(X + 0.9 + i * 1.5, 188.6 - i * 1.7, 2.8, 3.2, INK);
        }
        for (let i = 0; i < 5; i++) {
          box(X - 1.2 - i * 1.3, 189.2 - i * 2, 1.3, 2.4, ALU);
          box(X + 1.6 + i * 1.5, 189.2 - i * 1.7, 1.5, 2.2, ALU);
        }
        disc(X - 6, 181, 1.1, '#ff5a4a');
        disc(X + 9, 183, 1.1, '#ff5a4a');
        box(X - 13.6, 191, 28.4, 20.4, INK);
        box(X - 12.8, 191.8, 26.8, 18.8, '#8a5630');
        box(X - 12.8, 191.8, 26.8, 1.4, '#b0764a');
        box(X - 11.2, 194, 19.8, 14.8, INK);
        if (was) mattscheibe(X - 10.4, 194.8, 18.2, 13.2, was, t);
        else box(X - 10.4, 194.8, 18.2, 13.2, '#2b3440');
        box(X - 9.6, 195.6, 4.6, 0.8, 'rgba(255,255,255,.55)');
        box(X - 9.6, 195.6, 0.8, 2.6, 'rgba(255,255,255,.55)');
        disc(X + 11.2, 196.6, 1.5, '#ffd27a');
        disc(X + 11.2, 201, 1.5, '#e8dcc0');
        for (let i = 0; i < 3; i++) box(X + 9.8, 204.2 + i * 1.5, 2.9, 0.7, INK);
      }),
    );
  }

  function umzug(auf, p) {
    // holt erst den Fernseher, dann den Stuhl. Morgens umgekehrt
    const L = -app.extra - 50 - polX(),
      gang = (x, dir, hands) =>
        figur({ x, feet: 224, dir, step: Math.floor(p / 140) % 2 ? 1 : -1, reach: 0, onGround: true, hands }),
      TRAEGT = [
        [-5, -29],
        [5, -29],
      ];
    const f = (a, b) => ramp(p, a, b),
      hoch = (a, b) => 4 * f(a, a + 350) * (1 - f(b - 350, b));
    if (auf) {
      if (p >= 7000) fernseher(TVX, 0, p > 14500 ? 'rauschen' : '', p);
      if (p < 3000) return gang(mix(12, L, f(0, 3000)), -1);
      if (p < 7000) {
        const x = mix(L, TVX - 20, f(3000, 7000));
        fernseher(x + 20, hoch(2600, 7000), '', p);
        return gang(x, 1, [
          [6, -12],
          [10, -14],
        ]);
      }
      if (p < 10000) return gang(mix(TVX - 20, L, f(7000, 10000)), -1);
      if (p < 13500) {
        const x = mix(L, 5, f(10000, 13500));
        versetzt(x - 5, -28, stuhl);
        return gang(x, 1, TRAEGT);
      }
      versetzt(0, -28 * (1 - f(13500, 14100)), stuhl);
      if (p < 14100) figur({ x: 5, feet: 224, dir: 1, step: 0, reach: 0, onGround: true, hands: TRAEGT });
      else sitzt(p, p < 14700 ? 'wach' : 'isst', 0);
      return;
    }
    if (p < 14200) fernseher(TVX, 0, p < 1200 ? 'rauschen' : '', p);
    if (p < 2600) {
      stuhl();
      return sitzt(p, 'wach', p > 1400 && p < 2200 ? 1 : 0, p < 700);
    } // wacht auf und gähnt
    if (p < 3200) {
      versetzt(0, -28 * f(2600, 3200), stuhl);
      return figur({ x: 5, feet: 224, dir: 1, step: 0, reach: 0, onGround: true, hands: TRAEGT });
    }
    if (p < 6400) {
      const x = mix(5, L, f(3200, 6400));
      versetzt(x - 5, -28, stuhl);
      return gang(x, -1, TRAEGT);
    }
    if (p < 14200)
      return p < 10600
        ? gang(mix(L, TVX + 21, f(6400, 10600)), 1)
        : figur({
            x: TVX + 21,
            feet: 224,
            dir: -1,
            step: 0,
            reach: 0,
            onGround: true,
            hands: [
              [-10, -14],
              [-6, -12],
            ],
          });
  }

  function tragtWeg(p) {
    // morgens zum Schluss: der Fernseher, dann steht der Polier wieder da
    const L = -app.extra - 70 - polX(),
      step = Math.floor(p / 140) % 2 ? 1 : -1;
    app.schirm = null;
    const x = p < 17600 ? mix(TVX + 21, L, ramp(p, 14200, 17600)) : mix(L, 12, ramp(p, 17600, TVAB));
    if (p < 17600) fernseher(x - 21, 4 * ramp(p, 14200, 14500), '', p);
    figur({
      x,
      feet: 224,
      dir: p < 17600 ? -1 : 1,
      step,
      reach: 0,
      onGround: true,
      hands:
        p < 17600
          ? [
              [-10, -14],
              [-6, -12],
            ]
          : null,
    });
  }

  function fernsehabend(T, lage) {
    const [art, p] = lage,
      t = app.calm ? 0 : Date.now();
    app.schirm = null;
    if (art === 'auf' || art === 'ab') return umzug(art === 'auf', p);
    const zu = art === 'schlaeft',
      jubel = app.rockets(T) === 420,
      sender = ['western', 'fussball'][app.still ? 0 : Math.floor(Date.now() / 20000) % 2],
      was = (zu && !jubel) || (!app.calm && t % 20000 < 350) ? 'rauschen' : sender;
    const f = app.calm || t % 6400 > 2600 ? 0 : ramp(t % 6400, 0, 500) - ramp(t % 6400, 1700, 2300);
    // Schein des Fernsehers: hinter allem groß und bläulich, auf dem Polier schwach
    const fl = app.calm ? 1 : 0.82 + 0.18 * Math.sin(t / 130) * Math.sin(t / 47),
      c = was === 'western' ? '255,190,130' : was === 'fussball' ? '150,235,200' : '170,205,255';
    const schein = (x, y, r, a, k) => {
      if (app.pal.win < 0.3) return;
      const q = app.g.createRadialGradient(
        app.ox + x * app.S,
        app.oy + y * app.S,
        0,
        app.ox + x * app.S,
        app.oy + y * app.S,
        r * app.S,
      );
      q.addColorStop(0, `rgba(${k},${a * fl})`);
      q.addColorStop(0.45, `rgba(${k},${a * fl * 0.45})`);
      q.addColorStop(1, `rgba(${k},0)`);
      app.g.save();
      app.g.beginPath();
      app.g.rect(0, 0, app.W, app.oy + 233 * app.S);
      app.g.clip();
      app.g.globalCompositeOperation = 'screen';
      app.g.fillStyle = q;
      app.g.fillRect(app.ox + (x - r) * app.S, app.oy + (y - r) * app.S, 2 * r * app.S, 2 * r * app.S);
      app.g.restore();
    };
    schein(TVX - 3, 206, 54, 0.75, '105,165,255');
    if (nass()) {
      box(30.2, 186, 1.6, 38, INK);
      box(27, 222, 8, 2, INK);
    }
    fernseher(TVX, 0, was, t);
    stuhl();
    if (jubel) {
      const j = app.calm ? 0 : Math.floor(t / 300) % 2;
      figur({
        x: 26,
        feet: 224,
        dir: 1,
        step: 0,
        reach: 0,
        onGround: true,
        bob: j ? -1.5 : 0,
        hands: [
          [-9, -24 - j * 3],
          [9, -27 + j * 3],
        ],
      });
    } else sitzt(t, zu ? 'schlaeft' : 'isst', f, !!p && t % 5000 > 3400);
    schein(TVX - 24, 209, 26, 0.4, c);
    if (nass()) {
      haube(31, 176, 37, 14);
      app.schirm = { l: -6, r: 68, y: 177 };
    }
    if (zu && !jubel) schnarcht(13, nass() ? 172 : 194);
  }

  Object.assign(app, { tvLage, tragtWeg, fernsehabend });
}

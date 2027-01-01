// Mittagspause auf der Kante, wie auf dem berühmten Foto von 1932, und Feierabend an der Stechuhr
import { ramp, mix } from './util.js';
import { INK, FONT } from './canvas.js';

const CREW = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
  i =>
    [
      { hat: '#6f5b46', hat2: '#8a7359', body: '#7d8896', trim: '#5d6874' },
      null,
      { hat: '#4c515c', hat2: '#646b78', body: '#b08a5e', trim: '#8d6c47' },
      null,
      { hat: '#7a4a3a', hat2: '#96604c', body: '#5f7f73', trim: '#4a665c' },
    ][i % 5],
);

export function addBreaks(app) {
  const { box, unit, label, worker, aus, active, disc, line } = app;

  function lunch(T) {
    const d = new Date(T),
      m = d.getHours() * 60 + d.getMinutes();
    if (active('mittag') < 0 && (m < 720 || m >= 750 || app.lapse || aus('mittag'))) return;
    const now = app.calm ? 0 : Date.now();
    CREW.forEach((look, i) => {
      const x = 36 + i * 25.5,
        ms = now + i * 1370,
        kind = i % 4,
        b = (Math.floor(ms / 900) % 2) * 0.5;
      const eat = ramp(ms % 4200, 900, 1500) - ramp(ms % 4200, 2300, 2900);
      // Nachbarn schauen sich paarweise an
      const p = {
        x,
        feet: 235,
        dir: i % 2 ? -1 : 1,
        step: 0,
        reach: 0,
        onGround: true,
        sit: true,
        foot: 237 + (Math.floor(ms / 700) % 2 && i % 3 === 0 ? -1 : 0),
        bob: b,
        look,
      };
      if (kind === 0)
        p.hands = [
          [-7, -11],
          [mix(7, 4, eat), mix(-12, -19, eat)],
        ];
      if (kind === 1)
        p.hands = [
          [mix(-7, -4, eat), mix(-12, -19, eat)],
          [6, -9],
        ];
      if (kind === 2)
        p.hands = [
          [-7, -14],
          [7, -14],
        ];
      if (kind === 3)
        p.hands = [
          [-6, -9],
          [9 + (Math.floor(ms / 350) % 2), -17],
        ];
      worker(p);
      const y = 235 + b;
      if (kind === 0)
        (box(x + mix(7, 4, eat) - 1, y + mix(-12, -19, eat) - 2, 5, 2, '#e8c48a'),
          box(x + mix(7, 4, eat) - 1, y + mix(-12, -19, eat) - 0.6, 5, 1, '#7fb04f'));
      if (kind === 1) box(x + mix(-7, -4, eat) - 2, y + mix(-12, -19, eat) - 3, 3, 4, '#dfe7ee');
      if (kind === 2) {
        box(x - 7, y - 17, 14, 9, '#f2efe4');
        for (let k = 0; k < 3; k++)
          (box(x - 5.5, y - 15 + k * 2.4, k ? 5 : 11, 1, '#9b9a92'),
            k && box(x + 1, y - 15 + k * 2.4, 4.5, 1, '#9b9a92'));
      }
      if (i % 3 === 1) (box(x + 10, 221, 6, 4, '#5b6a78'), box(x + 11.5, 220, 3, 1, '#8fa1b1'));
    });
  }

  function feier(T) {
    // um 17:01, 17:11 und 17:21 Uhr oder über den Knopf
    const p = active('feierabend');
    if (p >= 0) return p;
    if (app.calm || app.lapse || aus('feierabend')) return -1;
    const d = new Date(T),
      q = d.getSeconds() * 1000 + d.getMilliseconds() - 14000;
    return d.getHours() === 17 && [1, 11, 21].indexOf(d.getMinutes()) >= 0 && q >= 0 && q < 30000 ? q : -1;
  }

  function stechuhr(T) {
    const p = feier(T);
    if (p < 0) return;
    const X = 250,
      an = [0, 1, 2, 3, 4].map(i => 6500 + i * 2600),
      stempelt = an.some(a => p > a + 350 && p < a + 900),
      d = new Date(T);
    app.g.globalAlpha = Math.min(1, p / 500, (30000 - p) / 800);
    box(X - 1.5, 210, 4, 14, INK);
    box(X - 0.7, 210, 2.4, 14, '#8a95a1');
    box(X - 9, 184, 19, 27, INK);
    box(X - 8, 185, 17, 25, '#3f6b54');
    box(X - 8, 185, 17, 1.4, '#6c9c82');
    disc(X + 0.5, 193, 6.4, INK);
    disc(X + 0.5, 193, 5.6, '#f7f3e8');
    app.g.strokeStyle = INK;
    [
      [d.getHours() / 12 + d.getMinutes() / 720, 3],
      [d.getMinutes() / 60, 4.6],
    ].forEach(z =>
      line(X + 0.5, 193, X + 0.5 + Math.sin(z[0] * 6.2832) * z[1], 193 - Math.cos(z[0] * 6.2832) * z[1], 1),
    );
    box(X - 6, 202, 9, 2.4, INK);
    box(X + 5, 202, 2.6, 2.6, stempelt ? '#5dff8a' : '#ff5a4a');
    const u = Math.min(unit(), 1.3 * app.S),
      f = 8 * u;
    app.g.font = '700 ' + f + 'px ' + FONT;
    const s = app.TX.feierabend,
      b = app.g.measureText(s).width + 8 * u,
      mx = app.ox + X * app.S,
      Y = app.oy + 181 * app.S - 12 * u;
    app.g.fillStyle = INK;
    app.g.fillRect(mx - b / 2 - u, Y - u, b + 2 * u, 13 * u);
    app.g.fillStyle = '#ffd23f';
    app.g.fillRect(mx - b / 2, Y, b, 11 * u);
    label(s, mx, Y + 8.4 * u, f, INK, 'center', 700);
    app.g.globalAlpha = 1;
    an.forEach((a, i) => {
      const vor = Math.max(0, a - p) * 0.036,
        weg = Math.max(0, p - a - 1250) * 0.042,
        x = X - 17 - vor + weg;
      if (x < -app.extra - 20 || x > 340 + app.extra) return;
      const steht = !vor && !weg,
        geht = !steht,
        karte = steht && p > a + 150;
      worker({
        x,
        feet: 224,
        dir: 1,
        step: geht ? (Math.floor((p + i * 70) / 140) % 2 ? 1 : -1) : 0,
        reach: 0,
        onGround: true,
        look: CREW[i],
        hands: karte
          ? [
              [-7, -12],
              [11, -21 + (stempelt ? 1.5 : 0)],
            ]
          : weg > 14 && weg < 70
            ? [
                [-7, -12],
                [9, Math.floor(p / 200) % 2 ? -27 : -23],
              ]
            : null,
      });
      if (karte) box(x + 10, 224 - 24 + (stempelt ? 1.5 : 0), 4, 3, '#fff');
      if (vor > 0 || weg > 0) {
        box(x - 12, 212, 5, 5, '#5b6a78');
        box(x - 11, 211, 3, 1, '#8fa1b1');
      } // Brotdose
    });
  }

  Object.assign(app, { lunch, feier, stechuhr });
}

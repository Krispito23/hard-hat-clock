// Bauarbeiter: Körperhaltungen und Figur
import { STEEL, INK, BLUE, YEL, ORA, WHI } from './canvas.js';
import { BALKEN } from './digits.js';

export function addWorkers(app) {
  const { box, bars, nass } = app;

  function ladder(p) {
    if (p.ground - p.ladder < 1) return;
    box(p.base - 7, p.ladder, 2, p.ground - p.ladder, STEEL);
    box(p.base + 7, p.ladder, 2, p.ground - p.ladder, STEEL);
    for (let y = p.ground - 5; y >= p.ladder; y -= 9) box(p.base - 5, y, 12, 2, STEEL);
  }

  function worker(p) {
    const x = p.x,
      d = p.dir,
      k = p.look || { hat: YEL, hat2: '#ffffa5', body: nass() ? '#f2c200' : ORA, trim: nass() ? '#d99a00' : YEL };
    let y = p.feet + (p.bob || 0);
    [-1, 1].forEach(s => {
      const f = p.foot || (p.sit ? 224 : y - (p.step * s > 0 ? 3 : 0)),
        l = x + s * 3 + (p.onGround ? s * p.step : 0);
      box(l - 2, y - 9, 4, f - y + 9, BLUE);
      box(l - 2 + (d < 0 ? -1 : 0), f - 2, 5, 3, INK);
      box(l - 2, f - 2, 4, 1, WHI);
    });
    if (p.step === 1) y--;
    box(x - 6, y - 17, 12, 11, INK);
    box(x - 5, y - 17, 10, 9, k.body);
    box(x - 3, y - 16, 2, 8, k.trim);
    box(x + 2, y - 16, 2, 8, k.trim);
    if (!p.look) box(x - 5, y - 12, 10, 2, nass() ? '#fff' : WHI);
    box(x - 5, y - 24, 10, 7, INK);
    box(x - 4 + d, y - 23, 8, 5, '#ffc27b');
    if (p.sleep) (box(x - 3, y - 20.5, 2.5, 1, INK), box(x + 1.5, y - 20.5, 2.5, 1, INK));
    else box(x + 2 * d - 1, y - 23, 2, 3, INK);
    box(x - 5, y - 27, 10, 4, k.hat);
    if (p.look) box(x - 5 + 2 * d, y - 24.5, 10, 1.5, k.hat2);
    else (box(x - 3, y - 29, 6, 3, YEL), box(x - 1, y - 28, 2, 3, k.hat2), box(x - 6 + d, y - 25, 12, 2, ORA));
    [-1, 1].forEach(s => {
      let hand = p.carrying ? y - 17 : !p.onGround ? y - 16 + s * p.step * 4 : y - 12 + s * p.step,
        end = x + 7 * s;
      if (p.hands) {
        const q = p.hands[s < 0 ? 0 : 1];
        end = x + q[0];
        hand = y + q[1];
      }
      if (s * p.reach > 0) {
        end += p.reach;
        hand = y - 19;
      }
      app.g.strokeStyle = BLUE;
      app.g.lineWidth = 3 * app.S;
      app.g.beginPath();
      app.g.moveTo(app.ox + (x + 4 * s) * app.S, app.oy + (y - 14.5) * app.S);
      app.g.lineTo(app.ox + end * app.S, app.oy + (hand + 1.5) * app.S);
      app.g.stroke();
      box(end - 1, hand, 3, 3, WHI);
    });
  }

  function beam(lx, ly, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    bars([BALKEN.map(q => [lx + c * q[0] - s * q[1], ly + s * q[0] + c * q[1]])]);
  }

  Object.assign(app, { ladder, worker, beam });
}

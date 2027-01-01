// Feuerwerk, an Silvester und zum Geburtstag
import { mix, hash } from './util.js';
import { FIRE } from './flyers.js';

export function addFireworks(app) {
  const { aus, active, box, disc } = app;

  // Silvester: ab 18 Uhr einzelne Raketen, von 0:00 bis 0:30 das große Feuerwerk
  function rockets(T) {
    if (active('feuerwerk') >= 0) return 420;
    if (app.calm || aus('feuerwerk')) return 0;
    const d = new Date(T),
      m = d.getHours() * 60 + d.getMinutes();
    if (d.getMonth() === 11 && d.getDate() === 31 && m >= 1080) return 9000;
    if (d.getMonth() === 0 && d.getDate() === 1 && m < 30) return 420;
    return 0;
  }

  function fireworks(T, top, tall) {
    const gap = rockets(T);
    if (!gap) return;
    const now = Date.now(),
      last = Math.floor(now / gap);
    for (let n = last; n >= 0 && now - n * gap < 3000; n--) {
      if (app.force && app.force.kind === 'feuerwerk' && n * gap < app.force.at) break;
      const id = n % 1000003,
        age = now - n * gap,
        x = mix(-app.extra + 15, 305 + app.extra, hash(id * 5)),
        y = tall && hash(id * 5 + 1) < 0.75 ? mix(top + 35, -15, hash(id * 5 + 2)) : mix(30, 130, hash(id * 5 + 2));
      const color = FIRE[Math.floor(hash(id * 5 + 3) * FIRE.length)],
        second = FIRE[Math.floor(hash(id * 5 + 4) * FIRE.length)];
      if (age < 900) {
        const f = 1 - Math.pow(1 - age / 900, 2);
        for (let i = 0; i < 5; i++) {
          app.g.globalAlpha = 1 - i / 5;
          box(x - 0.7, mix(188, y, f) + i * 3, 1.4, 3, '#ffe7a8');
        }
        app.g.globalAlpha = 1;
        continue;
      }
      const a = (age - 900) / 2100,
        spread = (26 + hash(id + 77) * 16) * (1 - Math.pow(1 - a, 3));
      if (a < 0.06) disc(x, y, 7, '#fff');
      for (let i = 0; i < 44; i++) {
        const ring = i < 28 ? 1 : 0.52,
          q = i < 28 ? i / 28 : (i - 28) / 16,
          an = q * Math.PI * 2;
        app.g.globalAlpha =
          Math.max(0, Math.min(1, (1 - a) * 1.8)) * (a > 0.55 && (i + Math.floor(age / 90)) % 3 === 0 ? 0.25 : 1);
        const px = x + Math.cos(an) * spread * ring,
          py = y + Math.sin(an) * spread * ring + a * a * 16;
        box(px - 0.9, py - 0.9, 1.9, 1.9, i < 28 ? color : second);
        app.g.globalAlpha *= 0.4;
        box(px - Math.cos(an) * 3 - 0.6, py - Math.sin(an) * 3 - 0.6, 1.3, 1.3, i < 28 ? color : second);
      }
      app.g.globalAlpha = 1;
    }
  }

  Object.assign(app, { rockets, fireworks });
}

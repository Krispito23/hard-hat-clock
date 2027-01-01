// Rohbau weit hinten in der Stadt: jeden Tag ein Stück, jeden Monat ein Stockwerk, am 1. Januar von vorn
import { mix, blend } from './util.js';

export function addBuilding(app) {
  const { box, disc, line, D, shell } = app;

  // Er steht unten auf der Straße, die Plattform verdeckt ihn zum Teil. Gezeichnet wird er mit der Stadt, er bewegt sich nicht.
  function rohbau(ms, bot) {
    if (!shell()) return;
    const d = new Date(ms),
      n = d.getMonth() + 1,
      f = d.getDate() / new Date(d.getFullYear(), n, 0).getDate(),
      H = 3.3,
      x = 257,
      w = 33,
      top = 224 - n * H,
      nacht = Math.min(1, app.pal.win);
    const F = (a, b) => {
      const c = q => [1, 3, 5].map(i => parseInt(q.substr(i, 2), 16)),
        m = [0, 1, 2].map(i => mix(c(a)[i], c(b)[i], nacht));
      return blend(m, app.pal.raw.far, 0.3);
    }; // Farbe am Tag und bei Nacht, im Dunst
    const beton = F('#c3cacf', '#4d586b'),
      stuetze = F('#8f98a1', '#3c4758'),
      innen = F('#5a6b7d', '#141c30'),
      wandF = F('#dcb88f', '#5d4a46'),
      glas = F('#7fb0cc', '#1b2438'),
      eisen = F('#a85a32', '#6a4436'),
      kran = F('#f0b429', '#6d5630');
    // Kran dahinter, nachts mit roten Warnlichtern
    const kx = x + w + 4.5,
      ky = 224 - 12 * H - 10;
    box(kx - 1, ky, 2, bot - ky, kran);
    for (let y = ky + 3; y < bot; y += 4) box(kx - 0.4, y, 0.8, 2.2, F('#a87a1c', '#3f3426'));
    box(x - 2, ky, w + 13, 1.4, kran);
    box(kx - 0.6, ky - 4, 1.2, 4, kran);
    box(kx + 3.5, ky + 1, 3.5, 3, stuetze);
    box(kx - 2.6, ky + 1.4, 2.2, 2.6, stuetze);
    app.g.strokeStyle = kran;
    line(kx, ky - 4, x + 6, ky, 0.5);
    line(kx, ky - 4, kx + 7, ky, 0.5);
    box(x + 9.8, ky + 1.4, 0.5, 3.4, stuetze);
    box(x + 8.8, ky + 4.8, 2.5, 1.4, stuetze);
    if (app.pal.win > 0.6)
      [
        [kx, ky - 4.4],
        [x - 1.4, ky - 0.4],
      ].forEach(q => {
        disc(q[0], q[1], 3.2, 'rgba(255,60,50,.18)');
        disc(q[0], q[1], 1.8, 'rgba(255,60,50,.34)');
        box(q[0] - 0.75, q[1] - 0.75, 1.5, 1.5, '#ff5a4a');
      });
    // fertige Stockwerke
    for (let y = top + H; y < bot; y += H) {
      box(x, y, w, H + 0.1, wandF);
      for (let i = 0; i < 7; i++) box(x + 2.2 + i * 4.35, y + 1.3, 2.5, 1.4, glas);
      box(x - 0.7, y, w + 1.4, 0.9, beton);
    }
    // Stockwerk dieses Monats: erst wachsen die Stützen, dann die Decke, danach kommen Wand und Fenster
    const st = Math.min(1, f / 0.4) * 6,
      de = Math.min(1, Math.max(0, (f - 0.4) / 0.2)),
      wa = Math.max(0, (f - 0.6) / 0.4) * 7;
    if (de > 0) box(x, top, w * de, H, innen);
    for (let i = 0; i < 6; i++) {
      const h = (H - 0.4) * Math.min(1, Math.max(0, st - i));
      if (h > 0) {
        box(x + (i * (w - 1.4)) / 5, top + H - h, 1.4, h, stuetze);
        if (!de) box(x + 0.45 + (i * (w - 1.4)) / 5, top + H - h - 1.3, 0.5, 1.3, eisen);
      }
    }
    for (let i = 0; i < 7; i++) {
      const q = Math.min(1, wa - i);
      if (q > 0.02) {
        const l = x + (i * w) / 7;
        box(l, top + H - H * q, w / 7 + 0.1, H * q + 0.1, wandF);
        if (q > 0.99) box(x + 2.2 + i * 4.35, top + 1.3, 2.5, 1.4, glas);
      }
    }
    if (de > 0) box(x - 0.7, top, (w + 1.4) * de, 0.9, beton);
    if (de >= 1 && f < 1)
      for (let i = 0; i < 9; i++)
        box(x + 1 + (i * (w - 2.6)) / 8, top - 1.8 - (i % 3) * 0.5, 0.5, 1.8 + (i % 3) * 0.5, eisen); // Bewehrung für das nächste Stockwerk
    if (D.schnee && !app.lapse) box(x - 0.7, (de >= 1 ? top : top + H) - 0.6, w + 1.4, 0.9, '#e8eef6');
  }

  Object.assign(app, { rohbau });
}

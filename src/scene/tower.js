// Hochhaus mit Fenstern und Leuchtschild
import { INK } from './canvas.js';
import { hash, blend, tag0 } from './util.js';

export function addTower(app) {
  const { box, label, wide, turm, schmal, craneX, craneY, skyTime, mast, rohbau, D } = app;

  // Hochhaus mit Leuchtschrift: links neben den Ziffern. Auf hohen, schmalen Bildschirmen steht es hinter den Ziffern
  // und ragt rechts über den Kran. TURM merkt sich, wo die Leuchtschrift hängt.
  function hochhaus(l) {
    app.TURM = null;
    const T2 = schildText();
    if (!T2 || (!turm() && !schmal())) return;
    const eng = !turm(),
      re = 10,
      li = wide() ? craneX() + 7 : Math.max(l + 6, -90),
      w = eng ? 88 : Math.min(88, re - li),
      x = eng ? 226 + Math.min(app.extra, 10) : (wide() ? (re + li) / 2 : re - w / 2) - w / 2,
      y = eng ? craneY() - 56 : 76,
      h = 37;
    const c = app.pal.raw,
      k = w / 88,
      wand = blend(c.near, c.pit, 0.35),
      dunkel = blend(c.near, c.pit, 0.8),
      dach = y + h + 9,
      sp = [],
      ze = [];
    app.TURM = { x, y, w, h, eng, sp, ze, wand, dunkel, dach };
    for (let a = x + 12 * k; a < x + w - 14 * k; a += 7) sp.push(a);
    box(x + 7 * k, dach, w - 14 * k, 225 - dach, wand);
    box(x + 7 * k, dach, w - 14 * k, 2, blend(c.near, c.far, 0.6));
    for (let b = dach + 7, n = 5000; b < (eng ? 56 : 220); ze.push(b), b += 8)
      for (let a = x + 12 * k; a < x + w - 14 * k; a += 7, n++)
        box(a, b, 3.5, 4, hash(n) < 0.12 + 0.3 * app.pal.win ? '#ffcf7a' : dunkel);
    for (let a = x + 14 * k; a < x + w - 10 * k; a += (w - 28 * k) / 3 - 0.1)
      box(a - 1, y + h, 2, dach - y - h, dunkel); // Gestell auf dem Dach
    const neon = (t, py, size, farbe) => {
      app.g.save();
      app.g.shadowColor = farbe;
      app.g.shadowBlur = size * app.S * 0.45;
      label(t, app.ox + (x + w / 2) * app.S, app.oy + py * app.S, size * app.S, farbe, 'center', 800, (w - 9) * app.S);
      app.g.shadowBlur = 0;
      app.g.globalAlpha = 0.55;
      label(t, app.ox + (x + w / 2) * app.S, app.oy + py * app.S, size * app.S, '#fff', 'center', 800, (w - 9) * app.S);
      app.g.restore();
    };
    box(x, y, w, h, INK);
    box(x + 1.2, y + 1.2, w - 2.4, h - 2.4, '#ff8a3c');
    box(x + 2.4, y + 2.4, w - 4.8, h - 4.8, '#0c1226');
    neon(T2[0], T2[1] ? y + 18 : y + 25, (T2[1] ? 17 : 19) * Math.max(0.75, k), T2[2]);
    if (T2[1]) neon(T2[1], y + 31.5, 11.5, '#59e6ff');
  }

  function unterbau(bot) {
    // Hochhaus, Rohbau und Kran stehen unten auf der Straße und gehen unter der Plattform weiter
    app.g.save();
    app.g.beginPath();
    app.g.rect(0, app.oy + 225 * app.S, app.W, app.HP);
    app.g.clip();
    rohbau(skyTime(), bot);
    mast(craneX(), craneY(), bot + 8, app.pal.crane);
    app.g.restore();
    if (app.TURM) {
      const { x, w, wand, dunkel } = app.TURM,
        k = w / 88;
      box(x + 7 * k, 225, w - 14 * k, bot - 225, wand);
      for (let b = app.TURM.dach + 7 + 8 * Math.ceil((234 - app.TURM.dach - 7) / 8), n = 7000; b < bot; b += 8)
        for (let a = x + 12 * k; a < x + w - 14 * k; a += 7, n++)
          box(a, b, 3.5, 4, hash(n) < 0.12 + 0.3 * app.pal.win ? '#ffcf7a' : dunkel);
    }
  }

  // ---------- Leuchtschild am Hochhaus: Inhalt frei wählbar ----------
  function schildQuelle() {
    // was sich beim Antippen des Leuchtschilds öffnet
    const art = app.C.sign_content || 'weather';
    if (app.probe || (art === 'text' && app.C.sign_text)) return null;
    return art === 'entity' && D.schild
      ? app.C.sign_entity
      : art === 'countdown' && app.E.banner.text && app.E.banner.datum
        ? null
        : app.C.weather_entity;
  }

  function schildText() {
    // [groß, klein, Farbe] oder leer
    const farbe = app.C.sign_color || '#ffd23f',
      mit = (a, b) => [(app.C.sign_icon ? app.C.sign_icon + ' ' : '') + a, app.C.sign_name || b, farbe],
      art = app.C.sign_content || 'weather';
    if (art === 'none') return null;
    if (art === 'text' && app.C.sign_text) return mit(app.C.sign_text, '');
    if (art === 'entity' && D.schild) return mit(D.schild[0], D.schild[1]);
    if (art === 'countdown') {
      const z = app.E.banner.datum ? app.E.banner.datum.split('-').map(Number) : null,
        n = z ? Math.round((new Date(z[0], z[1] - 1, z[2]) - tag0(new Date())) / 86400000) : -1;
      if (app.E.banner.text && n >= 0)
        return n < 2
          ? mit(n ? app.TX.morgen : app.TX.heute, app.E.banner.text)
          : mit(app.TX.nochKurz(n)[0], app.TX.nochKurz(n)[1] + app.E.banner.text);
    }
    return D.wetter ? mit(D.wetter.temp || D.wetter.name, D.wetter.temp ? D.wetter.name : '') : null;
  }

  Object.assign(app, { hochhaus, unterbau, schildQuelle, schildText });
}

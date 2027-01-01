// Schnittstelle für Erweiterungen (window.hardHatClockPlugins)
import { two, tag0, plus } from './util.js';
import { INK, GRAU } from './canvas.js';
import { PLUGINS, versuche } from './core.js';

export function addExtensions(app) {
  const { box, label, skyTime, disc, D, wide, schmal, craneX, craneY, zielE, hhmm } = app;

  const API = {
    get g() {
      return app.g;
    },
    get calm() {
      return app.calm;
    },
    label: (...a) => label(...a),
    redraw() {
      app.dirty = true;
    },
    hhmm,
    tag0,
    plus,
    two,
    INK,
    GRAU,
    box,
    disc,
    tap: zielE,
    image(b, x, y, w, h) {
      app.g.imageSmoothingEnabled = false;
      app.g.drawImage(b, app.ox + x * app.S, app.oy + y * app.S, w * app.S, h * app.S);
    },
    get view() {
      return {
        left: -app.extra,
        right: 320 + app.extra,
        ground: 224,
        craneX: craneX(),
        craneY: craneY(),
        landscape: wide(),
        phone: schmal(),
        night: app.pal.win,
        snow: D.schnee && !app.lapse,
        time: skyTime(),
        binSignRight: app.tonnenRechts,
      };
    },
  };

  function erweiterungen() {
    // eigene Zeichnungen hinter Schildern und Tonnen
    if (app.probe || !app.H) return;
    PLUGINS().forEach(p => {
      if (p.draw) {
        app.g.save();
        versuche('draw', () => p.draw(app.H, API, app.C));
        app.g.restore();
      }
    });
  }

  Object.assign(app, { API, erweiterungen });
}

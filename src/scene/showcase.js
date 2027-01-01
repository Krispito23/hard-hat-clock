// Vorführmodus: Knöpfe zum Ausprobieren, die Leiste dazu steht in ../showcase.js
import { BOUND } from './plan.js';
import { ostern } from './season.js';
import { EVENTS, WILD } from './surprises.js';
import { ARTEN, MITTEN } from './settings.js';

const naechste = () => (Math.floor(Date.now() / 60000) + 1) * 60000;

const FESTTAGE = {
  halloween: j => new Date(j, 9, 31, 12),
  easter: j => +ostern(j) + 432e5,
  maypole: j => new Date(j, 4, 10, 12),
  christmas: j => new Date(j, 11, 24, 12),
};

export function addShowcase(app) {
  const { planFor, sun, skyTime, ruhe, schar } = app;

  function himmel(m) {
    app.force = null;
    app.mode = m;
    app.lapse = 0;
    app.skyKey = '';
    app.dirty = true;
  }

  function umbau(min) {
    // springt kurz vor die Minute min und danach zurück zur echten Zeit
    const p = planFor(min);
    app.offset = min - BOUND + p.first - Date.now();
    app.back = min - BOUND + p.finish + 2500;
    if (min % 3600000 === 0 && app.mitte === 'wechsel') app.back = Math.max(app.back, min + 33000);
    app.dirty = true;
  }

  const vorfuehrung = {
    minute() {
      umbau(naechste());
    },
    rebuild() {
      const d = new Date();
      d.setHours(20, 0, 0, 0);
      umbau(+d);
    },
    center(k) {
      app.mitte = MITTEN[k] || app.E.mitte;
      app.dirty = true;
    },
    sky(m) {
      himmel(+m || 0);
    },
    lapse() {
      himmel(0);
      app.lapse = Date.now();
    },
    picture() {
      app.fensterTest++;
      app.schau = null;
      const v = app.force;
      app.force = { kind: 'fenster', at: Date.now(), sky: !!(v && v.sky), zurueck: v ? v.zurueck : 0 };
    },
    surprise(k) {
      app.festBis = 0;
      if (FESTTAGE[k]) {
        himmel(app.force && app.force.sky ? app.force.zurueck : app.mode);
        app.festTest = +FESTTAGE[k](new Date().getFullYear());
        app.festBis = Date.now() + 20000;
        return;
      }
      const kind = ARTEN[k];
      if (!EVENTS[kind]) return;
      app.lapse = 0;
      const el = sun(skyTime()).el,
        need = EVENTS[kind][3],
        soll =
          need === 'tag' && el < 2
            ? 1
            : need === 'nacht' && el > -9
              ? 3
              : need === 'abend' && (el < -9 || el > 4)
                ? 2
                : 0;
      const vorher = !!(app.force && app.force.sky),
        zurueck = vorher ? app.force.zurueck : app.mode;
      if (soll) himmel(soll);
      app.fensterTest = -1;
      app.schau = null;
      app.skyKey = '';
      app.force = { kind, at: Date.now() + (kind === 'schnuppe' ? 700 : 0), sky: !!soll || vorher, zurueck };
      schar.spatzen = schar.tauben = null;
      if (WILD.indexOf(kind) >= 0) {
        // braucht eine fertige Uhr: Wird gleich umgebaut, zeigt sie solange die ruhige Zeit dieser Minute
        app.merk = {};
        app.offset = app.back = 0;
        const n = Date.now(),
          m = Math.floor(n / 60000),
          r = ruhe(m),
          A = m * 60000 + r[0],
          E1 = m * 60000 + r[1],
          dauer = EVENTS[kind][2];
        if (n < A || n + dauer > E1) {
          app.offset = A + 100 - n;
          app.back = A + dauer + 200;
        }
      }
      if (kind === 'spatzen') {
        umbau(naechste());
        app.offset -= 9000;
      } // sie fliegen auf, wenn die Arbeiter kommen
    },
    end() {
      himmel(0);
      app.festBis = app.offset = app.back = 0;
      app.fensterTest = -1;
      app.schau = null;
      app.mitte = app.E.mitte;
    },
  };

  Object.assign(app, { vorfuehrung });
}

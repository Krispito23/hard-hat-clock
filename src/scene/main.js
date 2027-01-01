// Schnittstelle der Szene zur Karte
import { PLUGINS } from './core.js';
import { RAD } from './util.js';
import { EVENTS } from './surprises.js';
import { ARTEN } from './settings.js';

export function addMain(app) {
  const {
    size,
    zeigeKalender,
    ladeKalender,
    heim,
    leseWerte,
    beispiel,
    sprache,
    einstellen,
    schar,
    loop,
    vorfuehrung,
  } = app;

  function alles() {
    sprache();
    einstellen();
    size();
    if (app.probe) beispiel();
    else {
      app.kalInfo = '';
      leseWerte();
      ladeKalender();
      zeigeKalender();
    }
  }

  let plugins = 0;

  const oft = () => {
    if (PLUGINS().length !== plugins) {
      plugins = PLUGINS().length;
      app.kalTakt = Date.now();
      alles();
    } // eine Erweiterung wurde erst nach der Karte geladen
    if (app.probe) return;
    leseWerte();
    if (Date.now() - app.kalTakt > 300000) {
      app.kalTakt = Date.now();
      ladeKalender();
    }
  };

  return {
    config(c, demo) {
      app.C = c || {};
      app.probe = !!demo;
      app.lager = {};
      app.muell = [];
      app.netz = [];
      app.netzZeit = 0;
      app.termine = [];
      app.geladen = false;
      app.kalTakt = Date.now();
      if (app.H || app.probe) alles();
    },
    hass(h) {
      const neu = !app.H,
        l = app.H && app.H.locale,
        alt = app.H;
      app.H = h;
      if (h.config) {
        app.LAT = h.config.latitude * RAD;
        app.LON = h.config.longitude;
        app.sued = h.config.latitude < 0;
      }
      if (neu || l !== h.locale) alles();
      else if (
        !app.probe &&
        Object.keys(app.C).length &&
        [app.C.weather_entity, app.C.wind_entity, app.C.sign_entity, app.C.traffic_light_entity]
          .concat((app.C.signs || []).map(s => s && s.entity))
          .some(id => id && alt.states[id] !== h.states[id])
      )
        leseWerte();
    },
    resize(w, h) {
      if (w < 2 || h < 2 || (w === app.VW && h === app.VH)) return;
      app.VW = w;
      app.VH = h;
      size();
      zeigeKalender();
    },
    start() {
      if (app.laeuft) return;
      app.laeuft = true;
      app.last = 0;
      app.lastSec = -1;
      app.dirty = true;
      app.bild = requestAnimationFrame(loop);
      app.uhr = setInterval(oft, 5000);
      app.takt = setInterval(zeigeKalender, 60000);
      if (app.H && !app.probe) {
        app.kalTakt = 0;
        oft();
      } else plugins = PLUGINS().length;
    },
    stop() {
      app.laeuft = false;
      clearTimeout(app.ruhig);
      heim();
      cancelAnimationFrame(app.bild);
      clearInterval(app.uhr);
      clearInterval(app.takt);
    },
    show(kind, sky) {
      if (!EVENTS[ARTEN[kind] || kind]) return;
      if (sky) {
        app.mode = sky;
        app.skyKey = '';
      }
      app.force = { kind: ARTEN[kind] || kind, at: Date.now(), sky: !!sky };
      schar.spatzen = schar.tauben = null;
    },
    minute: vorfuehrung.minute,
    showcase: vorfuehrung,
    german: () => app.deutsch,
  };
}

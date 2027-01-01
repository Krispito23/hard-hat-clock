// Einstellungen der Karte: Sprache, Betriebsart, Überraschungen
import { TEXTE } from '../texts.js';
import { EVENTS, WILD } from './surprises.js';
import { GRUND } from './events.js';
import { PLUGINS, versuche } from './core.js';
import { nameVon } from './signdata.js';

// Namen der Überraschungen in der Konfiguration (hide)
export const ARTEN = {
  lunch: 'mittag',
  ufo: 'ufo',
  bike: 'fahrrad',
  fighters: 'jagd',
  balloon: 'ballon',
  clock_out: 'feierabend',
  cat: 'katze',
  plane: 'flugzeug',
  helicopter: 'hubschrauber',
  biplane: 'doppeldecker',
  sparrows: 'spatzen',
  pigeons: 'tauben',
  birds: 'voegel',
  shooting_star: 'schnuppe',
  meteor_shower: 'regen',
  fireworks: 'feuerwerk',
  windows: 'fenster',
  holidays: 'feste',
  tree: 'baumauf',
  bats: 'fledermaus',
  owl: 'eule',
  squirrel: 'eichhorn',
  raccoon: 'waschbaer',
  fox: 'fuchs',
};

export const MITTEN = {
  hourly: 'wechsel',
  wall: 'mauer',
  mixer: 'mischer',
  jackhammer: 'hammer',
  traffic_light: 'ampel',
  hourglass: 'sanduhr',
  dots: 'punkte',
};

export function addSettings(app) {
  const { sparsam, schar } = app;

  // ---------- Schnittstelle zur Karte ----------
  function sprache() {
    const l = (app.H && app.H.locale) || {},
      s =
        app.C.language && app.C.language !== 'auto'
          ? app.C.language
          : l.language || (app.H && app.H.language) || navigator.language || 'en';
    app.deutsch = /^de/.test(s);
    app.LG = s;
    app.TX = app.deutsch ? TEXTE.de : TEXTE.en;
    try {
      new Date().toLocaleDateString(app.LG);
    } catch (e) {
      app.LG = 'en';
    }
    if (!app.deutsch && !/^en/.test(app.LG)) app.LG = 'en';
    app.zwoelf =
      app.C.time_format === '12' ||
      (app.C.time_format !== '24' &&
        (l.time_format === '12' ||
          (l.time_format !== '24' && l.time_format !== 'system' && /^en-US|^en$/.test(l.language || '') && !!app.H)));
  }

  function einstellen() {
    const deko = app.C.seasonal_decoration; // ein Schalter für alle Feste. Ohne ihn gelten die älteren Einträge christmas_tree und hide: holidays
    app.E = {
      mitte: app.C.mode === 'minimal_plus' ? 'punkte' : MITTEN[app.C.center] || 'wechsel',
      takt: { rare: 'selten', often: 'oft' }[app.C.frequency] || 'normal',
      deko: deko !== false,
      baum: deko != null ? deko !== false : app.C.christmas_tree !== false,
      aus: [].concat(
        ...(app.C.hide || []).map(k =>
          k === 'animals' ? WILD : k === 'holidays' && deko != null ? [] : ARTEN[k] || [],
        ),
        deko === false ? ['feste'] : [],
      ),
      banner: { text: app.C.banner_text || '', datum: app.C.banner_date || '' },
    };
    // Betriebsart: „minimal“ ohne Überraschungen, „minimal_plus“ zusätzlich ohne jede Bewegung. Saisonale Deko bleibt, sie hat ihren eigenen Schalter
    const art = String(app.C.mode || '').replace('-', '_'),
      wenig = art === 'minimal' || art === 'minimal_plus';
    if (wenig) app.E.aus = app.E.aus.concat(Object.keys(EVENTS));
    app.still = art === 'minimal_plus';
    app.calm = sparsam || app.still;
    app.cache = {};
    app.merk = {};
    if (wenig) schar.spatzen = schar.tauben = null;
    app.mitte = app.E.mitte;
    app.FARBEN = Object.create(null);
    (app.C.calendars || []).forEach(k => {
      if (k && k.entity) app.FARBEN[k.name || (app.H ? nameVon(app.H, k.entity) : k.entity)] = k.color || GRUND;
    });
    PLUGINS().forEach(p =>
      Object.assign(app.FARBEN, typeof p.colors === 'function' ? versuche('colors', () => p.colors(app.C)) : p.colors),
    );
  }

  Object.assign(app, { sprache, einstellen });
}

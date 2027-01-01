// Überraschungen: welche es gibt und wann sie kommen
import { hash } from './util.js';
import { BOUND } from './plan.js';

// [Name, Abstand, Dauer] in ms. Je Zeitfenster kommt jede einmal, aber nur in den ruhigen Sekunden zwischen zwei Umbauten.
export const EVENTS = {
  mittag: ['Mittagspause', 0, 20000, 'tag'],
  ufo: ['Ufo', 1200000, 24000, 'nacht'],
  fahrrad: ['Fahrrad vor dem Mond', 1140000, 21000, 'nacht'],
  jagd: ['Sternenjäger', 900000, 16200, 'nacht'],
  ballon: ['Heißluftballon', 1500000, 30000, 'tag'],
  feierabend: ['Feierabend an der Stechuhr', 0, 30000],
  // Tierbesuch: ein gemeinsamer Platz im Zeitplan, immer nur ein Tier zur Zeit, siehe tier()
  katze: ['Katze', 360000, 26000],
  fledermaus: ['Fledermäuse', 360000, 30000, 'nacht'],
  eule: ['Eule', 360000, 30000, 'nacht'],
  eichhorn: ['Eichhörnchen', 360000, 24000, 'tag'],
  waschbaer: ['Waschbär', 360000, 28000, 'nacht'],
  fuchs: ['Fuchs', 360000, 22000, 'abend'],
  flugzeug: ['Flugzeug', 420000, 20000],
  hubschrauber: ['Hubschrauber', 780000, 23000],
  doppeldecker: ['Doppeldecker', 600000, 30000, 'tag'],
  spatzen: ['Spatzen auf der Plattform', 0, 32000, 'tag'],
  tauben: ['Tauben auf dem Kran', 0, 16000, 'tag'],
  voegel: ['Vogelschwarm', 300000, 15000, 'tag'],
  schnuppe: ['Sternschnuppe', 60000, 1300, 'nacht'],
  regen: ['Sternschnuppenregen', 840000, 9000, 'nacht'],
  feuerwerk: ['Feuerwerk', 0, 16000, 'nacht'],
  fenster: ['Bilder im Hochhaus', 240000, 22000],
  baumauf: ['Weihnachtsbaum aufstellen', 0, 16500],
  baumab: ['Weihnachtsbaum abbauen', 0, 15000],
};

// Aus der Konfiguration der Karte, siehe einstellen()
export const TAKT = { selten: 2, normal: 1, oft: 0.5 };
// Die großen Überraschungen am Himmel teilen sich einen Zeitplan, damit nie zwei zugleich kommen.
// Je Abschnitt ist höchstens eine an der Reihe, möglichst früh, danach ist einige Minuten Ruhe.
export const GROSS = ['fahrrad', 'jagd', 'ufo'];
const ABSCHNITT = 270000;
const imPlan = kind => kind === 'ballon' || GROSS.indexOf(kind) >= 0;

function anDerReihe(kind, k) {
  if (kind === 'ballon') return k % 6 === 0;
  const runde = Math.floor(k / GROSS.length),
    folge = GROSS.map((x, i) => [hash(runde * 17 + i * 5), x]).sort((x, y) => x[0] - y[0]); // jede Runde kommt jede einmal, in wechselnder Reihenfolge
  return folge[k % GROSS.length][1] === kind;
}

export const WILD = ['fledermaus', 'eule', 'eichhorn', 'waschbaer', 'fuchs'];
const TIERE = ['katze'].concat(WILD);

// Von diesen kommt je Minute höchstens eine, die vorderen haben Vorrang. Sternschnuppe und Hochhaus-Bilder stören nicht.
const RANG = ['fahrrad', 'jagd', 'ufo', 'ballon', 'regen', 'doppeldecker', 'hubschrauber', 'flugzeug', 'voegel'].concat(
  TIERE,
);

export function addSurprises(app) {
  const { sun, D } = app;
  const aus = kind => app.E.aus.indexOf(kind) >= 0;
  const abstand = kind => Math.max(EVENTS[kind][1] * TAKT[app.E.takt], EVENTS[kind][2] * 1.5),
    zyklus = kind => Math.floor(Date.now() / abstand(kind));
  const laenge = kind => (imPlan(kind) ? ABSCHNITT * TAKT[app.E.takt] : abstand(kind));

  function tier(k) {
    // welches Tier kommt im Zeitfenster k? Ist es abgewählt, bleibt der Platz leer
    const t = (k + 0.5) * abstand('katze'),
      el = sun(t).el,
      m = (new Date(t).getMonth() + (app.sued ? 6 : 0)) % 12;
    const l =
      el > 4
        ? ['katze', 'eichhorn']
        : el > -7
          ? ['katze', 'fuchs', 'fuchs']
          : ['katze'].concat(m >= 3 && m <= 9 ? ['fledermaus', 'fledermaus', 'eule'] : ['eule', 'eule']); // im Winter schlafen die Fledermäuse
    if (el <= -7 && D.tonnen.length) l.push('waschbaer', 'waschbaer');
    if (el <= -7 && app.fest(t) === 'kuerbis') l.push('fledermaus', 'fledermaus', 'fledermaus');
    return l[Math.floor(hash(k * 11 + 5) * l.length)];
  }

  // Ruhige Zeit einer Minute: vom Abgang der Arbeiter (zur vollen Stunde auch nach dem Wechsel der Mitte) bis zu ihrem nächsten Auftritt
  let merkFuer = '';

  function ruhe(m) {
    const t = m * 60000;
    return (
      app.merk['r' + m] ||
      (app.merk['r' + m] = [
        Math.max(app.planFor(t).finish - BOUND, app.mitte === 'wechsel' && !app.calm && m % 60 === 0 ? 30000 : 3000),
        Math.min(app.planFor(t + 60000).first + 60000 - BOUND, 56800),
      ])
    );
  }

  function belegt(m, kind) {
    const tn = x => (/tag|nacht/.test(EVENTS[x][3]) ? EVENTS[x][3] : ''),
      zeit = tn(kind);
    return RANG.slice(0, Math.max(0, RANG.indexOf(kind))).some(x => {
      if (aus(x) || (zeit && tn(x) && tn(x) !== zeit)) return false;
      const a = laenge(x);
      for (let k = Math.floor((m * 60000) / a); k * a < (m + 1) * 60000; k++) {
        const b = beginn(x, k);
        if (b >= 0 && Math.floor(b / 60000) === m) return true;
      }
      return false;
    });
  }

  function beginn(kind, k) {
    // Startzeit im Zeitfenster k oder -1
    const key = kind + k;
    if (app.merk[key] != null) return app.merk[key];
    if ((imPlan(kind) && !anDerReihe(kind, k)) || (TIERE.indexOf(kind) >= 0 && tier(k) !== kind))
      return (app.merk[key] = -1);
    const a = laenge(kind),
      von = k * a,
      bis = von + a,
      dauer = EVENTS[kind][2],
      m0 = Math.floor(von / 60000),
      n = Math.floor((bis - 1) / 60000) - m0 + 1,
      z = hash(k * 13 + dauer),
      los = imPlan(kind) ? 0 : Math.floor(z * n);
    for (let voll = 0; voll < 2; voll++)
      for (let i = 0; i < n; i++) {
        // erst freie Minuten, sonst zusammen mit einer anderen Überraschung
        const m = m0 + ((los + i) % n),
          r = ruhe(m),
          A = Math.max(m * 60000 + r[0], von),
          B = Math.min(m * 60000 + r[1], bis) - dauer;
        if (B >= A && (voll || !belegt(m, kind))) return (app.merk[key] = A + hash(k * 7 + dauer) * (B - A));
      }
    return (app.merk[key] = -1);
  }

  function active(kind) {
    const now = Date.now(),
      e = EVENTS[kind];
    if (app.force && app.force.kind === kind)
      return now >= app.force.at && now - app.force.at < e[2] ? now - app.force.at : -1;
    if (app.calm || !e[1] || aus(kind)) return -1;
    if ((e[3] === 'tag' && app.pal.el < 0) || (e[3] === 'nacht' && app.pal.el > -7)) return -1; // Sonnenstand, damit Wolken nichts ausfallen lassen
    if ((kind === 'schnuppe' || kind === 'regen') && app.pal.dicht >= 0.5) return -1; // wie der Mond nur bei freiem Himmel
    if (app.offset || (app.force && imPlan(kind))) return -1; // Vorführung läuft
    const art = [app.extra, app.mitte, app.E.takt, app.E.aus, app.zwoelf, D.tonnen.length > 0, app.LAT].join();
    if (art !== merkFuer || Object.keys(app.merk).length > 600) {
      app.merk = {};
      merkFuer = art;
    }
    const b = beginn(kind, Math.floor(now / laenge(kind)));
    return b >= 0 && now >= b && now < b + e[2] ? now - b : -1;
  }

  Object.assign(app, { aus, zyklus, laenge, ruhe, active });
}

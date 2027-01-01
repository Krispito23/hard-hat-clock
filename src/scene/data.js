// Werte aus Home Assistant lesen
import { heuteAb, RAD, plus } from './util.js';
import { zustand, nameVon } from './signdata.js';

export const UNKLAR = ['unavailable', 'unknown', '', undefined, null];
export const einheit = s => String(s.attributes.unit_of_measurement || '');
const zoll = (h, id) => (h.states[id] && einheit(h.states[id]) === 'in' ? 25.4 : 1);

const messwert = (h, id) => {
  const s = h.states[id],
    v = s ? parseFloat(/^weather\./.test(id) ? s.attributes.wind_speed : s.state) : NaN;
  return isNaN(v) ? null : v;
};

const inC = (v, u) => (u === '°F' ? (v - 32) / 1.8 : v);

const verlauf = (h, id) =>
  h
    .callWS({
      type: 'history/history_during_period',
      start_time: heuteAb().toISOString(),
      end_time: new Date().toISOString(),
      entity_ids: [id],
      significant_changes_only: false,
      minimal_response: true,
      no_attributes: true,
    })
    .then(v => (v && v[id]) || []);

const spanne = (h, id) =>
  verlauf(h, id).then(l => {
    const v = l.map(z => parseFloat(z.s)).filter(x => !isNaN(x));
    return v.length ? v.reduce((m, x) => [Math.min(m[0], x), Math.max(m[1], x)], [v[0], v[0]]) : null;
  });

// Regen: Die Tonne ist ein Regenmesser für heute, voll bei 20 mm, um Mitternacht wieder leer
const VOLL = 20;

const regenHeute = (h, id) =>
  h
    .callWS({
      type: 'recorder/statistics_during_period',
      start_time: heuteAb().toISOString(),
      end_time: new Date().toISOString(),
      statistic_ids: [id],
      period: 'day',
      types: ['change'],
    })
    .then(a => ((a && a[id]) || []).reduce((n, z) => n + Math.max(0, z.change || 0), 0) * zoll(h, id));

const TEMPO = { 'm/s': 3.6, mph: 1.609, kn: 1.852, 'ft/s': 1.097 };

const LEISTUNG = { W: 1, kW: 1000, MW: 1e6, mW: 0.001 },
  ENERGIE = { Wh: 0.001, kWh: 1, MWh: 1000 };

// Höchste Leistung der letzten 30 Tage, danach richtet sich die Helligkeit der Zellen
const spitze = (h, id) =>
  h
    .callWS({
      type: 'recorder/statistics_during_period',
      start_time: plus(heuteAb(), -30).toISOString(),
      statistic_ids: [id],
      period: 'day',
      types: ['max'],
    })
    .then(
      a =>
        Math.max.apply(0, ((a && a[id]) || []).map(z => z.max || 0).concat(0)) * (LEISTUNG[einheit(h.states[id])] || 1),
    );

export function addData(app) {
  const { sun, D, merkeSchnee } = app;
  const ausC = v => (app.fahrenheit ? v * 1.8 + 32 : v);

  function nachladen(h, zweck, id, lade) {
    // höchstens alle zehn Minuten, liefert den letzten bekannten Wert
    let l = app.lager[zweck];
    if (!l || l.id !== id || l.tag !== +heuteAb()) l = app.lager[zweck] = { id, tag: +heuteAb(), zeit: 0, wert: null };
    if (Date.now() - l.zeit > 600000) {
      l.zeit = Date.now();
      lade(h, id)
        .then(w => {
          if (app.lager[zweck] === l) {
            l.wert = w;
            leseWerte();
          }
        })
        .catch(() => {});
    }
    return l.wert;
  }

  // Sonnenstunden: Zeit seit Mitternacht, in der mindestens ein Drittel dessen ankommt, was die Sonne bei klarem Himmel in dieser Höhe liefert.
  // So zählt auch die flache Wintersonne. Unter 40 W/m² zählt nichts
  const klar = ms => {
    const h = sun(ms).el;
    return h > 0 ? 1080 * Math.pow(Math.sin(h * RAD), 1.25) : 0;
  };

  const sonnenzeit = (h, id) =>
    verlauf(h, id).then(l => {
      const u = einheit(h.states[id]),
        mal = u === 'lx' ? 1 / 125 : u === 'klx' ? 8 : u === 'kW/m²' ? 1000 : 1,
        von = heuteAb() / 1000;
      let n = 0;
      l.forEach((z, i) => {
        if (parseFloat(z.s) * mal >= Math.max(40, klar(z.lu * 1000) / 3))
          n += Math.max(0, (i + 1 < l.length ? l[i + 1].lu : Date.now() / 1000) - Math.max(von, z.lu));
      });
      return n / 3600;
    });

  function leseRegen(h) {
    const id = app.C.rain_entity,
      s = h.states[id];
    if (!s) return null;
    const tagesWert = /daily|today|heute|tag|24h/i.test(id + (s.attributes.friendly_name || '')),
      v = messwert(h, id);
    const heute = tagesWert ? (v == null ? null : v * zoll(h, id)) : nachladen(h, 'regen', id, regenHeute);
    return heute == null ? null : { stand: Math.min(1, heute / VOLL), heute };
  }

  function leseWind(h) {
    const id =
        app.C.wind_entity ||
        (D.wetter && app.C.weather_entity && h.states[app.C.weather_entity].attributes.wind_speed != null
          ? app.C.weather_entity
          : ''),
      s = h.states[id],
      v = s ? messwert(h, id) : null;
    D.windQuelle = id;
    return v == null ? null : v * (TEMPO[/^weather\./.test(id) ? s.attributes.wind_speed_unit : einheit(s)] || 1);
  }

  function leseSonne(h) {
    // die Einheit entscheidet: Leistung, Ertrag, Sonnenstunden oder Strahlung
    const id = app.C.solar_entity,
      s = h.states[id],
      e = h.states[app.C.solar_yield_entity],
      u = s ? einheit(s) : '',
      v = s ? messwert(h, id) : null;
    const kwh = (t, i) => {
      const w = t && ENERGIE[einheit(t)] ? messwert(h, i) : null;
      return w == null ? null : w * ENERGIE[einheit(t)];
    };
    const ertrag = e ? kwh(e, app.C.solar_yield_entity) : kwh(s, id);
    if (LEISTUNG[u]) {
      const w = v == null ? null : Math.max(0, v * LEISTUNG[u]);
      return w == null && ertrag == null
        ? null
        : { watt: w, ertrag, spitze: Math.max(100, nachladen(h, 'spitze', id, spitze) || 800, w || 0) };
    }
    if (!s || ENERGIE[u]) return ertrag == null ? null : { watt: null, ertrag };
    const n = u === 'h' ? v : u === 'min' ? (v == null ? null : v / 60) : nachladen(h, 'sonne', id, sonnenzeit);
    return n == null ? null : { stunden: n };
  }

  function leseTemp(h) {
    const id = app.C.temperature_entity,
      s = h.states[id],
      v = s ? messwert(h, id) : null;
    if (v == null) return null;
    const m = nachladen(h, 'temp', id, spanne) || [v, v],
      u = einheit(s);
    return { jetzt: inC(v, u), min: inC(Math.min(m[0], v), u), max: inC(Math.max(m[1], v), u) };
  }

  function leseWerte() {
    const h = app.H;
    if (!h || app.probe) return;
    const w = h.states[app.C.weather_entity],
      alt = JSON.stringify([D.wetter, D.schild, !!D.regen]);
    if (w && UNKLAR.indexOf(w.state) < 0) {
      const a = w.attributes;
      app.fahrenheit = a.temperature_unit ? a.temperature_unit === '°F' : h.config.unit_system.temperature === '°F';
      D.wetter = {
        lage: w.state,
        temp: a.temperature != null ? Math.round(a.temperature) + ' ' + (app.fahrenheit ? '°F' : '°C') : '',
        name: app.TX.lagen[w.state] || w.state,
        grad: a.temperature == null ? null : inC(a.temperature, app.fahrenheit ? '°F' : ''),
      };
    } else {
      D.wetter = null;
      app.fahrenheit = h.config.unit_system.temperature === '°F';
    }
    merkeSchnee();
    D.regen = leseRegen(h);
    D.windkmh = leseWind(h);
    D.sonne = leseSonne(h);
    D.temp = leseTemp(h);
    app.leseWarnung(h);
    app.leseTafeln(h);
    app.setzeTonnen(app.leseTonnen(h));
    D.ampel = app.leseAmpel(h);
    D.schild =
      app.C.sign_content === 'entity' && h.states[app.C.sign_entity]
        ? [zustand(h, app.C.sign_entity), nameVon(h, app.C.sign_entity)]
        : null;
    if (JSON.stringify([D.wetter, D.schild, !!D.regen]) !== alt) app.skyKey = '';
    app.dirty = true;
  }

  Object.assign(app, { ausC, leseWerte });
}

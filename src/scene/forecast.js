// Vorhersage für die Kalenderköpfe
import { tag0, abs } from './util.js';

const BILD = {
  'clear-night': '🌙',
  sunny: '☀️',
  partlycloudy: '⛅',
  cloudy: '☁️',
  fog: '🌫️',
  rainy: '🌧️',
  pouring: '🌧️',
  lightning: '🌩️',
  'lightning-rainy': '⛈️',
  snowy: '🌨️',
  'snowy-rainy': '🌨️',
  hail: '🌨️',
  windy: '💨',
  'windy-variant': '💨',
  exceptional: '⚠️',
};

function tageAusStunden(l) {
  // Dienste ohne Tageswerte: je Tag Höchst- und Tiefstwert und die Lage am Mittag
  const t = {};
  l.forEach(f => {
    const d = new Date(f.datetime),
      k = +tag0(d),
      x = t[k] || (t[k] = { datetime: d, temperature: -999, templow: 999, nah: 99 });
    if (f.temperature == null) return;
    x.temperature = Math.max(x.temperature, f.temperature);
    x.templow = Math.min(x.templow, f.templow != null ? f.templow : f.temperature);
    const n = abs(d.getHours() - 13);
    if (n < x.nah) {
      x.nah = n;
      x.condition = f.condition;
    }
  });
  return Object.keys(t)
    .map(k => t[k])
    .filter(x => x.temperature > -999);
}

export function addForecast(app) {
  const { D, zeigeKalender } = app;

  function setzeVorhersage(liste) {
    D.tage = {};
    liste.forEach(f => {
      const t = f.temperature,
        u = f.templow;
      if (t == null) return;
      D.tage[+tag0(new Date(f.datetime))] =
        (BILD[f.condition] || '') + ' ' + Math.round(t) + '°' + (u != null ? '/' + Math.round(u) + '°' : '');
    });
  }

  function ladeVorhersage(h) {
    const id = app.C.weather_entity,
      s = h.states[id];
    if (!s) {
      D.tage = {};
      return;
    }
    const kann = s.attributes.supported_features,
      art = kann == null || kann & 1 ? 'daily' : kann & 2 ? 'hourly' : 'twice_daily';
    h.callWS({
      type: 'call_service',
      domain: 'weather',
      service: 'get_forecasts',
      service_data: { type: art },
      target: { entity_id: id },
      return_response: true,
    })
      .then(a => {
        const v = a && a.response && a.response[id];
        if (id !== app.C.weather_entity || !v || !v.forecast) return;
        setzeVorhersage(art === 'daily' ? v.forecast : tageAusStunden(v.forecast));
        zeigeKalender();
      })
      .catch(() => {});
  }

  Object.assign(app, { setzeVorhersage, ladeVorhersage });
}

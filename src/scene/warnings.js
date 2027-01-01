// Wetterwarnungen aus Sensoren oder direkt vom Deutschen Wetterdienst
import { plus, tag0, hoechstens } from './util.js';
import { UNKLAR } from './data.js';

const MEISTE = 30; // mehr Warnungen auf einmal werden nicht gelesen
const STUFE = { minor: 1, moderate: 2, severe: 3, extreme: 4 };

export function addWarnings(app) {
  const { leseWerte, D, hhmm } = app;

  // Wetterwarnungen: Sensoren der Integrationen DWD und Meteoalarm, auf Wunsch der DWD online über Bright Sky
  function ladeWarnungen(h) {
    if (Date.now() - app.netzZeit < 600000) return;
    app.netzZeit = Date.now();
    fetch(
      'https://api.brightsky.dev/alerts?lat=' + h.config.latitude.toFixed(2) + '&lon=' + h.config.longitude.toFixed(2),
      { credentials: 'omit', referrerPolicy: 'no-referrer' },
    )
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(j => {
        app.netz = (j.alerts || [])
          .slice(0, MEISTE)
          .filter(a => a.status !== 'test' && a.response_type !== 'allclear')
          .map(a => ({
            name: (app.deutsch ? a.event_de || a.headline_de : a.event_en || a.headline_en) || '',
            stufe: STUFE[a.severity] || 1,
            von: new Date(a.onset || a.effective),
            bis: a.expires ? new Date(a.expires) : plus(new Date(), 1),
            text: hoechstens(
              (app.deutsch ? [a.description_de, a.instruction_de] : [a.description_en, a.instruction_en])
                .filter(Boolean)
                .join('\n\n'),
              5000,
            ),
          }));
        leseWerte();
      })
      .catch(() => {});
  }

  function leseWarnung(h) {
    const alle = [];
    [].concat(app.C.warning_entities || []).forEach(id => {
      const s = h.states[id];
      if (!s || UNKLAR.indexOf(s.state) >= 0) return;
      const a = s.attributes;
      for (let i = 1; i <= Math.min(MEISTE, a.warning_count || 0); i++)
        if (a['warning_' + i + '_name'])
          alle.push({
            name: a['warning_' + i + '_name'],
            stufe: +a['warning_' + i + '_level'] || 1,
            von: new Date(a['warning_' + i + '_start']),
            bis: new Date(a['warning_' + i + '_end']),
            id,
          });
      if (a.warning_count == null && s.state === 'on')
        alle.push({
          name: a.event || a.headline || a.friendly_name || id,
          stufe: Math.max(1, (parseInt(a.awareness_level) || 2) - 1),
          von: new Date(a.onset || a.effective || s.last_changed),
          bis: a.expires ? new Date(a.expires) : plus(new Date(), 1),
          id,
        });
    });
    if (app.C.dwd_online) {
      ladeWarnungen(h);
      alle.push.apply(alle, app.netz);
    }
    zeigeWarnung(alle);
  }

  function zeigeWarnung(alle) {
    const now = new Date(),
      gesehen = {};
    alle = alle
      .filter(w => {
        w.name = hoechstens(w.name, 200);
        const k = w.name.toLowerCase() + +w.von;
        if (!(w.bis > now) || gesehen[k]) return false;
        gesehen[k] = 1;
        return true;
      })
      .sort((a, b) => b.stufe - a.stufe || a.von - b.von);
    const w = alle[0];
    if (!w) {
      D.warnung = null;
      return;
    }
    const heute = tag0(now),
      tag = d => (+tag0(d) === +heute ? '' : d.toLocaleDateString(app.LG, { weekday: 'short' }).replace('.', '') + ' ');
    D.warnung = {
      stufe: w.stufe,
      id: w.id,
      von: w.von,
      bis: w.bis,
      text: w.text,
      titel: w.name.toLowerCase().replace(/(^|[\s-])([a-zäöü])/g, (m, a, b) => a + b.toUpperCase()),
      wann:
        (w.von <= now
          ? app.TX.bis + ' ' + tag(w.bis) + hhmm(w.bis)
          : +tag0(w.von) === +tag0(w.bis)
            ? tag(w.von) + hhmm(w.von) + '–' + hhmm(w.bis)
            : app.TX.ab + ' ' + tag(w.von) + hhmm(w.von)) + (alle.length > 1 ? ' (+' + (alle.length - 1) + ')' : ''),
    };
  }

  Object.assign(app, { leseWarnung });
}

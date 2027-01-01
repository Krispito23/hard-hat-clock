// Termine: Symbole, Farben, Titel
import { zeit, klartext, hoechstens } from './util.js';
import { PLUGINS, versuche } from './core.js';

export const GRUND = '#90a4ae';

export const ICONS = [
  [/biotonne|bioabfall|organic waste|compost/i, '🌱'],
  [/^papier|paper bin|recycling/i, '📦'],
  [/gelbe tonne|gelber sack/i, '♻️'],
  [/restmüll|restabfall|schwarze tonne|trash|garbage/i, '🗑️'],
  [/kino|\bfsk\s?\d|cinema|movie/i, '🍿'],
  [/feuerwehr|gerätehaus|fire brigade/i, '🚒'],
  [/friseur|frisör|haare|haircut|hairdresser/i, '💇'],
  [/zahnarzt|zahnärzt|kieferortho|zahnreinigung|dentist/i, '🦷'],
  [/tierarzt|tierärzt|katze|kater|\bvet\b|\bcat\b/i, '🐾'],
  [/augenarzt|augenärzt|optiker|brille|optician/i, '👓'],
  [/impf|blutabnahme|vaccin/i, '💉'],
  [/physio|massage/i, '💆'],
  [/arzt|ärzt|praxis|klinik|krankenhaus|doctor|hospital/i, '🩺'],
  [/geburtstag|birthday/i, '🎂'],
  [/weihnacht|heiligabend|christmas/i, '🎄'],
  [/silvester|neujahr|new year/i, '🎆'],
  [/urlaub|ferien|holiday|vacation/i, '🏖️'],
  [/ausflug|wandern|hiking|\btrip\b/i, '🎒'],
  [/flug|flieg|flight/i, '✈️'],
  [/bahnhof|\bhbf\b|→|➔|➝|➞|⟶|\bzug\b|\bice\b|\btrain\b/i, '🚆'],
  [/geocach/i, '🧭'],
  [/seminar|lehrgang|fortbildung|workshop/i, '🎓'],
  [/schule|elternabend|zeugnis|klassen|school/i, '🏫'],
  [/tüv|werkstatt|reifen|inspektion|garage/i, '🚗'],
  [/handwerker|monteur|schornstein|reparatur|plumber|repair/i, '🔧'],
  [/bundesliga|fußball|training|\bsport|turnier|football|soccer/i, '⚽'],
  [/konzert|theater|concert/i, '🎵'],
  [/restaurant|\bessen|grillen|dinner|lunch|barbecue|\bbbq\b/i, '🍽️'],
  [/party|hochzeit|feier(?!tag|abend)|wedding/i, '🎉'],
];

export function addEvents(app) {
  // liefert nichts, wenn ein Termin kein lesbares Datum hat. Die übrigen erscheinen trotzdem
  function termin(e, kal) {
    if (!e || !e.start) return null;
    const a = e.start.dateTime || e.start.date || e.start,
      b = (e.end && (e.end.dateTime || e.end.date)) || e.end || a;
    const name = hoechstens(String(e.summary || app.TX.termin).trim(), 300),
      icon = /geburtstag|birthday/i.test(kal.entity || '') ? '🎂' : (ICONS.find(r => r[0].test(name)) || [])[1] || '';
    const t = {
      name,
      icon,
      leute: [kal.name],
      von: zeit(a),
      bis: zeit(b),
      ganz: /^\d{4}-\d\d-\d\d$/.test(a),
      location: klartext(e.location),
      description: klartext(e.description),
    };
    PLUGINS().forEach(p => {
      if (p.event) versuche('event', () => p.event(t, e, kal, app.C));
    });
    return isNaN(t.von) || isNaN(t.bis) ? null : t;
  }

  const farbeVon = x => app.FARBEN[x] || GRUND;
  Object.assign(app, { termin, farbeVon });
}

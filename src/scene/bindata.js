// Abholtage der Mülltonnen aus Sensoren oder Kalendern
import { tag0, zeit, heuteAb, plus, hoechstens } from './util.js';
import { nameVon } from './signdata.js';

// Tonnen
const TONNENFARBE = {
  yellow: ['#5a6470', '#ffd21f'],
  black: ['#4a525d', '#2c323b'],
  brown: ['#7a5230', '#5d3d22'],
  blue: ['#2f6fc0', '#1f4f90'],
  green: ['#3f7f4a', '#2b5c34'],
  red: ['#b0392f', '#7f2620'],
  orange: ['#4a525d', '#ff8a3c'],
};

function tageBis(s) {
  // versteht „in 3 days“, „morgen“, Zahlen und Datumsangaben
  const a = s.attributes,
    t = String(s.state),
    n = a.daysTo != null ? a.daysTo : a.days_to != null ? a.days_to : null;
  if (n != null && !isNaN(n)) return +n;
  let m = /^(\d{4}-\d\d-\d\d)/.exec(t);
  if (m) return Math.round((tag0(/T\d/.test(t) ? new Date(t) : zeit(m[1])) - heuteAb()) / 86400000);
  m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);
  if (m) return Math.round((new Date(+m[3], m[2] - 1, +m[1]) - heuteAb()) / 86400000);
  m = /(\d+)\s*(day|tag)/i.exec(t) || /^(\d+)$/.exec(t);
  if (m) return +m[1];
  return /today|heute/i.test(t) ? 0 : /tomorrow|morgen/i.test(t) ? 1 : 999;
}

// Mülltermine aus Kalendern, zum Beispiel von Waste Collection Schedule oder aus einer ICS-Datei.
// Mit Stichwort je Tonne, ohne eigene Tonnen werden die üblichen Bezeichnungen erkannt
const MUELL = [
  [
    /bio|organi[cq]|kompost|food(?! and bev)|garden|compost|lebensmittelabf|speiserest|küchenabf|grün(schnitt|gut|abf)|gartenabf|gft|groente|etensrest|voedselrest|keukenafval|tuinafval|déchets (verts|alimentaires)/i,
    'brown',
    'bio',
  ],
  [/papier|pappe|paper|cardboard|kartonage|blaue tonne/i, 'blue', 'papier'],
  [
    /gelb|wertstoff|leichtverpack|verpackung|recycl|plasti[ckq]|packaging|kartons\b|cartons\b|emballage|briques|bac jaune|\bpmd\b/i,
    'yellow',
    'gelb',
  ],
  [
    /rest(müll|muell|abfall|tonne|afval)|hausmüll|(schwarze|graue) tonne|residual|general|refuse|rubbish|trash|garbage|ordures|déchets résiduels/i,
    'black',
    'rest',
  ],
  [/glas|\bverre\b/i, 'green', 'glas'],
];

export function addBindata(app) {
  const { D, leseWerte } = app;

  const vorlauf = () => {
    const n = parseInt(app.C.bin_days, 10);
    return n >= 0 ? Math.min(14, n) : 5;
  };

  function setzeTonnen(l) {
    // l: [{name,color,tage}]. Ab bin_days Tage vorher bis mittags am Abholtag, die nächste Abholung zuerst
    const h = new Date().getHours(),
      da = l.filter(t => (t.tage > 0 && t.tage <= vorlauf()) || (t.tage === 0 && h < 12)),
      jetzt = da
        .map((t, i) => [t, i])
        .sort((a, b) => a[0].tage - b[0].tage || a[1] - b[1])
        .map(x => x[0]);
    D.tonnen = jetzt.map(t => {
      const f = TONNENFARBE[t.color] || TONNENFARBE.black;
      return { farbe: f[0], deckel: f[1], id: t.id, name: t.name, tage: t.tage };
    });
    D.tonnenTage = jetzt.length ? jetzt[0].tage : -1;
  }

  let muellLauf = 0;

  function ladeMuell(h) {
    const l = [].concat(app.C.bin_calendars || []).filter(Boolean),
      lauf = ++muellLauf;
    if (!l.length) {
      app.muell = [];
      return;
    }
    const von = heuteAb(),
      q = '?start=' + encodeURIComponent(von.toISOString()) + '&end=' + encodeURIComponent(plus(von, 15).toISOString());
    Promise.all(
      l.map(id =>
        h.callApi('GET', 'calendars/' + id + q).then(
          x =>
            x
              .filter(e => e && e.start)
              .map(e => ({
                name: hoechstens(e.summary, 300),
                tag: tag0(zeit(e.start.dateTime || e.start.date || e.start)),
                id,
              })),
          () => null,
        ),
      ),
    ).then(x => {
      if (lauf !== muellLauf || x.every(z => !z)) return; // nicht erreichbar: letzten Stand behalten
      app.muell = [].concat.apply([], x.filter(Boolean));
      leseWerte();
    });
  }

  function leseTonnen(h) {
    const heute = heuteAb(),
      ab = new Date().getHours() < 12 ? 0 : 1,
      l = []; // ab mittags zählt die nächste Abholung
    const naechste = passt =>
      app.muell
        .filter(e => passt(e.name))
        .map(e => ({ tage: Math.round((e.tag - heute) / 86400000), id: e.id }))
        .filter(e => e.tage >= ab)
        .sort((a, b) => a.tage - b.tage)[0];
    const eigene = (app.C.bins || []).filter(b => b && (b.entity || b.keyword || b.name));
    eigene.forEach(b => {
      if (b.entity) {
        if (h.states[b.entity])
          l.push({
            name: b.name || nameVon(h, b.entity),
            color: b.color,
            tage: tageBis(h.states[b.entity]),
            id: b.entity,
          });
        return;
      }
      const w = String(b.keyword || b.name)
          .toLowerCase()
          .split(',')
          .map(x => x.trim())
          .filter(Boolean),
        n = naechste(t => w.some(x => t.toLowerCase().indexOf(x) >= 0));
      if (n) l.push({ name: b.name || b.keyword, color: b.color, ...n });
    });
    if (!eigene.length)
      MUELL.forEach(m => {
        const n = naechste(t => m[0].test(t));
        if (n) l.push({ name: app.TX.tonnen[m[2]], color: m[1], ...n });
      });
    return l;
  }

  Object.assign(app, { vorlauf, setzeTonnen, ladeMuell, leseTonnen });
}

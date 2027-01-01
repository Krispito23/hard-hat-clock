// Beispielwerte für Vorschau und demo: true
import { two, plus, heuteAb } from './util.js';
import { ICONS } from './events.js';

export function addDemo(app) {
  const { D, merkeSchnee, zeigeKalender, vorlauf, setzeTonnen, setzeVorhersage, tafel } = app;

  function beispiel() {
    const h = heuteAb();
    D.wetter = { lage: 'partlycloudy', temp: '12 °C', name: app.TX.lagen.partlycloudy, grad: 12 };
    D.regen = { stand: 0.42, heute: 8.4 };
    D.windkmh = 22;
    D.sonne = { watt: 420, ertrag: 2.1, spitze: 800 };
    D.temp = { jetzt: 12, min: 6, max: 14 };
    D.schild = null;
    D.windQuelle = null;
    D.ampel = { id: null, text: '640 ppm', stufe: 2 };
    D.tafeln = [
      [25, '#3ddc6b', tafel({ icon: '🔋', gross: '78 %', klein: app.TX.akku })],
      [
        25,
        '#59c8ff',
        tafel({ icon: '🏠', gross: '21,5 °C'.replace(',', app.deutsch ? ',' : '.'), klein: app.TX.wohnen }),
      ],
    ];
    D.warnung = null;
    setzeTonnen([{ name: app.TX.papier, color: 'blue', tage: Math.max(1, Math.min(2, vorlauf())) }]);
    setzeVorhersage(
      ['partlycloudy', 'sunny', 'cloudy', 'rainy', 'sunny', 'fog', 'cloudy', 'rainy'].map((c, k) => ({
        datetime: plus(h, k),
        condition: c,
        temperature: 14 - k,
        templow: 6 - k,
      })),
    );
    const T = (d, a, b, s, wer, location, description) => ({
      name: s,
      location,
      description,
      icon: (ICONS.find(r => r[0].test(s)) || [])[1] || '',
      leute: [wer],
      von: new Date(+plus(h, d) + a * 36e5),
      bis: new Date(+plus(h, d) + b * 36e5),
      ganz: b - a >= 24,
    });
    app.FARBEN = { Anna: '#ff6c92', Ben: '#1e88e5', Mia: '#8bc34a' };
    app.termine = app.TX.beispiele.map(b => T.apply(0, b));
    app.geladen = true;
    app.kalInfo = app.TX.demo;
    if (!app.C.banner_text && !app.E.banner.text) {
      const d = plus(h, 12);
      app.E.banner = {
        text: app.TX.urlaub,
        datum: d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()),
      };
    }
    merkeSchnee();
    app.skyKey = '';
    app.dirty = true;
    zeigeKalender();
  }

  Object.assign(app, { beispiel });
}

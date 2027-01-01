// Mülltonnen mit ihren Schildern auf der Plattform
import { plus, heuteAb } from './util.js';
import { FONT, INK } from './canvas.js';

const kurz = (q, eng) =>
  / \+ /.test(q) ? (eng ? q.replace(/restmüll/gi, 'Rest') : q).replace(/ ?tonne| bin\b/gi, '') : q; // mehrere Tonnen teilen sich eine Zeile

export function addBins(app) {
  const { D, wide, turm, shell, unit, box } = app;

  const tagName = n => {
    // heute und morgen in Worten, bis sechs Tage vorher der Wochentag, der ist dann eindeutig
    if (n < 2) return n ? app.TX.morgen : app.TX.heute;
    if (n > 6) return app.TX.inTagen(n);
    const t = plus(heuteAb(), n).toLocaleDateString(app.LG, { weekday: 'long' });
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  // Wo Tonnen und Schilder stehen, in Einheiten der Szene. Jeder Abholtag bekommt sein eigenes Schild, es erscheinen so viele Tage, wie Platz haben
  let planMerk = ['', null];

  function tonnenPlan() {
    if (!D.tonnen.length) return null;
    const key = [
      +heuteAb(),
      app.extra,
      app.S,
      app.W,
      app.LG,
      shell(),
      D.tonnen.map(t => t.name + t.tage + t.farbe),
    ].join();
    if (planMerk[0] === key) return planMerk[1];
    const k = unit() / app.S,
      big = wide(),
      eng = turm() && !big,
      rand = big || turm(),
      re = 320 + app.extra - 4,
      eins = big ? 1e9 : rand ? 320 + 2 * app.extra - 8 : 80 + app.extra - 4,
      mehr = big ? re - (shell() ? 300 : 238) : k > 1.6 ? re - 302 : (re + app.extra) * 0.47 + 12; // Platz für einen oder mehrere Tage
    let tage = [];
    D.tonnen.forEach(t => {
      const l = tage[tage.length - 1];
      if (l && l.n === t.tage) l.tonnen.push(t);
      else tage.push({ n: t.tage, tonnen: [t] });
    });
    app.g.save();
    app.g.font = '700 ' + 8 * unit() + 'px ' + FONT;
    const messen = viele =>
      tage.forEach(d => {
        const namen = d.tonnen.map(t => t.name).join(' + '),
          n = d.tonnen.length;
        d.text =
          big && !viele && n < 2
            ? [tagName(d.n) + ': ' + namen]
            : [tagName(d.n), kurz(namen, viele || (n > 2 && !rand))];
        if (!big && n > 2 && (app.g.measureText(d.text[1]).width * 0.75) / app.S > (viele ? mehr : eins))
          d.text[1] = n + (app.deutsch ? ' Tonnen' : ' bins'); // zu lang fürs Handy
        d.w = Math.max(...d.text.map(t => app.g.measureText(t).width)) / app.S + 7 * k;
        d.min = Math.max(d.w * 0.74, n * 22 - 2);
      });
    const luft = 4 * k,
      summe = m => tage.reduce((a, d) => a + d[m], 0) + luft * (tage.length - 1);
    messen(tage.length > 1);
    while (tage.length > 1 && summe('min') > mehr) tage.pop();
    if (tage.length < 2) messen(false);
    app.g.restore();
    const platz = tage.length > 1 ? mehr : eins,
      zu = summe('w') - platz;
    if (zu > 0) {
      const m = summe('min'),
        v = tage.length > 1 ? Math.max(0, (platz - m) / (platz + zu - m)) : 0;
      tage.forEach(d => {
        d.w = tage.length > 1 ? d.min + (d.w - d.min) * v : platz;
      });
    }
    // Schilder nebeneinander, die Tonnen stehen mittig darunter
    const B = summe('w'),
      n = D.tonnen.length,
      mitte = big
        ? 322 + app.extra * 0.36
        : tage.length > 1
          ? re - B / 2
          : (eng
              ? Math.min(318 + app.extra * 0.5 - n * 11, 316 + app.extra - n * 22)
              : n > 2
                ? 312 - n * 22
                : 284 - n * 22) +
            n * 11 -
            2;
    let l = Math.min(re - (big && tage.length === 2 ? 16 : 0) - B, mitte - B / 2);
    if (tage.length > 1) l = Math.max(l, re - platz);
    else if (!rand) l = Math.max(239, l);
    tage.forEach(d => {
      d.l = l;
      const m = d.tonnen.length * 22 - 4;
      d.x = Math.min(tage.length > 1 ? l + d.w / 2 - m / 2 : mitte - m / 2, re - m - 1);
      l += d.w + luft;
    });
    return (planMerk = [key, { tage, zeilen: tage[0].text.length }])[1];
  }

  function bin(x, c, lid) {
    box(x - 1, 199, 20, 24, INK);
    box(x, 204, 18, 18, c);
    box(x + 3, 207, 2, 12, 'rgba(255,255,255,.22)');
    box(x + 8, 207, 2, 12, 'rgba(255,255,255,.22)');
    box(x + 13, 207, 2, 12, 'rgba(255,255,255,.22)');
    box(x - 1.5, 200, 21, 4, lid);
    box(x + 2, 198, 14, 2.5, lid);
    box(x + 1, 220, 4, 4, INK);
    box(x + 13, 220, 4, 4, INK);
  }

  Object.assign(app, { tonnenPlan, bin });
}

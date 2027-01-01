// Auf der Plattform: Ampel, Regentonne, Solarpanel, Thermometer und ihre Schildchen
import { INK, FONT } from './canvas.js';
import { mix, blend } from './util.js';

const LAMPEN = [
  ['#ff4b3a', '#5a2320', 'rgba(255,75,58,.28)', '#ff8a7a'],
  ['#ffcf3a', '#574a1e', 'rgba(255,207,58,.28)', '#ffd23f'],
  ['#4be07a', '#1f4a30', 'rgba(75,224,122,.28)', '#7be39a'],
];

const ROHR = '#9fb0c0',
  ROHR2 = '#6d7d8d';

export function addPlatform(app) {
  const {
    box,
    kopie,
    unit,
    label,
    path,
    disc,
    sun,
    skyTime,
    line,
    D,
    komma,
    wert,
    wide,
    wand,
    orte,
    schmal,
    isTall,
    craneX,
    zielE,
    ziel,
    nass,
    lage,
    worker,
  } = app;

  function sensorAmpel() {
    const a = D.ampel;
    if (!a || !wide()) return;
    const x = 232;
    box(x - 1.4, 203, 2.8, 21, INK);
    box(x - 0.7, 203, 1.4, 21, '#8a95a1');
    box(x - 5, 222, 10, 2.4, INK);
    box(x - 5.6, 184, 11.2, 28, INK);
    box(x - 4.8, 184.8, 9.6, 26.4, '#2b3440');
    LAMPEN.forEach((f, k) => {
      const y = 189.4 + k * 8.6;
      if (k === a.stufe) disc(x, y, 8, f[2]);
      disc(x, y, 3.5, k === a.stufe ? f[0] : f[1]);
      box(x - 4.4, 185 + k * 8.6, 8.8, 1.2, INK);
    });
    zielE(a.id, x - 7, 184, 14, 40);
    schildchen(a.text, 219, 170.5, a.stufe < 0 ? '#dfe6ee' : LAMPEN[a.stufe][3], 'links', 0.9, a.id);
  }

  // ---------- Regentonne: zeigt den Regen von heute ----------
  function rohrbogen() {
    // kurzer Bogen vom Fallrohr an der Hauswand in die Tonne, läuft hinter den Schildern
    if (!D.regen || !app.TURM) return;
    const o = orte(),
      x = o.t;
    const a = o.links ? wand() + 0.2 : x - 1.6,
      b = o.links ? x + 1.6 : wand() - 0.2;
    box(a - 0.8, 182.2, b - a + 1.6, 4.8, INK);
    box(x - 2.4, 182.2, 4.8, 7, INK);
    box(a, 183, b - a, 3.2, ROHR);
    box(a, 185.2, b - a, 1, ROHR2);
    box(x - 1.6, 184, 3.2, 4.4, ROHR);
    box(x - 2, 186.8, 4, 1.8, ROHR2);
  }

  function tonne(x, oben, fx, fy, fh, voll) {
    // alles, was sich nicht bewegt
    // Runde Tonne: Zeile für Zeile, in der Mitte am breitesten
    const breit = y => 10.2 + 2.6 * (1 - Math.pow((y - 209) / 15, 2));
    for (let y = oben; y < 224; y += 1.5) {
      const w = breit(y + 0.75);
      box(x - w - 1.2, y - 0.2, 2 * w + 2.4, 1.9, INK);
    }
    for (let y = oben; y < 223.5; y += 1.5) {
      const w = breit(y + 0.75);
      box(x - w, y, 2 * w, 1.55, '#9a6536');
      box(x - w, y, w * 0.3, 1.55, '#7d4f29');
      box(x + w * 0.62, y, w * 0.38, 1.55, '#7d4f29');
      box(x - w * 0.52, y, w * 0.16, 1.55, '#b57b45');
      [-0.72, -0.36, 0.36, 0.72].forEach(k => box(x + k * w - 0.3, y, 0.6, 1.55, '#5d3a1e'));
    }
    [197.5, 203, 214.5, 219.5].forEach(y => {
      const w = breit(y + 1);
      box(x - w - 0.4, y, 2 * w + 0.8, 2, '#5a6672');
      box(x - w - 0.4, y, 2 * w + 0.8, 0.7, '#93a2b1');
    });
    // Rand und Wasserfläche
    box(x - 11.6, oben - 2.4, 23.2, 3, INK);
    box(x - 10.8, oben - 1.8, 21.6, 1.9, voll ? '#4aa8ea' : '#33200f');
    // Sichtfenster mit Wasserstand
    box(fx - 1.1, fy - 1.1, 9, fh + 2.2, INK);
    box(fx, fy, 6.8, fh, '#13263a');
  }

  function fass() {
    const r = D.regen;
    if (!r) return;
    const o = orte(),
      x = o.t,
      oben = 194,
      t = app.calm ? 0 : Date.now(),
      v = r.heute < 0.1 ? 0 : Math.max(0.07, Math.min(1, r.stand)),
      leer = !v,
      giesst = nass() && !app.calm;
    const fx = x - 3.4,
      fy = 200,
      fh = 19,
      h = fh * v;
    kopie('tonne', v > 0.85, x - 15, oben - 4, 30, 36, () => tonne(x, oben, fx, fy, fh, v > 0.85));
    if (!leer) {
      box(fx, fy + fh - h, 6.8, h, '#2f8fd8');
      box(fx, fy + fh - h, 6.8, Math.min(h, 1.2), '#a9e2ff');
      for (let i = 0; i < 2; i++) {
        const q = (t / 2600 + i / 2) % 1;
        if (h > 4) box(fx + 1.6 + i * 2.6, fy + fh - 1.4 - q * (h - 2.6), 1, 1, 'rgba(200,238,255,.7)');
      }
    }
    for (let i = 1; i < 4; i++)
      box(fx + (i === 2 ? 3.6 : 4.8), fy + fh - (i * fh) / 4, i === 2 ? 3.2 : 2, 0.7, 'rgba(255,255,255,.8)');
    box(fx + 0.7, fy + 1, 0.9, fh - 2, 'rgba(255,255,255,.3)');
    if (v > 0.7) {
      const b = Math.sin(t / 800) * 0.4,
        e = x + 4.5 + Math.sin(t / 5200) * 2.4;
      box(e - 3, oben - 4.6 + b, 6, 3, '#ffd21f');
      box(e + 0.6, oben - 7.6 + b, 3, 3.4, '#ffd21f');
      box(e + 3.4, oben - 6.2 + b, 1.6, 1.1, '#ff7a2e');
      box(e + 2.2, oben - 6.9 + b, 0.8, 0.8, INK);
    }
    if (giesst) {
      // aus dem Rohr läuft es in die Tonne, ist sie voll, läuft sie über
      box(x - 0.9, 188.4, 1.8, oben - 189.4, '#7cc8f5');
      for (let i = 0; i < 3; i++) {
        const q = (t / 260 + i / 3) % 1;
        box(x - 1.3 + i * 0.9, 188.4 + q * (oben - 190.6), 0.9, 2, '#d6f1ff');
      }
      for (let i = 0; i < 4; i++) {
        const q = (t / 420 + i / 4) % 1;
        box(x + (i % 2 ? 1 : -1) * (1 + q * 5), oben - 2 - Math.sin(q * Math.PI) * 3.4, 1, 1, '#bfe8ff');
      }
      if (v >= 1)
        for (let i = 0; i < 4; i++) {
          const q = (t / 900 + i / 4) % 1;
          box(i % 2 ? x + 13.4 : x - 14.8, oben + q * 28, 1.4, 3, '#7cc8f5');
        }
    }
  }

  function schildchen(s, x, y, farbe, anker, klein, was) {
    // kleines Schild, gibt linke und rechte Kante zurück
    const u = Math.min(unit(), 1.35 * app.S) * (klein || 1),
      f = 7.6 * u;
    app.g.font = '700 ' + f + 'px ' + FONT;
    const b = app.g.measureText(s).width + 6 * u,
      m = app.ox + x * app.S,
      X = anker === 'links' ? m : anker === 'rechts' ? m - b : m - b / 2,
      Y = app.oy + y * app.S;
    app.g.fillStyle = INK;
    app.g.fillRect(X - u, Y - u, b + 2 * u, 12 * u);
    app.g.fillStyle = farbe;
    app.g.fillRect(X, Y, b, 10 * u);
    label(s, X + b / 2, Y + 7.8 * u, f, INK, 'center', 700);
    ziel(was, X, Y, b, 10 * u);
    return [(X - u - app.ox) / app.S, (X + b + u - app.ox) / app.S];
  }

  function fallrohr() {
    // läuft an der Hauswand herunter, hinter den Ziffern
    if (!D.regen || !app.TURM) return;
    const x = app.TURM.eng ? wand() - 3.4 : wand() + 0.2,
      a = app.TURM.dach + 1;
    box(x - 0.8, a - 0.8, 4.8, 190 - a, INK);
    box(x, a, 3.2, 189 - a, ROHR);
    box(app.TURM.eng ? x : x + 2.2, a, 1, 189 - a, ROHR2);
    for (let y = a + 9; y < 180; y += 22) box(x - 1, y, 5.2, 1.6, ROHR2);
  }

  // Solarpanel: am Tag die Leistung, abends der Ertrag des Tages. Ohne Leistungssensor die Sonnenstunden
  const abends = s => s.el <= 0 || (s.u > 0 && D.sonne.watt < 1);
  const zeigtErtrag = () => D.sonne.ertrag != null && (D.sonne.watt == null || abends(sun(skyTime())));

  const sonnenQuelle = () =>
    D.sonne.ertrag != null && app.C.solar_yield_entity && zeigtErtrag()
      ? app.C.solar_yield_entity
      : app.C.solar_entity || app.C.solar_yield_entity;

  function sonnenText() {
    const s = D.sonne;
    return (
      '☀ ' +
      (s.stunden != null
        ? komma(s.stunden) + ' h'
        : zeigtErtrag()
          ? komma(s.ertrag) + ' kWh'
          : s.watt >= 1000
            ? komma(s.watt / 1000) + ' kW'
            : Math.round(s.watt) + ' W')
    );
  }

  function werteSchilder() {
    if (D.sonne != null) zielE(wert(sonnenQuelle()), orte().s - 19, 192, 38, 32);
    if (D.regen) zielE(wert(app.C.rain_entity), orte().t - 14, 190, 28, 34);
    const o = orte();
    let ende = o.links ? 0 : 233;
    if (!o.links && app.tonnenLinks < ende + 3) ende = app.tonnenLinks - 3;
    if (D.regen && D.regen.heute >= 0.1) {
      const e = schildchen(
        komma(D.regen.heute) + ' mm',
        o.links ? wand() + 5.4 : ende,
        170.5,
        '#a9e2ff',
        o.links ? 'links' : 'rechts',
        1,
        wert(app.C.rain_entity),
      );
      ende = e[0] - 2;
    }
    if (D.sonne != null)
      schildchen(
        sonnenText(),
        o.links ? (D.ampel && wide() ? 216 : o.s) : Math.min(o.s + 18, ende),
        170.5,
        '#ffe27a',
        o.links && !(D.ampel && wide()) ? '' : 'rechts',
        1,
        wert(sonnenQuelle()),
      );
  }

  function solar() {
    if (D.sonne == null) return;
    const x = orte().s,
      t = app.calm ? 0 : Date.now(),
      s = sun(skyTime()),
      tag = s.el > 0,
      schnee = D.schnee && !app.lapse,
      sonnig = tag && /sunny|partly/.test(lage());
    const kraft =
      D.sonne.watt == null || app.lapse || app.mode || app.probe
        ? null
        : Math.min(1, Math.max(0, D.sonne.watt / D.sonne.spitze)); // wie viel das Panel gerade liefert
    const scheint = tag && (kraft == null ? sonnig : kraft > 0.12),
      hell = !tag ? 0 : kraft == null ? (sonnig ? 0.8 : 0.3) : 0.15 + 0.85 * Math.sqrt(kraft);
    const cy = 203,
      dreh = tag && !schnee ? s.u : 0,
      wi = dreh * 0.42,
      co = Math.cos(wi),
      si = Math.sin(wi),
      P = (a, b) => [x + a * co - b * si, cy + a * si + b * co],
      feld = (a, b, c, d, f) => {
        path([P(a, b), P(c, b), P(c, d), P(a, d)]);
        app.g.fillStyle = f;
        app.g.fill();
      };
    box(x - 1.8, 205, 3.6, 19, INK);
    box(x - 1, 205, 2, 19, '#8a95a1');
    box(x - 7, 221.5, 14, 2.5, INK);
    box(x - 6, 222, 12, 1.4, '#8a95a1');
    feld(-18, -10, 18, 10, INK);
    feld(-17, -9, 17, 9, '#c3ced8');
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++)
        feld(
          -16 + i * 8.1,
          -8 + j * 8.2,
          -8.6 + i * 8.1,
          -0.6 + j * 8.2,
          tag ? blend([30, 62, 116], (i + j) % 2 ? [45, 108, 214] : [58, 126, 232], hell) : '#1a2f5c',
        );
    if (scheint && !schnee) {
      // feste Spiegelung, sie wandert nur mit der Drehung des Panels
      const m = -dreh * 13;
      app.g.save();
      path([P(-17, -9), P(17, -9), P(17, 9), P(-17, 9)]);
      app.g.clip();
      [
        [-4, 5, 0.42],
        [4.5, 1.8, 0.3],
      ].forEach(q => {
        const a = m + q[0];
        path([P(a + 3, -9), P(a + 3 + q[1], -9), P(a - 6 + q[1], 9), P(a - 6, 9)]);
        app.g.fillStyle = 'rgba(255,255,255,' + q[2] + ')';
        app.g.fill();
      });
      app.g.restore();
    }
    if (schnee) {
      // jemand fegt das Panel frei, danach schneit es wieder zu
      const p = t % 26000,
        fegt = p < 9000 && !app.calm,
        frei = fegt ? p / 9000 : Math.max(0, 1 - (p - 12000) / 14000),
        a = fegt ? mix(-17, 17, frei) : -17,
        d = fegt ? 3.6 : 3.6 * (1 - frei);
      if (fegt) {
        box(x + a, cy - 12.5, 17 - a, 4.5, '#f6fbff');
        for (let i = 0; i < 5; i++) {
          const q = (t / 500 + i / 5) % 1;
          box(x + a + q * 9, cy - 12 - Math.sin(q * 3.1) * 5 + q * 14, 1.4, 1.4, '#fff');
        }
      } else if (d > 0.2) box(x - 17, cy - 9 - d, 34, d + 1.4, '#f6fbff');
      const k = fegt ? Math.sin(t / 110) * 2 : 0,
        wx = x - 29,
        hx = fegt ? x + a - 1 : wx + 9;
      worker({
        x: wx,
        feet: 224,
        dir: 1,
        step: 0,
        reach: 0,
        onGround: true,
        hands: fegt
          ? [
              [2, -14],
              [8, -17],
            ]
          : [
              [-7, -12],
              [9, -14],
            ],
      });
      app.g.strokeStyle = '#b98a55';
      if (fegt) {
        line(wx + 3, 212, hx + k, cy - 10, 1.4);
        box(hx + k - 1, cy - 14, 3.4, 5, '#d9a441');
      } else {
        line(wx + 9, 224, wx + 9, 199, 1.4);
        box(wx + 6.5, 219, 5, 5, '#d9a441');
      }
    }
  }

  function thermometer() {
    // hängt am Kranmast, kleine Schilder zeigen Höchst- und Tiefstwert
    if (!D.temp || app.C.temperature_minmax === false) return;
    const w = { grad: D.temp.jetzt },
      m = [D.temp.min, D.temp.max];
    const x = craneX() + 0.2,
      hoch = isTall(),
      oben = hoch ? 4 : 82,
      h = hoch ? 48 : 84,
      rechts = hoch,
      platz = hoch || app.extra + craneX() >= 26;
    const lo = Math.min(-15, m[0] - 3),
      hi = Math.max(40, m[1] + 3),
      Y = v => oben + (h * (hi - v)) / (hi - lo),
      c = w.grad <= 0 ? '#59b8ff' : w.grad < 25 ? '#ff5a4a' : '#ff3a2a';
    box(x - 4.4, oben - 4, 8.8, h + 14, INK);
    box(x - 3.4, oben - 3, 6.8, h + 12, '#f4f1e6');
    box(x - 1.5, oben - 1.4, 3, h + 3, '#c9d2da');
    box(x - 1, Y(w.grad), 2, oben + h + 3 - Y(w.grad), c);
    disc(x, oben + h + 4.6, 3, c);
    for (let v = Math.ceil(lo / 10) * 10; v <= hi; v += 10) box(x + 1.8, Y(v) - 0.3, 1.6, 0.7, v ? '#5d6874' : INK);
    zielE(wert(app.C.temperature_entity), x - 5, oben - 4, 10, h + 15);
    const u = Math.min(unit(), 1.35 * app.S) / app.S;
    let a = Y(m[1]),
      b = Y(m[0]);
    const d = 12.6 * u - (b - a);
    if (d > 0) {
      a -= d / 2;
      b += d / 2;
    }
    const unten = schmal() && D.tafeln.length + (D.warnung ? 1 : 0) > 2;
    let ende = x + 4; // Handy hochkant mit zwei Reihen Schildern: Werte unter die Ziffern
    [
      [m[1], a, '#ff8a7a', '▲'],
      [m[0], b, '#8fd0ff', '▼'],
    ].forEach(z => {
      const y = Y(z[0]);
      box(x - 4.4, y - 0.6, 8.8, 1.2, z[2]);
      if (unten) {
        ende = schildchen(
          z[3] + Math.round(app.ausC(z[0])) + '°',
          ende + 2.5,
          170.5,
          z[2],
          'links',
          1,
          wert(app.C.temperature_entity),
        )[1];
        return;
      }
      if (platz)
        schildchen(
          z[3] + Math.round(app.ausC(z[0])) + '°',
          rechts ? x + 6.4 : x - 6.4,
          z[1] - 5 * u,
          z[2],
          rechts ? 'links' : 'rechts',
          rechts ? 1 : 0.88,
          wert(app.C.temperature_entity),
        );
    });
  }

  Object.assign(app, { sensorAmpel, rohrbogen, fass, fallrohr, werteSchilder, solar, thermometer });
}

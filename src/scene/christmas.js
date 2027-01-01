// Weihnachten: Baum auf dem Kranausleger, Adventskerzen, Adventskalender im Hochhaus
import { tag0, ramp, mix } from './util.js';
import { DEEP } from './layout.js';
import { INK } from './canvas.js';

// Der Baum steht vom 1. Advent bis zum 6. Januar. Er lässt sich in den Einstellungen abschalten.
const advent1 = j => new Date(j, 11, 24 - new Date(j, 11, 24).getDay() - 21);

export const kerzenAn = d => {
  const a = advent1(d.getFullYear());
  return d.getMonth() < 10 || d < a || (d.getMonth() === 11 && d.getDate() > 26)
    ? 0
    : Math.min(4, 1 + Math.floor((tag0(d) - a + 7200000) / 604800000));
};

const BAUMAUF = 16500,
  BAUMAB = 15000;

export const seilHoehe = (p, rest) =>
  p < 3200 ? mix(rest, DEEP, ramp(p, 1400, 3100)) : mix(DEEP, rest, ramp(p, 3200, 7600));

const LICHTER = [
  [-2, -21],
  [2.5, -18.5],
  [-3.5, -15.5],
  [0.5, -14],
  [4.5, -11.5],
  [-1.5, -10.5],
  [-6, -7.5],
  [2, -7.5],
  [6.5, -5],
  [-3.5, -4.8],
];

export function addChristmas(app) {
  const { aus, active, box, disc, worker, craneX, craneY, baumX, turm } = app;
  const festtag = T => new Date(Date.now() < app.festBis ? app.festTest : T);

  function baumLage(T) {
    // da: steht er? auf/ab: Millisekunden seit Beginn von Aufbau oder Abbau
    const d = festtag(T),
      a = advent1(d.getFullYear()),
      ende = new Date(d.getFullYear(), 0, 6),
      heute = +tag0(d);
    const seit = h => d - new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 5, 15);
    let auf = active('baumauf'),
      ab = active('baumab'),
      da = d >= a || tag0(d) <= ende;
    if (!app.E.baum && Date.now() >= app.festBis && auf < 0 && ab < 0) return { da: false, auf, ab };
    if (auf < 0 && ab < 0 && !app.calm && !aus('baumauf')) {
      if (heute === +a) {
        const s = seit(10);
        if (s < 0) da = false;
        else if (s < BAUMAUF) auf = s;
      }
      if (heute === +ende) {
        const s = seit(18);
        if (s >= BAUMAB) da = false;
        else if (s >= 0) ab = s;
      }
    }
    return { da, auf, ab };
  }

  function tannenbaum(x, feet, an) {
    const reihen = [1, 2, 3, 4, 5, 3, 4.5, 6, 7, 5, 6.5, 8, 9];
    box(x - 2, feet - 4, 4, 4, '#5d3d20');
    for (const rand of [1, 0])
      reihen.forEach((w, i) =>
        box(
          x - w - rand,
          feet - 23 + i * 1.5 - rand,
          2 * (w + rand),
          1.55 + 2 * rand,
          rand ? INK : i === 4 || i === 8 || i === 12 ? '#1c6b3a' : '#2c9150',
        ),
      );
    const t = app.calm ? 0 : Math.floor(Date.now() / 650);
    LICHTER.forEach((l, i) => {
      const hell = an && (t + i) % 3 !== 0,
        c = ['#ff5a4a', '#ffd23f', '#59c8ff', '#ff8af0'][i % 4];
      if (hell) {
        app.g.globalAlpha = 0.28;
        box(x + l[0] - 1.9, feet + l[1] - 1.4, 3.8, 3.8, c);
        app.g.globalAlpha = 1;
      }
      box(x + l[0] - 0.9, feet + l[1] - 0.4, 1.8, 1.8, hell ? c : an ? '#8a7a4a' : '#4b5a50');
    });
    if (an) {
      app.g.globalAlpha = 0.22;
      disc(x, feet - 25, 6, '#ffe27a');
      app.g.globalAlpha = 1;
    }
    box(x - 0.8, feet - 28, 1.6, 6, '#ffd23f');
    box(x - 3, feet - 26, 6, 1.8, '#ffd23f');
  }

  function baum(T) {
    const b = baumLage(T);
    if (!b.da && b.auf < 0 && b.ab < 0) return;
    const x = baumX(),
      oben = craneY() - 6,
      start = craneX() + 8;
    const kerl = (px, geht, dir, p, hoch) =>
      worker({
        x: px,
        feet: oben,
        dir,
        step: geht ? (Math.floor(p / 150) % 2 ? 1 : -1) : 0,
        reach: 0,
        onGround: true,
        hands: hoch,
      });
    if (b.auf >= 0) {
      const p = b.auf,
        rest = craneY() + 11,
        y = seilHoehe(p, rest);
      const feet = p < 7600 ? y + 31 : mix(rest + 31, oben, ramp(p, 7800, 9200));
      if (p > 3100) {
        app.g.save();
        app.g.beginPath();
        app.g.rect(0, 0, app.W, Math.round(app.oy + 225 * app.S));
        app.g.clip();
        tannenbaum(x, feet, p > 10400 && (p > 11200 || Math.floor(p / 130) % 2 === 0));
        app.g.restore();
      }
      app.g.globalAlpha = ramp(p, 1200, 1600) - ramp(p, 16000, 16500);
      [-1, 1].forEach(s => {
        // zwei Leute kommen über den Ausleger, stellen ihn auf und gehen zurück
        const ziel = x + s * 16,
          hin = Math.min(1, Math.max(0, (p - 1600) / 5400)),
          weg = Math.max(0, p - 12900) / 3600,
          px = mix(mix(start + (s > 0 ? 16 : 0), ziel, hin), start + (s > 0 ? 16 : 0), weg);
        const jubel = p > 10400 && p < 12900,
          z = (Math.floor(p / 200) % 2) * 2;
        kerl(
          px,
          hin < 1 || weg > 0,
          weg > 0 ? -1 : hin < 1 ? 1 : -s,
          p,
          p > 7600 && p < 9400
            ? [
                [-s > 0 ? 7 : -9, -9],
                [-s > 0 ? 9 : -7, -9],
              ]
            : jubel
              ? [
                  [-8, -25 - z],
                  [8, -27 + z],
                ]
              : null,
        );
      });
      app.g.globalAlpha = 1;
    } else if (b.ab >= 0) {
      const p = b.ab,
        hin = Math.min(1, p / 4600),
        weg = Math.max(0, Math.min(1, (p - 6600) / 6400)),
        bx = mix(x, start + 16, weg),
        blass = 1 - ramp(p, 13400, 14600);
      app.g.globalAlpha = blass;
      tannenbaum(bx, oben - (weg > 0 ? 3 : 0), p < 5200);
      app.g.globalAlpha = Math.min(ramp(p, 0, 400), blass);
      [-1, 1].forEach(s =>
        kerl(
          mix(start + 16 + s * 13, x + s * 13, hin) + bx - x,
          hin < 1 || (weg > 0 && weg < 1),
          weg > 0 ? -1 : hin < 1 ? 1 : -s,
          p,
          p > 5400
            ? s < 0
              ? [
                  [-3, -13],
                  [9, -13],
                ]
              : [
                  [-9, -13],
                  [3, -13],
                ]
            : null,
        ),
      );
      app.g.globalAlpha = 1;
    } else tannenbaum(x, oben, true);
  }

  function kerzen(T) {
    // jeden Adventssonntag brennt eine mehr, bis zum zweiten Feiertag
    const n = app.E.deko || Date.now() < app.festBis ? kerzenAn(festtag(T)) : 0;
    if (!n) return;
    for (let i = 0; i < 4; i++) {
      const x = turm() ? 144 + i * 9.6 : 115 + i * 10,
        h = i < n ? 21 - (n - i) * 2 : 21,
        y = 224 - h,
        f = app.calm ? 0 : Math.sin(Date.now() / 170 + i * 2.3) * 0.5 + Math.sin(Date.now() / 67 + i) * 0.3;
      box(x - 4.6, y - 1, 9.2, h + 1, INK);
      box(x - 3.6, y, 7.2, h, '#d8342c');
      box(x - 3.6, y, 2, h, '#f0594c');
      box(x - 3.6, y, 7.2, 1.6, '#ff8d7d');
      box(x + 1.4, y + 1.6, 1.4, 3.4, '#ff8d7d');
      box(x - 0.5, y - 3, 1, 3, INK);
      box(x - 6, 222, 12, 2, '#c9a23c');
      if (i < n) {
        disc(x, y - 6, 10, 'rgba(255,200,90,.13)');
        disc(x, y - 6, 6, 'rgba(255,210,110,.2)');
        box(x - 1.8 + f * 0.4, y - 6.5, 3.6, 4, '#ff9a2e');
        box(x - 1.2 + f * 0.7, y - 8.6, 2.4, 3, '#ffc23f');
        box(x - 0.5 + f, y - 10 - Math.abs(f), 1.1, 2, '#ffe9a0');
        box(x - 0.8, y - 5.4, 1.6, 2.4, '#fff3c4');
      }
    }
  }

  Object.assign(app, { festtag, baumLage, baum, kerzen });
}

// Wetter am Himmel: Wolken, Regen, Schnee, Blitz. Dazu Windsack und Schneemann
import { mix, hash } from './util.js';
import { INK, YEL, ORA } from './canvas.js';

export const DICHT = {
  partlycloudy: 0.12,
  cloudy: 0.55,
  fog: 0.6,
  rainy: 0.65,
  pouring: 0.85,
  lightning: 0.75,
  'lightning-rainy': 0.85,
  snowy: 0.5,
  'snowy-rainy': 0.6,
  hail: 0.75,
  windy: 0.15,
  'windy-variant': 0.5,
};

export function addWeather(app) {
  const { D, box, gruppe, turm } = app;
  const lage = () => (D.wetter && !app.lapse ? D.wetter.lage : '');
  const grad = () => (D.wetter && !app.lapse && D.wetter.grad != null && !nass() && app.pal.el > 0 ? D.wetter.grad : 0);
  const nass = () => /rainy|pouring|hail/.test(lage());

  function weather() {
    const c = lage();
    if (!c) return;
    const now = app.calm ? 0 : Date.now(),
      l = -app.extra - 4,
      r = 324 + app.extra,
      top = -app.y0 / app.S - 4,
      span = r - l,
      high = 225 - top;
    if (nass()) {
      const n = Math.round(((/pouring|lightning/.test(c) ? 130 : 70) * span) / 320);
      for (let i = 0; i < n; i++) {
        const v = 0.16 + hash(i + 5) * 0.08,
          y = (hash(i + 900) * high + now * v) % high,
          x = l + ((((hash(i + 300) * span - y * 0.18) % span) + span) % span);
        if (app.schirm && x > app.schirm.l && x < app.schirm.r && top + y > app.schirm.y) {
          // prallt vom Schirm ab
          if (top + y < app.schirm.y + 9)
            box(
              x + (i % 2 ? 2 : -2),
              app.schirm.y + Math.abs(x - (app.schirm.l + app.schirm.r) / 2) * 0.3 - 1.5,
              1.4,
              1,
              'rgba(200,225,245,.8)',
            );
          continue;
        }
        box(x, top + y, 0.9, 6, 'rgba(170,205,240,.55)');
        if (i % 4 === 0) box(l + hash(i + Math.floor(now / 160)) * span, 223.6, 2, 1, 'rgba(200,225,245,.7)');
      }
    }
    if (/snowy/.test(c)) {
      const n = Math.round((90 * span) / 320);
      for (let i = 0; i < n; i++) {
        const v = 0.012 + hash(i + 5) * 0.014,
          y = (hash(i + 900) * high + now * v) % high,
          x = l + ((((hash(i + 300) * span + Math.sin(now / 1400 + i) * 5) % span) + span) % span),
          z = 1 + hash(i) * 1.3;
        box(x, top + y, z, z, 'rgba(255,255,255,.9)');
      }
      box(l, 223.4, span, 2, '#f4f9ff');
      for (let x = Math.floor(l / 9) * 9; x < r; x += 9) box(x, 222.6, 3 + hash(x + 999) * 4, 1, '#f4f9ff');
    }
    if (c === 'fog') box(l, top, span, high, 'rgba(215,224,234,.16)');
    if (c === 'fog')
      for (let i = 0; i < 7; i++) {
        const y = mix(60, 215, i / 6),
          d = ((now / 160 + hash(i) * 300) % (span + 200)) - 200;
        box(l + d, y - 4, 190, 8, 'rgba(225,232,240,.13)');
      }
    if (/lightning/.test(c) && !app.calm) {
      const k = Math.floor(now / 7000),
        p = (now % 7000) - hash(k) * 5000;
      if (p > 0 && p < 260) {
        if (p < 90 || p > 150) box(l, top, span, high, 'rgba(225,235,255,.22)');
        let x = mix(l + 30, r - 30, hash(k + 3)),
          y = top;
        for (let i = 0; y < 185; i++) {
          const nx = x + (hash(k * 9 + i) - 0.5) * 22,
            ny = y + 14 + hash(k * 7 + i) * 10;
          app.g.strokeStyle = '#fffbe0';
          app.line(x, y, nx, ny, 1.8);
          x = nx;
          y = ny;
        }
      }
    }
  }

  // ---------- Schneemann: baut sich bei Schnee auf und bleibt stehen, solange es kalt bleibt ----------
  let schneeZeit = 0;

  function merkeSchnee() {
    const w = D.wetter,
      jetzt = Date.now();
    if (w && /snowy/.test(w.lage)) schneeZeit = jetzt;
    D.schnee = !!schneeZeit && !!w && jetzt - schneeZeit < 172800000 && (/snowy/.test(w.lage) || w.grad <= 2);
  }

  function schneemann() {
    if (D.schnee && !app.lapse) {
      const x = turm() ? 126 : 97;
      gruppe(0.8, x, 224, x, 224, schneeBild);
    }
  }

  function schneeBild() {
    const x = turm() ? 126 : 97,
      ball = (y, R) => {
        app.disc(x, y, R + 1, INK);
        app.disc(x, y, R, '#f6fbff');
        app.disc(x - R * 0.25, y - R * 0.25, R * 0.55, '#ffffff');
      };
    app.g.strokeStyle = '#5d3d20';
    app.line(x - 7, 208, x - 15, 201, 1.3);
    app.line(x - 13, 203, x - 16, 204, 1);
    app.line(x + 7, 208, x + 15, 200, 1.3);
    app.line(x + 13, 202, x + 16, 203, 1);
    ball(215, 8);
    ball(205, 6.2);
    ball(196.5, 4.8);
    box(x - 5, 199.5, 10, 2.4, '#e2483d');
    box(x + 2, 201, 2.6, 6, '#e2483d');
    box(x - 2.4, 194.5, 1.3, 1.5, INK);
    box(x + 1.2, 194.5, 1.3, 1.5, INK);
    box(x, 196.5, 5, 1.4, '#ff7a2e');
    box(x - 0.7, 205, 1.4, 1.4, INK);
    box(x - 0.7, 209, 1.4, 1.4, INK);
    box(x - 0.7, 214, 1.4, 1.4, INK);
    box(x - 6, 191, 12, 1.6, INK);
    box(x - 4, 185.5, 8, 6, YEL);
    box(x - 4, 189, 8, 1.6, ORA); // Bauhelm
  }

  Object.assign(app, { lage, grad, nass, weather, merkeSchnee, schneemann });
}

// Schilder am Kran oder auf Pfosten, DWD-Warnung, Schilder der Tonnen
import { abs, ramp } from './util.js';
import { INK, GRAU } from './canvas.js';
import { FENSTERZEIT } from './windows.js';

// Für alles, was groß über den Himmel zieht, machen die Tafeln kurz Platz
const PLATZ = ['ballon', 'fahrrad', 'jagd'];
export const MEHR = 4; // so viele Schilder hängen höchstens gleichzeitig
const WARN = { 1: '#ffd23f', 2: '#ff9a2e', 3: '#ff4b3a', 4: '#b04be0' };

export function addSigns(app) {
  const {
    active,
    rockets,
    box,
    unit,
    label,
    plate,
    D,
    wide,
    schmal,
    isTall,
    craneX,
    craneY,
    ziel,
    zielE,
    windsack,
    tonnenPlan,
    bin,
    schildQuelle,
    schildText,
  } = app;

  let sicht = 1,
    sichtZeit = 0;

  function platzMachen(T) {
    const ziel = PLATZ.some(k => active(k) >= 0) || rockets(T) === 420 ? 0 : 1,
      now = Date.now(),
      d = app.calm ? 1 : Math.min(100, now - sichtZeit) / 700;
    sichtZeit = now;
    sicht = ziel > sicht ? Math.min(ziel, sicht + d) : Math.max(ziel, sicht - d);
    if (sicht !== ziel) app.dirty = true;
  }

  function boards(T) {
    platzMachen(T);
    windsack();
    if (app.TURM) zielE(schildQuelle(), app.TURM.x, app.TURM.y, app.TURM.w, app.TURM.h);
    if (D.windkmh != null)
      zielE(D.windQuelle, craneX() - 3, Math.max(craneY() - (schmal() ? 33 : 39), 3 - app.y0 / app.S) - 3, 28, 18);
    const big = wide(),
      jib = craneY(),
      liste = D.tafeln.slice(0, D.warnung ? MEHR - 1 : MEHR); // eine Warnung verdrängt das letzte Schild
    if (D.warnung) liste.push([25, WARN[D.warnung.stufe] || WARN[1], warnung, D.warnung.id || app.zeigeWarnText]);
    const tippen = (p, a) => {
      if (sicht > 0.5) ziel(p[3], ...a);
    };
    const T2 = !app.TURM && schildText();
    if (T2) {
      // kein Platz für das Hochhaus
      const X = app.ox + 160 * app.S,
        Y = app.oy + (jib - 8) * app.S,
        t = T2[0] + '  ' + T2[1],
        f = 15.4 * app.DPR;
      label(t, X + app.DPR, Y + app.DPR, f, app.pal.shade, 'center', 700, 200 * app.S);
      label(t, X, Y, f, '#fff', 'center', 700, 200 * app.S);
      ziel(schildQuelle(), X - 70 * app.S, Y - f, 140 * app.S, f * 1.3);
    }
    if (sicht > 0 && liste.length) {
      app.g.globalAlpha = sicht;
      if (big) {
        // rechts untereinander auf zwei Pfosten
        const cx = 314 + app.extra / 2,
          oben = 40,
          luft = 5,
          summe = liste.reduce((n, p) => n + p[0], 0),
          u = Math.min(unit(), ((130 - luft * (liste.length - 1)) / summe) * app.S);
        [-30, 28].forEach(d => box(cx + (d * u) / app.S, oben + 4, 3, 221 - oben, '#5d6874'));
        let y = oben;
        liste.forEach(p => {
          const a = plate(cx, y, u, p[1], p[0]);
          p[2](a[0], a[1], u);
          tippen(p, a);
          y += (p[0] * u) / app.S + luft;
        });
      } else {
        // am Kran, höchstens zwei nebeneinander, wenn die Höhe reicht
        const n = liste.length,
          oben = !isTall(),
          luft = 5,
          platz = Math.min(324 + 2 * app.extra, 430),
          start = jib + (schmal() ? 5 : 8),
          frei = oben ? jib - 8 + app.y0 / app.S : 60 - start; // flach: über dem Ausleger, sonst verdecken sie die Ziffern
        const reihen = sp => {
          const r = [];
          for (let i = 0; i < n; i += sp)
            r.push(
              Math.max.apply(
                0,
                liste.slice(i, i + sp).map(p => p[0]),
              ),
            );
          return r;
        };
        const mass = sp => {
          const r = reihen(sp),
            h = r.reduce((x, y) => x + y, 0);
          return Math.min(
            unit() / app.S,
            schmal() ? 1.3 : 9,
            (platz / sp - 7) / 94,
            (Math.max(frei, 30) - luft * (r.length - 1)) / h,
          );
        };
        const sp = n > 2 && mass(n) > mass(2) * 1.05 ? n : 2,
          u = mass(sp) * app.S,
          r = reihen(sp),
          breit = (94 * u) / app.S + 7,
          hoch = r.reduce((x, y) => x + (y * u) / app.S, luft * (r.length - 1));
        const mitte =
            n === 1
              ? [242]
              : sp === 2
                ? [160 - Math.max(82, breit / 2), 160 + Math.max(82, breit / 2)]
                : liste.map((p, i) => 160 + (i - (n - 1) / 2) * breit),
          p = active('fenster');
        let y = oben ? Math.max(2 - app.y0 / app.S, jib - 6 - hoch) : start,
          seil = jib;
        r.forEach((h, z) => {
          liste.slice(z * sp, z * sp + sp).forEach((q, i) => {
            if (schmal() && z && i && p >= 0)
              app.g.globalAlpha = sicht * (1 - ramp(p, 0, 700) + ramp(p, FENSTERZEIT - 700, FENSTERZEIT)); // gibt das Bild im Hochhaus frei
            if (!oben)
              [-34, 34].forEach(d => {
                const x = mitte[i] + (d * u) / app.S,
                  ab = z ? seil + ((liste[i][0] - r[0]) * u) / app.S : jib;
                box(x - 1, ab, 2, y - ab, INK);
                box(x - 0.5, ab, 1, y - ab, '#d8c9a0');
              });
            const e = plate(mitte[i], y, u, q[1], q[0]);
            q[2](e[0], e[1], u);
            if (app.g.globalAlpha > 0.5) tippen(q, e);
            app.g.globalAlpha = sicht;
          });
          y += (h * u) / app.S;
          seil = y;
          y += luft;
        });
      }
      app.g.globalAlpha = 1;
    }
    const alt = app.tonnenRechts;
    app.tonnenLinks = 999;
    app.tonnenRechts = -999;
    app.tonneX = null;
    const q = tonnenPlan();
    if (q) {
      const u = unit(),
        f = 8 * u,
        ho = 1 + 9.8 * q.zeilen,
        Y = app.oy + 192 * app.S - (ho + 2) * u;
      q.tage.forEach(d => {
        d.tonnen.forEach((b, i) => {
          bin(d.x + i * 22, b.farbe, b.deckel);
          zielE(b.id, d.x + i * 22 - 1, 197, 21, 27);
        });
        const X = app.ox + d.l * app.S,
          w = d.w * app.S;
        app.g.fillStyle = INK;
        app.g.fillRect(X - u, Y - u, w + 2 * u, (ho + 2) * u);
        app.g.fillStyle = '#ffd23f';
        app.g.fillRect(X, Y, w, ho * u);
        d.text.forEach((t, i) => label(t, X + w / 2, Y + (8.4 + i * 9.4) * u, f, INK, 'center', 700, w - 4 * u));
        ziel(d.tonnen[0].id, X, Y, w, ho * u);
      });
      const z = q.tage[q.tage.length - 1];
      app.tonnenLinks = q.tage[0].l;
      app.tonnenRechts = z.l + z.w;
      app.tonneX = q.tage[0].x;
    }
    if (abs(alt - app.tonnenRechts) > 1) app.dirty = true; // Erweiterungen richten sich danach
  }

  function warnung(X, Y, u) {
    const w = D.warnung;
    app.g.fillStyle = INK;
    app.g.beginPath();
    app.g.moveTo(X + 12 * u, Y + 4.5 * u);
    app.g.lineTo(X + 22.5 * u, Y + 22 * u);
    app.g.lineTo(X + 1.5 * u, Y + 22 * u);
    app.g.fill();
    app.g.fillStyle = WARN[w.stufe] || WARN[1];
    app.g.beginPath();
    app.g.moveTo(X + 12 * u, Y + 7.8 * u);
    app.g.lineTo(X + 19.8 * u, Y + 20.5 * u);
    app.g.lineTo(X + 4.2 * u, Y + 20.5 * u);
    app.g.fill();
    app.g.fillStyle = INK;
    app.g.fillRect(X + 11 * u, Y + 11.5 * u, 2 * u, 5 * u);
    app.g.fillRect(X + 11 * u, Y + 17.5 * u, 2 * u, 1.8 * u);
    label(w.titel, X + 26 * u, Y + 12.8 * u, 9.5 * u, INK, 'left', 800, 65 * u);
    label(w.wann, X + 26 * u, Y + 21.3 * u, 7.4 * u, GRAU, 'left', 600, 65 * u);
  }

  Object.assign(app, { boards });
}

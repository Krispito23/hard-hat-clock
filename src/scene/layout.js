// Aufteilung: Größe der Karte, Hoch- oder Querformat, Platz für Kran, Hochhaus und alles auf der Plattform
export const DEEP = 262; // Haken unter der Plattform, dort wird die Last gewechselt

export const GX = 160,
  GY = 115;

export function addLayout(app) {
  const { $, mitKalender, cv, back2, vorn } = app;

  function size() {
    const r = (app.DPR = Math.min(window.devicePixelRatio || 1, app.VW > 700 ? 1.5 : 2));
    app.W = back2.width = vorn.width = cv.width = Math.max(1, Math.round(app.VW * r));
    app.HP = back2.height = vorn.height = cv.height = Math.max(1, Math.round(app.VH * r));
    // Szene oben, Kalender unter der Plattform. Ohne Kalender füllt die Szene die ganze Karte
    const k = $('kal');
    k.hidden = !mitKalender() || app.VH < 300;
    const quer = app.W > app.HP * 1.3,
      A = k.hidden ? app.HP : app.HP * (quer ? 0.6 : 0.53);
    app.S = Math.min(app.W / 324, A / (quer ? 237 : 325));
    app.y0 = A - 233 * app.S;
    k.style.top = Math.round((A + 3 * app.S) / r) + 'px';
    app.x0 = (app.W - 320 * app.S) / 2;
    app.extra = Math.ceil(Math.max(0, app.x0 / app.S));
    app.skyKey = '';
    app.dirty = true;
  }

  const wide = () => app.extra >= 68 && !isTall();
  const turm = () => app.extra >= 58 && (isTall() || wide()),
    schmal = () => !turm() && -app.y0 / app.S <= -84;
  const shell = () => app.C.building !== false && !schmal(); // Rohbau: im Hochformat kein Platz
  const isTall = () => -app.y0 / app.S - 4 < -60;
  const craneX = () => (wide() ? 34 - app.extra : app.extra >= 24 ? Math.max(-app.extra * 0.45 - 2, -22) : 8),
    craneY = () => (isTall() ? (schmal() ? Math.max(-66, -app.y0 / app.S + 62) : -66) : 50);
  const craneLen = () => (wide() ? 172 : 312) - craneX();

  // ORT legt fest, wo auf der Plattform was steht. Die Regentonne lehnt immer an der Hauswand.
  const wand = () =>
    app.TURM
      ? app.TURM.eng
        ? app.TURM.x + (7 * app.TURM.w) / 88
        : app.TURM.x + app.TURM.w - (7 * app.TURM.w) / 88
      : 0;

  const polX = () => (turm() ? 39 : 8); // der Polier rückt neben die Tonne

  function orte() {
    const links = app.TURM && !app.TURM.eng,
      q = links ? null : app.tonnenPlan(),
      frei = q ? Math.min(q.tage[0].x - 15.5, q.tage.length > 1 ? q.tage[0].l - 4 : 999) : 999,
      t = links ? wand() + 16 : Math.min(app.TURM ? wand() - 15 : 219, frei); // bei vielen Tonnen rückt die Regentonne zur Seite
    return { t, s: links ? (t + 90 < 32 ? t + 66 : 197) : t - 46, links };
  }

  const baumX = () => (turm() ? 128 : schmal() ? 112 : 285);
  Object.assign(app, { size, wide, turm, schmal, shell, isTall, craneX, craneY, craneLen, wand, polX, orte, baumX });
}

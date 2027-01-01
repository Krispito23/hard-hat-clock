// Hintergrund: Himmel und Stadt werden nur neu gezeichnet, wenn sich etwas ändert
import { ORIGIN, BARS } from './digits.js';
import { mix, hash, blend, fade } from './util.js';
import { palette } from './sky.js';
import { DICHT } from './weather.js';

export function addBackdrop(app) {
  const {
    screen,
    bctx,
    vctx,
    box,
    path,
    sun,
    skyTime,
    disc,
    houses,
    crane,
    wide,
    schmal,
    shell,
    craneX,
    craneY,
    polX,
    hochhaus,
    unterbau,
    tonnenPlan,
    lage,
    rohbau,
  } = app;

  function scenery() {
    const ms = skyTime(),
      now = Date.now(),
      zug = app.still ? 0 : now,
      key = app.lapse
        ? Math.floor(now / 60)
        : app.mode + '/' + Math.floor((now + 7500) / 15000) + '/' + (app.active('fahrrad') >= 0);
    if (key === app.skyKey) return;
    app.skyKey = key;
    // Sehr langsames Wandern schützt das Display vor Einbrennen
    app.ox = app.x0 + Math.round(Math.sin(now / 420000) * 2 * app.S);
    app.oy = app.y0 + Math.round(Math.cos(now / 310000) * 2 * app.S);
    const s = sun(ms);
    const dicht = DICHT[lage()] || 0;
    app.pal = palette(s.el, dicht, s.day ? s.u < 0 : s.u > 0);
    app.pal.el = s.el;
    app.pal.rand = blend([26, 16, 14], app.pal.raw.pit, 0.35);
    app.pal.last = blend([150, 158, 166], app.pal.raw.pit, 0.2 + app.pal.win * 0.4);
    app.pal.dicht = dicht;
    app.pal.star *= Math.max(0, 1 - dicht * 1.6);
    const c = app.pal.raw;
    app.g = bctx;
    const l = -app.x0 / app.S - 4,
      r = 320 + app.x0 / app.S + 4,
      top = -app.y0 / app.S - 4,
      bot = (app.HP - app.y0) / app.S + 4,
      tall = top < -60;
    for (let y = top; y < 225; y += 5) {
      const f = (y - top) / (225 - top);
      box(l, y, r - l, 5.5, f < 0.6 ? blend(c.top, c.mid, f / 0.6) : blend(c.mid, c.low, (f - 0.6) / 0.4));
    }
    box(l, 225, r - l, bot - 225, blend(c.low, c.far, 0.6));
    if (app.pal.star > 0)
      for (let i = 0; i < 150; i++) {
        const x = mix(l, r, hash(i * 3 + 1)),
          y = mix(top, 190, Math.pow(hash(i * 3 + 2), 1.3)),
          z = hash(i * 3 + 3);
        const tw = hash(i * 7 + Math.floor(zug / 15000)) < 0.15 ? 0.4 : 1;
        app.g.globalAlpha = app.pal.star * tw * (0.35 + 0.6 * z);
        box(x, y, z > 0.9 ? 1.5 : 0.9, z > 0.9 ? 1.5 : 0.9, '#fff');
        if (z > 0.96) {
          box(x - 1.5, y + 0.4, 4.5, 0.6, '#fff');
          box(x + 0.4, y - 1.5, 0.6, 4.5, '#fff');
        }
      }
    app.g.globalAlpha = 1;
    const span = r - l + 80,
      viele = 8 + Math.round(dicht * 22);
    for (let i = 0; i < viele; i++) {
      const w = 26 + hash(i + 50) * 26,
        x = l - 60 + (((i / viele) * span + hash(i + 70) * 20 + (zug / 15000) * (0.6 + hash(i + 60) * 0.6)) % span);
      const y = mix(top + 10, tall ? -8 : 60, hash(i + 90));
      box(x, y, w, 2.5, app.pal.cloud);
      box(x + w * 0.3, y + 2.5, w * 0.5, 1.5, app.pal.cloud);
      if (app.pal.puff > 0.05) {
        const q = fade(c.cloud, c.cloud[3] * app.pal.puff);
        box(x + w * 0.15, y - 3, w * 0.6, 3, q);
        box(x + w * 0.3, y - 6, w * 0.28, 3, q);
      }
    }
    // Sonne und Mond stehen im freien Himmel: in flachem Bogen über Kran und Ziffern.
    // Die Bahn ist vereinfacht, die Seite stimmt: links nach dem Aufgang, rechts vor dem Untergang.
    // Die Bahn beginnt rechts von Kranspitze und Windsack.
    // Hochkant über dem Kran und links vom Hochhaus, sonst hängen die Tafeln davor.
    const frei = schmal(),
      cx = mix(craneX() + 44, frei ? 192 : 304 + app.extra, (s.u + 1) / 2),
      cy = frei ? craneY() - 40 : tall ? -5 : 27 - 5 * Math.sqrt(1 - s.u * s.u);
    // Bei Wolken, Regen, Schnee und Nebel sind sie weg.
    app.moon = [cx, cy, dicht >= 0.5];
    if (dicht >= 0.5 || (!s.day && app.active('fahrrad') >= 0));
    else if (s.day) {
      disc(cx, cy, 18, 'rgba(255,236,150,.22)');
      disc(cx, cy, 12, s.el < 4 ? (s.u < 0 ? '#ffd3b0' : '#ffb54a') : '#ffe37a');
    } else {
      const p = ((ms - 947182440000) / 86400000 / 29.530588) % 1,
        k = Math.cos(2 * Math.PI * p);
      disc(cx, cy, 16, 'rgba(255,240,205,.12)');
      disc(cx, cy, 12, blend(c.top, c.mid, 0.9));
      disc(cx, cy, 12, '#ffe6b5', w => (p < 0.5 ? [Math.min(w * k, w * 0.8), w] : [-w, Math.max(-w * k, -w * 0.8)]));
    }
    const dim = blend(c.near, c.pit, 0.55);
    app.g = vctx;
    app.g.clearRect(0, 0, app.W, app.HP);
    houses(11, l, r, 184, 28, bot, app.pal.far, '', app.pal.win * 0.8);
    rohbau(ms, bot);
    if (schmal()) {
      hochhaus(l);
      app.fallrohr();
    } // das Rohr läuft hinter dem Ausleger
    crane(craneX(), craneY(), app.pal.crane, app.pal.win > 0.6);
    if (!schmal()) hochhaus(l);
    // Unter der Plattform: Stadt im Dunst, nach unten dunkler
    houses(907, l, r, 238, 26, bot, app.pal.near, dim, app.pal.win);
    unterbau(bot);
    if (bot > 260) {
      const v = app.g.createLinearGradient(0, app.oy + 250 * app.S, 0, app.HP);
      v.addColorStop(0, fade(c.pit, 0));
      v.addColorStop(1, fade(c.pit, 0.92));
      app.g.fillStyle = v;
      app.g.fillRect(0, app.oy + 250 * app.S, app.W, app.HP);
      for (let x = Math.ceil(l / 48) * 48; x < r; x += 48) box(x, 232, 2, bot - 232, fade(c.plat, 0.16));
    }
    box(l, 225, r - l, 8, app.pal.pit);
    box(l, 225, r - l, 2, app.pal.plat);
    for (let x = Math.floor(l / 16) * 16; x < r; x += 16)
      for (let k = 0; k < 4; k++) box(x + 3 - k, 228 + k, 8, 1, app.pal.stripe);
    // Werkzeugkiste und Leitkegel
    const px = polX() + 5;
    box(px + 22, 217, 14, 8, '#b4502c');
    box(px + 22, 217, 14, 2, '#d8743c');
    box(px + 27, 215, 4, 2, '#7c3520');
    box(px + 28, 220, 2, 2, '#ffd27a');
    const tp = tonnenPlan(),
      bis = tp ? (wide() ? tp.tage[0].x - 8 : -999) : 999; // die Leitkegel machen den Tonnen Platz
    [0, 12, 24].forEach(d => {
      const x = (!shell() ? 269 : Math.max(269, Math.min(304, r - 31))) + d;
      if (x > bis) return;
      box(x - 5, 223, 10, 2, '#c4511f');
      box(x - 3, 219, 6, 4, '#ff7a2e');
      box(x - 2, 217, 4, 2, '#fff');
      box(x - 1, 214, 2, 3, '#ff7a2e');
    });
    // Unbeleuchtete Segmente
    app.g.fillStyle = app.pal.ghost;
    ORIGIN.forEach(o =>
      BARS.forEach(v => {
        path(v.map(p => [o + p[0], 65 + p[1]]));
        app.g.fill();
      }),
    );
    app.g = screen;
  }

  Object.assign(app, { scenery });
}

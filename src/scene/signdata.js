// Werte für Schilder und Ampel
import { UNKLAR, einheit } from './data.js';
import { hoechstens } from './util.js';
import { INK, FONT, GRAU } from './canvas.js';
import { MEHR } from './signs.js';
import { PLUGINS, versuche } from './core.js';

export const zustand = (h, id) => {
  const s = h.states[id];
  if (!s || UNKLAR.indexOf(s.state) >= 0) return '–';
  const t = hoechstens(
    h.formatEntityState ? h.formatEntityState(s) : s.state + (einheit(s) ? ' ' + einheit(s) : ''),
    120,
  );
  return isNaN(s.state) ? t : t.replace(/[.,]0{1,2}(?!\d)/, ''); // 100 % statt 100,0 %
};

// Ausblenden bei: Zustände mit Komma getrennt, so wie angezeigt oder wie in HA gespeichert, bei Zahlen auch < 5 oder > 80
function versteckt(h, s) {
  const e = h.states[s.entity],
    roh = e.state,
    z = [roh, zustand(h, s.entity)].map(x => String(x).trim().toLowerCase());
  return String(s.hide_when == null ? '' : s.hide_when)
    .split(/,(?!\d)/)
    .map(x => x.trim().toLowerCase())
    .filter(Boolean)
    .some(x => {
      const m = /^([<>])\s*(-?\d+(?:[.,]\d+)?)$/.exec(x),
        n = x.replace(',', '.');
      if (m) {
        const v = parseFloat(m[2].replace(',', '.'));
        return roh !== '' && !isNaN(roh) && (m[1] === '<' ? +roh < v : +roh > v);
      }
      return z.indexOf(x) >= 0 || (roh !== '' && !isNaN(roh) && !isNaN(n) && +roh === +n);
    });
}

export const nameVon = (h, id) => {
  const s = h.states[id];
  return hoechstens((s && s.attributes.friendly_name) || id, 120);
};

const grenze = x => {
  const n = parseFloat(String(x == null ? '' : x).replace(',', '.'));
  return isNaN(n) ? null : n;
};

export function addSigndata(app) {
  const { label, D } = app;

  function tafel(o) {
    // allgemeines Schild: Symbol, Wert groß, Name klein
    return (X, Y, u) => {
      const links = o.icon ? 26 : 6;
      if (o.icon) {
        app.g.font = 14 * u + 'px ' + FONT;
        app.g.textAlign = 'center';
        app.g.textBaseline = 'alphabetic';
        app.g.fillStyle = INK;
        app.g.fillText(o.icon, X + 14 * u, Y + 18 * u);
      }
      label(o.gross, X + links * u, Y + 12.8 * u, 10 * u, INK, 'left', 800, (90 - links) * u, 1.15);
      label(o.klein, X + links * u, Y + 21.3 * u, 7.4 * u, GRAU, 'left', 600, (90 - links) * u, 1);
    };
  }

  function leseTafeln(h) {
    const l = [];
    PLUGINS().forEach(p => {
      if (p.boards)
        versuche('boards', () =>
          (p.boards(h, app.API, app.C) || []).forEach(b =>
            l.push([b.height, b.color, (...a) => versuche('sign', () => b.draw(...a)), b.entity]),
          ),
        );
    });
    (app.C.signs || []).forEach(s => {
      if (s && h.states[s.entity] && !versteckt(h, s))
        l.push([
          25,
          s.color || '#59c8ff',
          tafel({ icon: s.icon, gross: zustand(h, s.entity), klein: s.name || nameVon(h, s.entity) }),
          s.entity,
        ]);
    });
    D.tafeln = l.slice(0, MEHR);
  }

  function leseAmpel(h) {
    // liegt Rot unter Gelb, sind kleine Werte schlecht, zum Beispiel bei einem Akku
    const id = app.C.traffic_light_entity,
      s = h.states[id];
    if (!s) return null;
    const v = parseFloat(s.state),
      y = grenze(app.C.traffic_light_yellow),
      r = grenze(app.C.traffic_light_red),
      runter = y != null && r != null && r < y,
      ab = x => x != null && (runter ? v <= x : v >= x);
    return { id, text: zustand(h, id), stufe: isNaN(v) || (y == null && r == null) ? -1 : ab(r) ? 0 : ab(y) ? 1 : 2 };
  }

  Object.assign(app, { tafel, leseTafeln, leseAmpel });
}

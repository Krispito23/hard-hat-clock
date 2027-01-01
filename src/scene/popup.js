// Fenster mit den Einzelheiten zu einem Termin oder einer Warnung
import { el } from './dom.js';
import { tag0, plus } from './util.js';

export function addPopup(app) {
  const { $, D, farbeVon } = app;
  // Kleines Fenster für Termine und Wetterwarnungen
  let vorher = null;

  function fensterAuf(titel, wann, ort, leute, text) {
    const m = $('mehr'),
      k = el('div', 'karte'),
      zu = el('button', 'zu', '✕');
    m.textContent = '';
    k.setAttribute('role', 'dialog');
    k.setAttribute('aria-modal', 'true');
    k.setAttribute('aria-label', titel);
    zu.type = 'button';
    zu.setAttribute('aria-label', app.TX.schliessen);
    zu.onclick = fensterZu;
    k.appendChild(zu);
    k.appendChild(el('strong', 'titel', titel));
    k.appendChild(el('p', 'wann', wann));
    if (ort) k.appendChild(el('p', 'ort', '📍 ' + ort));
    if (leute && leute.length) {
      const p = el('p', 'leute');
      leute.forEach(x => {
        const s = el('span', '', x),
          i = el('i');
        i.style.background = farbeVon(x);
        s.insertBefore(i, s.firstChild);
        p.appendChild(s);
      });
      k.appendChild(p);
    }
    if (text) k.appendChild(el('p', 'text', text));
    m.appendChild(k);
    vorher = app.root.activeElement;
    m.hidden = false;
    zu.focus({ preventScroll: true });
    app.wach();
  }

  function fensterZu() {
    const m = $('mehr');
    if (m.hidden) return;
    m.hidden = true;
    m.textContent = '';
    if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true });
    vorher = null;
  }

  const langerTag = d =>
    d.toLocaleDateString(app.LG, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
    });

  function zeitraum(von, bis, ganz) {
    if (ganz) {
      const e = plus(bis, -1);
      return langerTag(von) + (e > von ? ' – ' + langerTag(e) : '');
    }
    return (
      langerTag(von) +
      ', ' +
      app.hhmm(von) +
      (+bis > +von
        ? +tag0(von) === +tag0(bis)
          ? '\u2060–\u2060' + app.hhmm(bis)
          : ' – ' + langerTag(bis) + ', ' + app.hhmm(bis)
        : '') +
      (app.zwoelf ? '' : app.TX.uhr)
    );
  }

  const zeigeTermin = e =>
    fensterAuf(
      (e.icon ? e.icon + ' ' : '') + e.name,
      zeitraum(e.von, e.bis, e.ganz),
      e.location,
      e.leute,
      e.description,
    );

  function zeigeWarnText() {
    const w = D.warnung;
    if (w) fensterAuf('⚠️ ' + w.titel, zeitraum(w.von, w.bis, false), '', [], w.text);
  }

  Object.assign(app, { fensterZu, zeigeTermin, zeigeWarnText });
}

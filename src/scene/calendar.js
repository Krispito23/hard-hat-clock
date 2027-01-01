// Kalender unter der Plattform: Termine laden und anzeigen
import { two, tag0, plus, heuteAb } from './util.js';
import { el, tippbar } from './dom.js';
import { nameVon } from './signdata.js';

export function addCalendar(app) {
  const { fensterZu, zeigeTermin, $, D, farbeVon, termin } = app;

  const hhmm = d =>
    app.zwoelf
      ? ((d.getHours() + 11) % 12) + 1 + ':' + two(d.getMinutes()) + (d.getHours() < 12 ? ' am' : ' pm')
      : two(d.getHours()) + ':' + two(d.getMinutes());

  let bisTag = 0;

  // Blättern: seite zählt die Tage ab heute. Eine Minute ohne Tippen, dann steht wieder heute da
  let seite = 0,
    weit = 31,
    proSeite = 7;

  function heim() {
    const neu = seite;
    seite = 0;
    weit = 31;
    fensterZu();
    if (neu) blaettern(0);
  }

  function blaettern(n) {
    seite = Math.max(0, Math.min(366, seite + n));
    if (seite + proSeite > weit) {
      weit = seite + proSeite + 31;
      ladeKalender();
    }
    zeigeKalender();
    $('kal').scrollTop = 0;
    wach();
  }

  function wach() {
    clearTimeout(app.ruhig);
    if (seite || !$('mehr').hidden) app.ruhig = setTimeout(heim, 60000);
  }

  $('vor').onclick = () => blaettern(-proSeite);
  $('nach').onclick = () => blaettern(proSeite);
  ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(k => app.root.addEventListener(k, wach, { passive: true }));

  $('mehr').addEventListener('click', e => {
    if (e.target === $('mehr')) fensterZu();
  });

  $('mehr').addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      fensterZu();
    } else if (e.key === 'Tab') e.preventDefault();
  }); // nur ein Knopf

  function zeigeKalender() {
    const box = $('tage'),
      blatt = $('blatt');
    blatt.hidden = $('kal').hidden;
    if (blatt.hidden) return;
    const w = app.VW,
      heute = tag0(new Date()),
      jetzt = new Date(),
      kal = $('kal'),
      flach = w >= 600 && app.VH < 430,
      spalten = w < 600 ? 1 : Math.max(3, Math.min(7, Math.floor(w / (flach ? 195 : 185)))),
      rolle = kal.scrollTop;
    kal.className = w < 600 ? 'schmal' : flach ? 'flach' : ''; // schmal und Handy quer: der ganze Kalender scrollt
    const reihen = spalten < 5 && (flach || (w >= 600 && kal.clientHeight > 400)) ? 2 : 1,
      n = w < 600 ? 7 : Math.min(8, spalten * reihen),
      ab = plus(heute, seite); // hochkant zwei Reihen
    proSeite = n;
    // Pfeile: am Handy hochkant unter den Tagen, sonst links und rechts am Rand
    const platz = w < 600 ? kal : kal.parentNode;
    if (blatt.parentNode !== platz) platz.appendChild(blatt);
    blatt.className = w < 600 ? '' : 'breit';
    blatt.style.top = w < 600 ? '' : kal.style.top;
    $('vor').disabled = !seite;
    $('vor').setAttribute('aria-label', app.TX.zurueck);
    $('nach').setAttribute('aria-label', app.TX.weiter);
    box.style.gridTemplateColumns = 'repeat(' + spalten + ',minmax(0,1fr))';
    box.style.gridAutoRows = w < 600 || flach ? 'auto' : 'minmax(0,1fr)';
    box.textContent = '';
    const an = (e, von, bis) => e.von < bis && (e.bis > von || (+e.bis === +e.von && e.von >= von));
    const punkte = e => {
      const p = el('span', 'wer');
      e.leute.forEach(x => {
        const b = el('b', '', x[0]);
        b.style.background = farbeVon(x);
        b.title = x;
        p.appendChild(b);
      });
      return p;
    };
    const mehr = e => w >= 600 && e.ganz && e.bis > plus(e.von, 1); // mehrtägig: durchgehender Balken
    for (let z = 0; z < n; z += spalten) {
      // Balken einer Kalenderzeile auf Spuren verteilen
      const spuren = [],
        anfang = plus(ab, z),
        schluss = plus(ab, z + spalten);
      app.termine
        .filter(e => mehr(e) && an(e, anfang, schluss))
        .sort((a, b) => a.von - b.von || b.bis - a.bis)
        .forEach(e => {
          let k = 0;
          while (spuren[k] && spuren[k].some(x => x.von < e.bis && e.von < x.bis)) k++;
          (spuren[k] = spuren[k] || []).push(e);
        });
      for (let i = z; i < Math.min(n, z + spalten); i++) {
        const tag = plus(ab, i),
          next = plus(ab, i + 1),
          k = el('section', i + seite ? 'tag' : 'tag heute');
        // Kopf: links Wochentag und Datum, rechts das Wetter. Heute ist an der Farbe zu erkennen
        const kopf = el('h2'),
          links = el('div'),
          breite = w < 600 ? w : (w - 84 - 10 * (spalten - 1)) / spalten;
        links.appendChild(el('strong', '', tag.toLocaleDateString(app.LG, { weekday: 'long' })));
        links.appendChild(
          el('span', '', tag.toLocaleDateString(app.LG, { day: 'numeric', month: breite < 260 ? 'short' : 'long' })),
        );
        kopf.appendChild(links);
        if (D.tage[+tag]) kopf.appendChild(el('b', '', D.tage[+tag]));
        if (breite < 240) kopf.className = 'eng'; // Wochentag über die ganze Breite, Wetter neben dem Datum
        k.appendChild(kopf);
        const da = app.termine.filter(e => an(e, tag, next)).sort((a, b) => b.ganz - a.ganz || a.von - b.von),
          kurz = da.filter(e => !mehr(e));
        if (spuren.length) {
          const bk = el('div', 'balken');
          let letzte = -1;
          spuren.forEach((sp, y) => {
            if (sp.some(e => an(e, tag, next))) letzte = y;
          });
          spuren.slice(0, letzte + 1).forEach(sp => {
            const e = sp.find(x => an(x, tag, next)),
              b = el('div');
            if (e) {
              const start = e.von >= tag,
                ende = e.bis <= next,
                f = farbeVon(e.leute[0]),
                hell = [1, 3, 5].reduce((q, p, m) => q + parseInt(f.substr(p, 2), 16) * [0.3, 0.59, 0.11][m], 0) > 135;
              tippbar(b, () => zeigeTermin(e));
              b.setAttribute('aria-label', e.name);
              b.className = 'an' + (start ? ' start' : '') + (ende ? ' ende' : '');
              b.style.background = f;
              b.style.color = hell ? '#101828' : '#fff';
              if (i === z && !start) b.style.paddingLeft = '12px';
              if (!ende && i === Math.min(n, z + spalten) - 1) b.style.marginRight = '0';
              if (start || i === z) {
                b.appendChild(el('span', '', (e.icon ? e.icon + ' ' : '') + e.name));
                b.appendChild(punkte(e));
              }
            }
            bk.appendChild(b);
          });
          if (letzte >= 0) k.appendChild(bk);
        }
        const liste = el('ul', w < 600 ? '' : da.length < 3 ? 'wenig' : 'viel');
        kurz.forEach(e => {
          const li = el('li', e.ganz ? '' : e.bis < jetzt ? 'vorbei' : e.von <= jetzt ? 'jetzt' : ''),
            t = el('span', 'was');
          t.appendChild(el('strong', '', (e.icon ? e.icon + ' ' : '') + e.name));
          if (!e.ganz)
            t.appendChild(
              el(
                'small',
                '',
                (li.className === 'jetzt' ? app.TX.jetzt + ', ' : '') +
                  (e.von < tag
                    ? app.TX.bis + ' ' + hhmm(e.bis)
                    : hhmm(e.von) + (+e.bis > +e.von && e.bis <= next ? '–' + hhmm(e.bis) : '')),
              ),
            );
          tippbar(li, () => zeigeTermin(e));
          li.appendChild(t);
          li.appendChild(punkte(e));
          liste.appendChild(li);
        });
        if (!da.length)
          liste.appendChild(
            el('li', 'frei', app.geladen && (app.probe || next <= plus(heute, bisTag)) ? app.TX.nichts : app.TX.leer),
          );
        k.appendChild(liste);
        box.appendChild(k);
      }
    }
    $('info').textContent = app.kalInfo;
    $('info').hidden = !app.kalInfo;
    if (rolle) kal.scrollTop = rolle;
  }

  let kalLauf = 0;

  function ladeKalender() {
    const h = app.H;
    if (!h || app.probe) return;
    app.ladeVorhersage(h);
    app.ladeMuell(h);
    const l = (app.C.calendars || []).filter(k => k && k.entity),
      lauf = ++kalLauf;
    if (!l.length) {
      app.termine = [];
      return;
    }
    const von = heuteAb(),
      tage = weit,
      q =
        '?start=' + encodeURIComponent(von.toISOString()) + '&end=' + encodeURIComponent(plus(von, tage).toISOString());
    let fehler = 0;
    Promise.all(
      l.map(k =>
        h
          .callApi('GET', 'calendars/' + k.entity + q)
          .then(x => x.map(e => termin(e, { entity: k.entity, name: k.name || nameVon(h, k.entity) })).filter(Boolean))
          .catch(() => {
            fehler++;
            return [];
          }),
      ),
    ).then(x => {
      if (lauf !== kalLauf) return;
      if (fehler === l.length) {
        app.kalInfo = app.TX.kalWeg;
        zeigeKalender();
        return;
      }
      const da = {};
      app.termine = [].concat.apply([], x).filter(e => {
        // derselbe Termin aus zwei Kalendern erscheint einmal, mit beiden Namen
        if (e.hide) return false;
        const k = e.name + '|' + +e.von + '|' + +e.bis,
          d = da[k];
        if (d) {
          e.leute.forEach(n => {
            if (d.leute.indexOf(n) < 0) d.leute.push(n);
          });
          ['location', 'description'].forEach(n => {
            if (!d[n]) d[n] = e[n];
          });
          return false;
        }
        da[k] = e;
        return true;
      });
      app.geladen = true;
      bisTag = tage;
      app.kalInfo = fehler ? app.TX.kalTeil : '';
      zeigeKalender();
    });
  }

  Object.assign(app, { hhmm, heim, wach, zeigeKalender, ladeKalender });
}

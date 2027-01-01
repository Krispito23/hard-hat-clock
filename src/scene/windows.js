// Bilder und Laufschrift aus den Fenstern des Hochhauses
import { kerzenAn } from './christmas.js';
import { tag0, plus, hash, blend2 } from './util.js';
import { INK } from './canvas.js';

// Jeder Buchstabe besteht aus Spalten, das niedrigste Bit ist die oberste Zeile. Sieben Zeilen hoch.
const SCHRIFT = {
  A: '7e11117e',
  B: '7f494936',
  C: '3e414122',
  D: '7f41413e',
  E: '7f494941',
  F: '7f090901',
  G: '3e415172',
  H: '7f08087f',
  I: '7f',
  J: '2040403f',
  K: '7f081463',
  L: '7f404040',
  M: '7f020c027f',
  N: '7f06187f',
  O: '3e41413e',
  P: '7f090906',
  Q: '3e41617e',
  R: '7f091966',
  S: '26494932',
  T: '01017f0101',
  U: '3f40403f',
  V: '1f60601f',
  W: '3f4038403f',
  X: '631c1c63',
  Y: '0304780403',
  Z: '71494543',
  Ä: '7d12127d',
  Ö: '3d42423d',
  Ü: '3d40403d',
  0: '3e41413e',
  1: '427f40',
  2: '62514946',
  3: '22494936',
  4: '1c127f10',
  5: '27454539',
  6: '3e494932',
  7: '01710d03',
  8: '36494936',
  9: '2649493e',
  '.': '40',
  ':': '24',
  '!': '5f',
  '-': '080808',
  '+': '081c08',
  ' ': '0000',
};

const GLAS = {
  r: '#ff4b3a',
  y: '#ffd84a',
  g: '#3ddc6b',
  b: '#4fb4ff',
  w: '#ffffff',
  p: '#ff8ab0',
  o: '#ff9a3c',
  n: '#b0703a',
};

const BILDER = {
  herz: ['.rr...rr.', 'rrrr.rrrr', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
  stern: ['....y....', '....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '.yyy.yyy.', '.y.....y.'],
  smiley: [
    '..yyyyy..',
    '.yyyyyyy.',
    'yy.yyy.yy',
    'yy.yyy.yy',
    'yyyyyyyyy',
    'yy.yyy.yy',
    'yyy...yyy',
    '.yyyyyyy.',
    '..yyyyy..',
  ],
  baum: [
    '....y....',
    '...ggg...',
    '..ggrgg..',
    '...ggg...',
    '..gbggg..',
    '.gggggyg.',
    '..ggggg..',
    '.grggggg.',
    'ggggbgggg',
    '....n....',
    '....n....',
  ],
  flocke: [
    '....w....',
    '.w..b..w.',
    '..w.w.w..',
    '...bwb...',
    'wbwwwwwbw',
    '...bwb...',
    '..w.w.w..',
    '.w..b..w.',
    '....w....',
  ],
  katze: [
    'o.......o',
    'oo.....oo',
    'ooooooooo',
    'oogoooogo',
    'ooooooooo',
    'oooopoooo',
    'oo.o.o.oo',
    '.oo.o.oo.',
    '..ooooo..',
  ],
  torte: [
    '..y.y.y..',
    '..w.w.w..',
    '..w.w.w..',
    '.ppppppp.',
    '.pwpwpwp.',
    '.nnnnnnn.',
    'ppppppppp',
    'pwpwpwpwp',
    'nnnnnnnnn',
  ],
  tonne: [
    '...ddd...',
    'ddddddddd',
    '.........',
    '.ttttttt.',
    '.t.t.t.t.',
    '.t.t.t.t.',
    '.t.t.t.t.',
    '.t.t.t.t.',
    '.ttttttt.',
    '..w...w..',
  ],
};

BILDER.katze[3] = 'oogooogoo';
export const FENSTERZEIT = 22000;

export function addWindows(app) {
  const { D, festtag, baumLage, zyklus, active, box } = app;

  function fensterListe(T) {
    // [besondere Anlässe, sonst]
    const d = festtag(T),
      h = d.getHours() + d.getMinutes() / 60,
      m = d.getMonth(),
      t = d.getDate(),
      fest = [],
      normal = [],
      heute = tag0(new Date()),
      morgen = plus(heute, 1);
    app.termine.forEach(e => {
      if (!(e.von < morgen && e.bis > heute) || e.icon !== '🎂') return;
      const n = e.name.replace(/\(.*?\)/g, '').trim();
      fest.push({ b: ['torte', 'herz'] }, { t: app.TX.geburtstag(n), c: 'p' });
    });
    const deko = app.E.deko || Date.now() < app.festBis;
    if (deko && m === 11 && t === 6) fest.push({ t: app.TX.nikolaus, c: 'r' });
    if (deko && m === 11 && t >= 24 && t <= 26) fest.push({ t: app.TX.weihnachten, c: 'g' });
    else if (deko && d.getDay() === 0 && kerzenAn(d)) fest.push({ t: app.TX.advent(kerzenAn(d)), c: 'r' });
    if (m === 11 && t >= 28 && (t < 31 || h < 18)) fest.push({ t: app.TX.rutsch, c: 'b' });
    if ((m === 11 && t === 31 && h >= 18) || (m === 0 && t === 1))
      fest.push({ t: app.TX.prost(d.getFullYear() + (m === 11 ? 1 : 0)), c: 'y' });
    if (D.tonnenTage === 1 && h >= 16) fest.push({ b: ['tonne', 'tonne'] });
    normal.push({ b: ['herz', 'smiley'] }, { t: app.TX.gruss(h), c: 'y' }, { b: ['katze', 'stern'] });
    if (m === 11 || m < 2) normal.push({ b: [baumLage(T).da ? 'baum' : 'smiley', 'flocke'] });
    return [fest, normal];
  }

  function fensterWahl(T) {
    const l = fensterListe(T),
      alle = l[0].concat(l[1]);
    if (app.fensterTest >= 0 && app.force && app.force.kind === 'fenster') return alle[app.fensterTest % alle.length];
    const k = Math.floor(app.force && app.force.kind === 'fenster' ? app.force.at / 1000 : zyklus('fenster'));
    return l[0].length && k % 2 === 0 ? l[0][(k >> 1) % l[0].length] : l[1][(l[0].length ? k >> 1 : k) % l[1].length];
  }

  let textSpalten = {};

  function spaltenVon(s) {
    if (!textSpalten[s]) {
      const a = [];
      s.toUpperCase()
        .replace(/ß/g, 'SS')
        .split('')
        .forEach(z => {
          const q = SCHRIFT[z];
          if (!q) return;
          for (let i = 0; i < q.length; i += 2) a.push(parseInt(q.substr(i, 2), 16));
          a.push(0);
        });
      textSpalten = {};
      textSpalten[s] = a;
    }
    return textSpalten[s];
  }

  function fenster(T) {
    if (!app.TURM || app.TURM.sp.length < 9) return;
    const { sp, ze, dunkel, eng } = app.TURM,
      d = festtag(T),
      links = (sp.length - 9) >> 1,
      p = active('fenster');
    // Adventskalender: 24 Fenster, jeden Tag leuchtet eins mehr, das von heute blinkt
    if (
      (app.E.deko || Date.now() < app.festBis) &&
      d.getMonth() === 11 &&
      d.getDate() <= 24 &&
      !eng &&
      ze.length >= 11
    ) {
      const n = d.getDate();
      for (let i = 0; i < 24; i++) {
        const o = (i * 7) % 24,
          x = sp[links + 1 + (o % 4) * 2],
          y = ze[Math.floor(o / 4) * 2],
          auf = i < n,
          blink = i === n - 1 && !app.calm && Math.floor(Date.now() / 600) % 2;
        box(x - 1, y - 1, 5.5, 6, auf ? INK : '#6b5630');
        box(
          x,
          y,
          3.5,
          4,
          !auf ? dunkel : blink ? '#ffffff' : ['#ff5a4a', '#3ddc6b', '#ffd23f', '#59c8ff', '#ff8af0'][i % 5],
        );
      }
    }
    if (p < 0) {
      app.schau = null;
      return;
    }
    if (!app.schau) app.schau = fensterWahl(T);
    const s = app.schau,
      oben = eng ? Math.max(0, ze.length - 9) : 0,
      hoehe = Math.min(ze.length, eng ? 9 : 12) /* hochkant nur der freie Teil unter den Tafeln */,
      an = (c, r) => {
        // Farbe eines Fensters oder leer
        if (s.t) {
          const a = spaltenVon(s.t),
            lang = a.length + 9,
            n = Math.max(1, Math.floor((20 * 5.5) / lang)),
            i = (Math.floor((Math.max(0, p - 1100) * n * lang) / 20300) % lang) - 8 + c,
            z = r - (hoehe > 9 ? 2 : 1);
          return i >= 0 && i < a.length && z >= 0 && z < 7 && (a[i] >> z) & 1 ? GLAS[s.c] : '';
        }
        const zwei = (p - FENSTERZEIT / 2) / 900 > hash(c * 31 + r * 7 + 3) ? 1 : 0,
          name = s.b[zwei],
          bild = BILDER[name],
          z = bild[r - ((hoehe - bild.length) >> 1)],
          f = z && z[c];
        if (!f || f === '.')
          return name === 'smiley' &&
            f === '.' &&
            !app.calm &&
            p % 3000 < 180 &&
            r - ((hoehe - 9) >> 1) === 2 &&
            c > 1 &&
            c < 7
            ? GLAS.y
            : '';
        if (name === 'tonne') {
          const l = D.tonnen.filter(t => t.tage === D.tonnenTage),
            t = l[zwei % Math.max(1, l.length)] || { farbe: '#7a5230', deckel: '#ffd21f' };
          return f === 'w' ? '#c3d0da' : blend2(f === 'd' ? t.deckel : t.farbe);
        }
        if (f === 'y' && name === 'torte' && !app.calm && Math.floor(p / 220 + c) % 3 === 0) return GLAS.o;
        return GLAS[f];
      };
    for (let r = 0; r < hoehe; r++)
      for (let c = 0; c < sp.length; c++) {
        const h = hash(c * 17 + r * 53 + 9);
        if (p < h * 1000 || p > FENSTERZEIT - 1000 + h * 900) continue; // Fenster für Fenster umschalten
        const f = (c >= links && c < links + 9) || s.t ? an(c - links, r) : '',
          x = sp[c],
          y = ze[r + oben];
        box(x - 1, y - 1, 5.5, 6, app.TURM.wand);
        if (f) {
          app.g.globalAlpha = 0.3;
          box(x - 1, y - 1, 5.5, 6, f);
          app.g.globalAlpha = 1;
        }
        box(x - 0.4, y - 0.4, 4.3, 4.8, f || dunkel);
      }
  }

  Object.assign(app, { fensterListe, fenster });
}

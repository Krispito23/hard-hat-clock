// Kleine Helfer: Rechnen, Farben, Tage, Text
export const two = n => (n < 10 ? '0' : '') + n;
export const abs = Math.abs;

export const ramp = (t, a, b) => {
  if (t <= a) return 0;
  if (t >= b) return 1;
  const f = (t - a) / (b - a);
  return f * f * (3 - 2 * f);
};

export const mix = (a, b, f) => a + (b - a) * f;
// Sonnenstand am Standort von Home Assistant. u läuft von -1 (Aufgang) bis 1 (Untergang).
export const RAD = Math.PI / 180;

export const hash = n => {
  let h = Math.imul(n ^ 0x5bd1e995, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};

export const blend = (a, b, f) => 'rgb(' + [0, 1, 2].map(i => Math.round(mix(a[i], b[i], f))) + ')';
export const fade = (c, a) => 'rgba(' + c.slice(0, 3) + ',' + a + ')';

export const blend2 = c =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.min(255, Math.round(parseInt(c.substr(i, 2), 16) * 1.35 + 45))
        .toString(16)
        .padStart(2, '0'),
    )
    .join(''); // dunkle Tonnen aufhellen

export const tag0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// "2026-12-27" ist ein ganzer Tag in Ortszeit, mit Uhrzeit ein fester Zeitpunkt
export const zeit = s =>
  /^\d{4}-\d\d-\d\d$/.test(s) ? new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8)) : new Date(s);

// Google liefert Beschreibungen manchmal als HTML. Daraus wird reiner Text, nichts davon landet als HTML auf der Seite
// Sehr lange Texte aus fremden Quellen werden gekürzt, damit sie die Karte nicht ausbremsen
export const hoechstens = (x, n) => {
  const t = String(x == null ? '' : x);
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
};

export const klartext = x => {
  const t = String(x || '')
    .slice(0, 20000)
    .replace(/\r/g, '');
  return hoechstens(
    (/<[a-z][^<>]*>|&#?\w+;/i.test(t)
      ? new DOMParser().parseFromString(t.replace(/<br\s*\/?>|<\/(p|div|li)>/gi, '\n'), 'text/html').body.textContent
      : t
    )
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
    5000,
  );
};

export const heuteAb = () => tag0(new Date());

// Ziffern: Form und Lage der sieben Segmente, Ziffern zu einer Uhrzeit
import { two } from './util.js';

export const ORIGIN = [18, 82, 186, 250];
const MASK = [0x3f, 6, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 7, 0x7f, 0x6f];

export const CX = [26, 47, 47, 26, 5, 5, 26],
  CY = [73, 94, 136, 157, 136, 94, 115];

// Alle sieben Segmente haben dieselbe Form: ein gerader Balken mit Spitzen an beiden Enden, Mitte bei 0/0.
// Die Mittelpunkte liegen 42 Einheiten auseinander, die Spitze endet bei 19,6. So bleibt an jeder Ecke die gleiche Fuge.
export const BALKEN = [
  [-14.1, -5.5],
  [14.1, -5.5],
  [19.6, 0],
  [14.1, 5.5],
  [-14.1, 5.5],
  [-19.6, 0],
];

export const tilted = i => i !== 0 && i !== 3 && i !== 6; // senkrechte Segmente

export const BARS = CX.map((x, i) =>
  BALKEN.map(p => (tilted(i) ? [x - p[1], CY[i] - 65 + p[0]] : [x + p[0], CY[i] - 65 + p[1]])),
);

export function addDigits(app) {
  const face = ms => {
    const d = new Date(ms);
    const h = d.getHours(),
      s = app.zwoelf ? String(((h + 11) % 12) + 1).padStart(2, ' ') : two(h);
    return (s + two(d.getMinutes())).split('').map(n => (n === ' ' ? 0 : MASK[n]));
  };

  Object.assign(app, { face });
}

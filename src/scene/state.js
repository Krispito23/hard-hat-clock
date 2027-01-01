import { TEXTE } from '../texts.js';
import { RAD } from './util.js';

// Alles, was sich zur Laufzeit ändert und in mehreren Dateien gebraucht wird. Jede Karte bekommt ihren eigenen Satz,
// denn auf einer Seite können mehrere Karten stehen. Was nur eine Datei braucht, steht dort.
export const createState = () => ({
  // Karte und Home Assistant
  VW: 1,
  VH: 1, // Größe der Karte in CSS-Pixeln
  H: null,
  C: {},
  probe: false, // hass, Konfiguration, Beispielwerte zeigen?
  TX: TEXTE.en,
  LG: 'en',
  deutsch: false,
  zwoelf: false,
  fahrenheit: false,
  LAT: 52.5 * RAD,
  LON: 13.4,
  sued: false, // Standort, Südhalbkugel?
  // Zeichenfläche
  g: null,
  DPR: 1,
  W: 0,
  HP: 0,
  S: 1, // Ziel, Pixeldichte, Breite und Höhe in Bildpunkten, Größe einer Einheit
  ox: 0,
  oy: 0,
  x0: 0,
  y0: 0,
  extra: 0, // Ursprung, Platz links und rechts neben der Szene in Einheiten
  calm: false,
  still: false, // calm: wenig Bewegung. still: Betriebsart „Minimal plus“, dann bewegt sich gar nichts, siehe settings.js
  skyKey: '',
  dirty: true,
  cache: {}, // leer bzw. true: neu zeichnen
  pal: {},
  mode: 0,
  lapse: 0,
  moon: [160, 48], // Himmelsfarben, gewählte Tageszeit, Zeitraffer, Ort des Mondes
  // Uhr und Bilder
  T0: 0,
  offset: 0,
  back: 0,
  last: 0,
  lastSec: -1,
  bild: 0, // T0: Uhrzeit des Bildes
  takt: 0,
  kalTakt: 0,
  uhr: 0,
  laeuft: false,
  // Was gerade wo steht
  ziele: [], // [Entität oder Funktion, x, y, Breite, Höhe] in Bildpunkten der Leinwand
  TURM: null,
  schirm: null, // Hochhaus; Platz unter dem Schirm, dort bleibt es trocken
  tonnenLinks: 999,
  tonnenRechts: -999,
  tonneX: null,
  seil: 0,
  mitte: 'wechsel',
  wechsel: null, // wechsel läuft in den ersten 30 Sekunden jeder Stunde: altes Teil weg, neues Teil her
  // Überraschungen und Feste
  E: { mitte: 'wechsel', takt: 'normal', baum: true, deko: true, aus: [], banner: { text: '', datum: '' } },
  force: null,
  merk: {},
  festTest: 0,
  festBis: 0,
  fensterTest: -1,
  schau: null, // Vorführung eines Festes, eines Fensterbilds; schau bleibt dabei gleich
  // Kalender und Werte aus Home Assistant
  FARBEN: {},
  termine: [],
  kalInfo: '',
  geladen: false,
  ruhig: 0,
  lager: {}, // zwischengespeicherte Verläufe, je Zweck {id,zeit,wert}
  muell: [],
  netz: [],
  netzZeit: 0, // Abholtage [{name,tag}], Warnungen des Deutschen Wetterdienstes
});

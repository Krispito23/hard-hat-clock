// Zeichenflächen und Grundformen: Kasten, Balken, Linie, Schrift, Tierbilder
export const INK = '#080810',
  STEEL = '#738284',
  BLUE = '#2f7ea3',
  YEL = '#ffe029',
  ORA = '#ff7500',
  WHI = '#e6e6e6';

export const FONT = '"Trebuchet MS","Avenir Next",system-ui,sans-serif';
export const GRAU = '#3b4654';

export function addCanvas(app) {
  const { $ } = app;

  const cv = $('c'),
    screen = cv.getContext('2d'),
    back2 = document.createElement('canvas'),
    bctx = back2.getContext('2d'),
    vorn = document.createElement('canvas'),
    vctx = vorn.getContext('2d'); // back2: Himmel, vorn: Stadt, Kran und Hochhaus

  app.g = screen;
  const sparsam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  app.calm = sparsam;

  const box = (x, y, w, h, c) => {
    const a = Math.round(app.ox + x * app.S),
      b = Math.round(app.oy + y * app.S);
    app.g.fillStyle = c;
    app.g.fillRect(a, b, Math.round(app.ox + (x + w) * app.S) - a, Math.round(app.oy + (y + h) * app.S) - b);
  };

  function path(v) {
    app.g.beginPath();
    v.forEach((p, i) => app.g[i ? 'lineTo' : 'moveTo'](app.ox + p[0] * app.S, app.oy + p[1] * app.S));
    app.g.closePath();
  }

  function bars(list) {
    // erst alle Lichthöfe, dann die Balken, sonst trübt einer den anderen
    app.g.lineJoin = 'round';
    app.g.strokeStyle = app.pal.halo;
    app.g.lineWidth = 5 * app.S;
    list.forEach(v => {
      path(v);
      app.g.stroke();
    });
    app.g.fillStyle = '#fff';
    app.g.strokeStyle = app.pal.edge;
    app.g.lineWidth = 0.9 * app.S;
    list.forEach(v => {
      path(v);
      app.g.fill();
      app.g.stroke();
    });
  }

  const unit = () => (app.wide() ? Math.min(1.35, (app.extra + 8) / 96) * app.S : Math.max(app.S, 1.62 * app.DPR));

  function label(s, x, y, size, color, align, weight, max, kleiner) {
    // kleiner: so weit darf die Schrift schrumpfen, 1 heißt gar nicht
    app.g.font = (weight || 700) + ' ' + size + 'px ' + FONT;
    app.g.textAlign = align || 'left';
    app.g.textBaseline = 'alphabetic';
    app.g.fillStyle = color;
    const breit = max ? app.g.measureText(s).width / max : 0,
      k = kleiner || 1.45; // zu lang: erst kleiner setzen, dann kürzen
    if (breit > 1) app.g.font = (weight || 700) + ' ' + size / Math.min(breit, k) + 'px ' + FONT;
    if (breit > k) {
      while (s.length > 2 && app.g.measureText(s + '…').width > max) s = s.slice(0, -1).trimEnd();
      s += '…';
    }
    app.g.fillText(s, x, y);
  }

  function plate(cx, y, u, accent, hoch) {
    // Tafel 94 Einheiten breit, gibt linke obere Ecke in Pixeln zurück
    const w = 94 * u,
      h = hoch * u,
      X = Math.round(app.ox + cx * app.S - w / 2),
      Y = Math.round(app.oy + y * app.S);
    app.g.fillStyle = INK;
    app.g.fillRect(X - 1.5 * u, Y - 1.5 * u, w + 3 * u, h + 3 * u);
    app.g.fillStyle = '#f4f1e6';
    app.g.fillRect(X, Y, w, h);
    app.g.fillStyle = accent;
    app.g.fillRect(X, Y, w, 2.5 * u);
    return [X, Y, w, h];
  }

  // Zeichnet eine Gruppe kleiner: der Punkt (ax, ay) landet auf (zx, zy)
  function gruppe(k, ax, ay, zx, zy, f) {
    const a = app.ox,
      b = app.oy,
      c = app.S;
    app.ox += (zx - ax * k) * app.S;
    app.oy += (zy - ay * k) * app.S;
    app.S *= k;
    f();
    app.ox = a;
    app.oy = b;
    app.S = c;
  }

  let naht = 0.05; // gedrehte Bilder überlappen mehr, sonst sieht man Fugen

  function sprite(rows, x, y, z, flip, col) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = col[row[i]];
        if (c) box(x + (flip ? row.length - 1 - i : i) * z, y + j * z, z + naht, z + naht, c);
      }
    });
  }

  // Unbewegtes einmal zeichnen und danach nur noch kopieren. Der Ursprung wird dabei um ganze Bildpunkte verschoben,
  // deshalb sieht die Kopie genauso aus. x, y, w, h ist der Platz dafür, stand alles, was das Aussehen ändert
  const kopien = {};

  function kopie(name, stand, x, y, w, h, f) {
    const X = Math.floor(app.ox + x * app.S),
      Y = Math.floor(app.oy + y * app.S),
      key = [app.ox, app.oy, app.S, stand].join();
    let k = kopien[name];
    if (!k) k = kopien[name] = { bild: document.createElement('canvas') };
    if (k.key !== key) {
      k.key = key;
      k.bild.width = Math.ceil(w * app.S) + 2;
      k.bild.height = Math.ceil(h * app.S) + 2;
      const g = app.g,
        a = app.ox,
        b = app.oy;
      app.g = k.bild.getContext('2d');
      app.ox -= X;
      app.oy -= Y;
      f();
      app.g = g;
      app.ox = a;
      app.oy = b;
    }
    app.g.drawImage(k.bild, X, Y);
  }

  // Zeichnet gedreht um den Punkt (x, y) oder an anderer Stelle
  function gedreht(x, y, w, f) {
    const X = app.ox + x * app.S,
      Y = app.oy + y * app.S;
    app.g.save();
    app.g.translate(X, Y);
    app.g.rotate(w);
    app.g.translate(-X, -Y);
    naht = w ? 0.4 : 0.05;
    f();
    naht = 0.05;
    app.g.restore();
  }

  function versetzt(dx, dy, f) {
    const a = app.ox,
      b = app.oy;
    app.ox += dx * app.S;
    app.oy += dy * app.S;
    f();
    app.ox = a;
    app.oy = b;
  }

  Object.assign(app, {
    cv,
    screen,
    back2,
    bctx,
    vorn,
    vctx,
    sparsam,
    box,
    path,
    bars,
    unit,
    label,
    plate,
    gruppe,
    sprite,
    kopie,
    gedreht,
    versetzt,
  });
}

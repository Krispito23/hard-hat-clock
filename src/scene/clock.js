// Die Uhr: zeichnet jedes Bild und bestimmt, wie oft neu gezeichnet wird
import { EVENTS } from './surprises.js';
import { ORIGIN, BARS } from './digits.js';
import { pose, BOUND, standing } from './plan.js';

export function addClock(app) {
  const {
    tvLage,
    active,
    rockets,
    baumLage,
    baum,
    kerzen,
    schar,
    voegelSitzen,
    back2,
    vorn,
    bars,
    versetzt,
    scenery,
    schmal,
    polX,
    boards,
    weather,
    schneemann,
    hoist,
    polier,
    sensorAmpel,
    rohrbogen,
    fass,
    fallrohr,
    werteSchilder,
    solar,
    thermometer,
    cat,
    fledermaus,
    eule,
    eichhorn,
    fuchs,
    waschbaer,
    schnuppen,
    flugzeug,
    hubschrauber,
    skyLife,
    ufo,
    lunch,
    stechuhr,
    feier,
    birne,
    mitteStellen,
    mitteZeichnen,
    wegtragen,
    mitteUm,
    mitteFluessig,
    festSchmuck,
    fenster,
    ladder,
    worker,
    beam,
    face,
    makePlan,
  } = app;

  const lively = T => {
    const tv = tvLage();
    if (
      (tv && (tv[0] === 'auf' || tv[0] === 'ab')) ||
      (schar.spatzen && schar.spatzen.fliegt) ||
      (schar.tauben && schar.tauben.fliegt) ||
      Object.keys(EVENTS).some(k => active(k) >= 0) ||
      rockets(T) > 0
    )
      return true;
    const b = baumLage(T);
    return b.auf >= 0 || b.ab >= 0;
  };

  function draw(T, digits, plan, t) {
    scenery();
    app.T0 = T;
    app.ziele = [];
    const teil = mitteStellen(T),
      ms = ((T % 60000) + 60000) % 60000;
    app.seil = birne(T, teil);
    app.g.drawImage(back2, 0, 0);
    const stoss = app.seil > 0.5 && ms < 800 && (app.wechsel ? app.wechsel.alt : teil) === 'mauer';
    app.g.save();
    if (stoss) {
      // Einschlag der Abrissbirne: Die Baustelle wackelt kurz, Himmel und Kalender bleiben ruhig
      const f = 1 - ms / 800,
        k = f * f * 2.4 * app.S,
        m = Math.ceil(2.5 * app.S);
      [
        [0, 0, m, app.HP],
        [app.W - m, 0, m, app.HP],
        [0, app.HP - m, app.W, m],
      ].forEach(r => app.g.drawImage(vorn, ...r, ...r)); // Ränder füllen
      app.g.translate(Math.round(k * Math.cos(ms * 0.05)), Math.round(k * 0.6 * Math.sin(ms * 0.07)));
    }
    schnuppen();
    flugzeug();
    skyLife(T); // weit weg, deshalb hinter Kran und Hochhaus
    app.g.drawImage(vorn, 0, 0);
    fenster(T);
    thermometer();
    if (!schmal()) fallrohr();
    const lit = [];
    digits.forEach((m, d) =>
      BARS.forEach((v, i) => {
        if ((m >> i) & 1) lit.push(v.map(p => [ORIGIN[d] + p[0], 65 + p[1]]));
      }),
    );
    bars(lit);
    hoist(plan && plan.lift, t, T, teil);
    voegelSitzen('tauben', T, plan, t);
    baum(T);
    mitteZeichnen(T, teil);
    fledermaus(T, digits);
    eule(digits);
    eichhorn(digits);
    app.erweiterungen();
    rohrbogen();
    boards(T);
    solar();
    fass();
    sensorAmpel();
    schneemann();
    kerzen(T);
    festSchmuck(T);
    voegelSitzen('spatzen', T, plan, t);
    werteSchilder();
    wegtragen();
    cat();
    fuchs();
    waschbaer();
    ufo();
    versetzt(polX(), 0, () => polier(T, !!plan));
    if (app.schirm) {
      app.schirm.l += polX();
      app.schirm.r += polX();
    }
    if (plan) trupp(plan, t);
    stechuhr(T);
    hubschrauber();
    weather();
    lunch(T);
    app.g.restore();
  }

  function trupp(plan, t) {
    const ps = plan.jobs.map(j => pose(plan, j, t));
    ps.forEach(ladder);
    for (let lane = 2; lane >= 0; lane--)
      ps.forEach((p, i) => {
        if (plan.jobs[i].lane !== lane) return;
        if (p.carrying) beam(p.lx, p.ly, p.angle);
        worker(p);
      });
  }

  // ---------- Uhr ----------
  function planFor(min) {
    const stunde = new Date(min).getMinutes() === 0,
      birne = stunde && !app.calm && mitteUm(min - 1) === 'mauer',
      key = min + '/' + app.extra + '/' + birne;
    if (!app.cache[key]) {
      if (Object.keys(app.cache).length > 12) app.cache = {};
      app.cache[key] = makePlan(
        face(min - 60000),
        face(min),
        ((min / 60000) * 2654435761) >>> 0,
        app.extra,
        stunde && !birne,
      );
    }
    return app.cache[key];
  }

  function render(T) {
    const min = Math.floor(T / 60000) * 60000,
      ph = T - min,
      next = planFor(min + 60000),
      cur = planFor(min);
    let plan = null,
      t = 0;
    if (ph - 50000 >= next.first) {
      plan = next;
      t = ph - 50000;
    } else if (ph + BOUND < cur.finish) {
      plan = cur;
      t = ph + BOUND;
    }
    if (app.calm && !app.offset) plan = null;
    const sec = Math.floor(T / (app.still ? 60000 : app.calm ? 1000 : 80)); // Sand rieselt mit rund 12 Bildern je Sekunde
    if (!plan && !app.dirty && !app.lapse && !lively(T) && !mitteFluessig(T) && feier(T) < 0 && sec === app.lastSec)
      return;
    app.lastSec = sec;
    app.dirty = false;
    draw(T, plan ? standing(plan, t) : face(min), plan, t);
  }

  function loop(ts) {
    app.bild = requestAnimationFrame(loop);
    if (ts - app.last < 30) return;
    app.last = ts;
    let T = Date.now() + app.offset;
    if (app.offset && T >= app.back) {
      app.offset = 0;
      T = Date.now();
      app.dirty = true;
    }
    if (
      app.force &&
      Date.now() - app.force.at > EVENTS[app.force.kind][2] + (app.force.kind === 'feuerwerk' ? 0 : 300)
    ) {
      const sky = app.force.sky,
        zurueck = app.force.zurueck || 0;
      app.force = null;
      if (sky) {
        app.mode = zurueck;
        app.skyKey = '';
      }
      app.dirty = true;
    }
    render(T);
  }

  Object.assign(app, { planFor, loop });
}

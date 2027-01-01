// Vögel: Spatzen auf der Plattform, Tauben auf dem Kranausleger
import { hash, abs, mix } from './util.js';
import { TAKT } from './surprises.js';
import { pose } from './plan.js';
import { INK } from './canvas.js';

// Die Spatzen fliegen auf, sobald ein Arbeiter oder die Katze kommt, die Tauben, sobald der Kran arbeitet.
const SPATZ = [
  ['...bb.', '...bko', 'bbbbb.', '.bwww.', '..o.o.'],
  ['......', 'b.....', 'bbbb..', '.bwbb.', '..o.bk'],
];

const FLUG = [
  ['b...b', '.bbb.', '..b..'],
  ['.....', 'bbbbb', '.b.b.'],
];

export function addBirds(app) {
  const { nass, turm, schmal, craneX, craneLen, baumX, craneY, aus, active, katze, fuchsX, fest, baumLage, sprite } =
    app;
  const schar = { spatzen: null, tauben: null };
  const vogelZeit = (T, n, anteil) =>
    hash(Math.floor(T / 60000) + n) < anteil / TAKT[app.E.takt] && app.pal.el > -3 && !nass();

  function landen(art, T, plan) {
    // Orte für einen neuen Schwarm oder leer
    const s = ((T % 60000) + 60000) % 60000,
      p = active(art),
      n = Math.floor(Date.now() / 1000);
    if (p >= 0 ? app.force.fertig : app.calm || aus(art) || (app.force && app.force.kind !== 'katze')) return null;
    if (art === 'spatzen') {
      const k = katze(),
        mitKatze = k && k.p < 1500 && !plan && s < 36000 && app.pal.el > -3 && !nass();
      if (p < 0 && !mitKatze && (k || app.wechsel || s < 24000 || s > 27000 || !vogelZeit(T, 77, 0.45))) return null;
      return [0, 1, 2, 3, 4, 5, 6].map(i => 100 + i * 24 + hash(i + n) * 12);
    }
    if (!turm() && !schmal()) return null; // dort hängt das Wetter am Ausleger
    const letzte = new Date(T).getMinutes() === 58; // vor der vollen Stunde, damit der Kran sie aufscheucht
    if (
      p < 0 &&
      (app.wechsel || s < 16000 || s > 19000 || !(letzte ? app.pal.el > -3 && !nass() : vogelZeit(T, 555, 0.25)))
    )
      return null;
    const b = baumLage(T),
      von = craneX() + 40,
      bis = craneX() + craneLen() - 8,
      a = mix(von, bis - 90, hash(n));
    return [0, 1, 2, 3, 4, 5, 6]
      .map(i => a + i * 13 + hash(i + n) * 5)
      .filter(x => x < bis && !((b.da || fest(T) === 'mai') && abs(x - baumX()) < 16));
  }

  function stoerer(art, T, plan, t, da) {
    // wo kommt jemand zu nah?
    const v = schar[art].v;
    if (art === 'spatzen') {
      const l = plan ? plan.jobs.filter(j => t > j.delay).map(j => pose(plan, j, t).x) : [],
        k = katze();
      if (k) l.push(k.x + 8);
      if (active('fuchs') >= 0) l.push(fuchsX(active('fuchs'))[0] + 10);
      return l.filter(x => v.some(o => abs(o.x - x) < 30));
    }
    const b = baumLage(T),
      l =
        (plan && plan.lift && t > -3000 && t < 19000) ||
        (app.wechsel && app.wechsel.p > 17000) ||
        b.auf >= 0 ||
        b.ab >= 0 ||
        (app.force && app.force.kind === art && da > 9000);
    return l ? [craneX()] : [];
  }

  function voegelSitzen(art, T, plan, t) {
    const now = Date.now(),
      oben = art === 'tauben',
      L = -app.extra - 20,
      R = 340 + app.extra;
    if (!schar[art]) {
      const o = landen(art, T, plan);
      if (!o) return;
      schar[art] = {
        start: now,
        links: Math.floor(now / 1000) % 2,
        weg: 0,
        v: o.map((x, i) => ({ x, an: i * 260 + hash(i + 3) * 300 })),
      };
    }
    const q0 = schar[art],
      z = oben ? 1.8 : 2.1,
      da = now - q0.start,
      boden = oben ? craneY() - 6 : 224;
    if (!q0.weg) {
      const nah = stoerer(art, T, plan, t, da);
      if (nah.length || da > (oben ? 130000 : 40000)) {
        q0.weg = now;
        q0.vor = nah.length ? nah[0] : 160;
        if (app.force && app.force.kind === art) app.force.fertig = true;
      }
    }
    q0.fliegt = !!q0.weg || da < 4600;
    let sichtbar = 0;
    q0.v.forEach((v, i) => {
      const f = (da - v.an) / 2200,
        q = q0.weg ? (now - q0.weg - abs(v.x - q0.vor) * 5) / 2600 : 0,
        seite = v.x < q0.vor ? -1 : 1;
      if (q >= 1 || f <= 0) {
        if (f <= 0 && !q0.weg) sichtbar++;
        return;
      }
      sichtbar++;
      const flug = FLUG[Math.floor(now / 90 + i) % 2],
        col = oben
          ? { b: i % 3 ? '#7f8ca0' : '#a4afbf', w: '#c9d2de', k: INK, o: '#e07a6a' }
          : { b: i % 3 ? '#7a5233' : '#5f4a3a', w: '#e8d5b5', k: INK, o: '#e08a2e' },
        fz = oben ? 2 : 2.3;
      if (q > 0)
        return sprite(
          flug,
          v.x + seite * q * (110 + i * 9),
          boden - 9 - Math.pow(q, 0.8) * ((oben ? 70 : 190) + i * 8) + Math.sin(now / 120 + i) * 2,
          fz,
          false,
          col,
        );
      if (f < 1) {
        const a = q0.links ? L : R,
          r = 1 - Math.pow(1 - f, 1.7);
        return sprite(
          flug,
          mix(a, v.x, r),
          mix(oben ? boden - 60 + i * 4 : 60 + i * 9, boden - 7, r * r),
          fz,
          false,
          col,
        );
      }
      const k = Math.floor(now / 700 + i * 1.7),
        pickt = hash(k + i * 31) < (oben ? 0.15 : 0.45),
        hopp = !oben && hash(k + i * 57) > 0.8 ? Math.sin(((now / 700 + i * 1.7) % 1) * Math.PI) * 4 : 0;
      sprite(
        SPATZ[pickt && !hopp ? 1 : 0],
        v.x - 4,
        boden - 5 * z - hopp,
        z,
        hash(Math.floor(k / (oben ? 9 : 4)) + i) < 0.5,
        col,
      );
    });
    if (!sichtbar) schar[art] = null;
  }

  Object.assign(app, { schar, voegelSitzen });
}

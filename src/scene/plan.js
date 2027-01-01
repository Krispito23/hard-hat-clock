// Ablaufplan: wer trägt beim Ziffernwechsel welchen Balken wohin. Zeiten in ms ab Sekunde 50, Ziffernwechsel bei 10000
import { ORIGIN, CX, CY, tilted } from './digits.js';
import { abs, ramp, mix } from './util.js';

export const BOUND = 10000;

const FLOOR = 224,
  EXCH = 7000,
  EXIT = 12000,
  GAP = 600,
  PX = 8;

const latest = j =>
  j.passY ? (j.install ? 4300 : 3300) : j.mate >= 0 ? (j.install ? 3800 : 1800) : j.install ? 7500 : 6900;

const pickup = j => (j.mate < 0 ? BOUND : j.passY ? 5400 : 4000);

const walkX = (j, t) =>
  t <= j.delay
    ? j.edge
    : t >= j.arrival
      ? j.base
      : j.edge + ((j.base - j.edge) * (t - j.delay)) / (j.arrival - j.delay);

export function standing(plan, t) {
  const f = plan.before.slice();
  plan.jobs.forEach(j => {
    if (j.install && t >= BOUND) f[j.d] |= 1 << j.i;
    if (!j.install && t >= pickup(j)) f[j.d] &= ~(1 << j.i);
  });
  const l = plan.lift;
  if (l && l.install && t >= BOUND) f[l.d] |= 1 << l.i;
  if (l && !l.install && t >= 5000) f[l.d] &= ~(1 << l.i);
  return f;
}

export function pose(plan, j, t) {
  const base = j.base,
    ground = FLOOR,
    paired = j.mate >= 0,
    high = !!j.passY,
    side = j.edge < 0 ? 1 : -1;
  const up = paired && !high && j.install ? 8000 : j.arrival + 400,
    upEnd = up + 1500;
  const down = !j.install && paired ? (high ? 7700 : 4600) : 10500;
  const h = ramp(t, up, upEnd) - ramp(t, down, down + 1400);
  let x = walkX(j, t),
    workY = j.cy;
  if (high) workY = mix(j.cy, j.passY, j.install ? 1 - ramp(t, 7450, 9000) : ramp(t, 5900, 6600));
  const feet = mix(ground, workY + 18, h);
  let dir = t < up ? side : j.cx > base ? 1 : -1,
    grip = side * 6,
    reach = 0,
    hand = 0;
  if (paired) {
    const other = plan.jobs[j.mate].base,
      to = other > base ? 1 : other < base ? -1 : j.install ? -1 : 1;
    if (high) {
      hand = ramp(t, 6150, 6800) - ramp(t, 7200, 7900);
      if (hand > 0) dir = to;
      reach = 5 * to * hand;
      grip = mix(6 * to, 12 * to, hand);
    } else {
      const tr = (j.install ? ramp(t, 3900, 7000) : ramp(t, 6000, 7000)) - ramp(t, 7000, 8000);
      if (tr > 0) {
        x = mix(base, (base + other) / 2 - 10 * to, tr);
        dir = t < 7000 ? to : -to;
      }
      grip = mix(6 * to, 10 * to, tr);
    }
  }
  if (t >= j.leave) {
    dir = j.exitX < 0 ? -1 : 1;
    x = t >= j.clear ? j.exitX : base + (dir * (t - j.leave)) / PX;
  }
  const carrying = j.install ? (!paired || t >= EXCH) && t < BOUND : t >= pickup(j) && (!paired || t < EXCH);
  const lock = j.install ? ramp(t, 9300, BOUND) : 1 - ramp(t, pickup(j), pickup(j) + 600);
  const upright = tilted(j.i);
  const tip = (high && j.passY < j.cy ? j.passY : j.cy) - 13;
  const moving =
    (t > j.delay && t < j.arrival) ||
    (h > 0 && h < 1) ||
    (paired && !high && t > (j.install ? 3900 : 6000) && t < 8000) ||
    (high && (j.install ? t > 7450 && t < 9000 : t > 5900 && t < 6600)) ||
    (t > j.leave && t < j.clear);
  return {
    x,
    feet,
    ground,
    dir,
    reach,
    carrying,
    base,
    onGround: h === 0,
    ladder: mix(ground, tip, ramp(t, up - 400, up) - ramp(t, down + 1400, down + 1900)),
    step: moving ? (Math.floor((t - j.delay) / 165) % 2 ? 1 : -1) : 0,
    lock,
    seg: j.i,
    lx: mix(x + grip, j.cx, lock),
    ly: mix(feet - 18, j.cy, lock),
    angle: -0.54 * (1 - hand) * (1 - lock) + lock * (upright ? -Math.PI / 2 : 0),
  };
}

export function addPlan(app) {
  const { craneX, craneLen } = app;

  function makePlan(from, to, seed, extra, kran) {
    const L = -35 - extra,
      R = 355 + extra,
      jobs = [];
    const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0);
    for (let d = 0; d < 4; d++)
      for (let i = 0; i < 7; i++) {
        if (!(((from[d] ^ to[d]) >> i) & 1)) continue;
        rnd();
        jobs.push({
          d,
          i,
          cx: ORIGIN[d] + CX[i],
          cy: CY[i],
          mate: -1,
          edge: seed >>> 31 ? R : L,
          lane: jobs.length % 3,
          install: !!((to[d] >> i) & 1),
          base: 0,
          passY: 0,
          delay: 0,
          arrival: 0,
          leave: 0,
          exitX: 0,
        });
      }
    // Zur vollen Stunde übernimmt der Kran einen Balken in seiner Reichweite, außer er hat gerade die Abrissbirne am Seil
    let lift = null;
    if (kran) {
      const worth = j => (j.install ? 4 : 0) + (j.i === 0 ? 2 : 0) + (tilted(j.i) ? 0 : 1);
      lift = jobs.filter(j => j.cx < craneX() + craneLen() - 6).sort((a, b) => worth(b) - worth(a))[0] || null;
      if (lift) jobs.splice(jobs.indexOf(lift), 1);
    }
    const n = jobs.length;
    // Abgebaute Balken an die nächstgelegene Einbaustelle weitergeben
    for (;;) {
      let best = 1e9,
        a = -1,
        b = -1;
      jobs.forEach((p, x) => {
        if (!p.install && p.mate < 0)
          jobs.forEach((q, y) => {
            if (q.install && q.mate < 0) {
              const c = (p.cx - q.cx) ** 2 + (p.cy - q.cy) ** 2;
              if (c < best) {
                best = c;
                a = x;
                b = y;
              }
            }
          });
      });
      if (a < 0) break;
      jobs[a].mate = b;
      jobs[b].mate = a;
      jobs[b].lane = jobs[a].lane;
    }
    // Leitern stellen: nahe Paare reichen den Balken oben weiter
    jobs.forEach(a => {
      if (a.install || a.mate < 0) return;
      const b = jobs[a.mate];
      if (abs(a.cx - b.cx) > 48 || abs(a.cy - b.cy) > 48) return;
      const mid = (a.cx + b.cx) / 2,
        dir = a.cx <= b.cx ? 1 : -1,
        ax = mid - 12 * dir,
        bx = mid + 12 * dir;
      if (mid < 22 || mid > 297 || jobs.some(k => k.passY && (abs(k.base - ax) < 18 || abs(k.base - bx) < 18))) return;
      a.base = ax;
      b.base = bx;
      a.passY = b.passY = (a.cy + b.cy) / 2;
    });
    jobs.forEach((j, i) => {
      if (j.passY) return;
      let best = -1e9;
      for (let s = -16; s <= 16; s += 2) {
        const x = j.cx + s;
        if (x < 10 || x > 309) continue;
        let gap = 22;
        jobs.forEach((k, m) => {
          if (m < i || k.passY) gap = Math.min(gap, abs(k.base - x));
        });
        const score = gap * 20 - abs(abs(s) - 12);
        if (score > best) {
          best = score;
          j.base = x;
        }
      }
    });
    // Auftritte: Wege wählen, die sich möglichst wenig kreuzen
    const first = (n > 5 ? -3000 : 0) - extra * PX;
    const order = jobs.slice().sort((a, b) => latest(a) - latest(b));
    order.forEach((j, m) => {
      let best = 1e12,
        choice = null;
      [L, R].forEach(edge => {
        const end = latest(j),
          walk = Math.min(400 + PX * abs(edge - j.base), end - first);
        const ideal = Math.min(first + m * 650, end - walk);
        for (let t = first; t + walk <= end; t += 200) {
          const tr = { edge, delay: t, arrival: t + walk, base: j.base };
          let cost = (rnd() >>> 24) + (edge === j.edge ? 0 : 90) + abs(t - ideal) / 4;
          for (let k = 0; k < m; k++) {
            const o = order[k],
              g = abs(o.delay - t);
            if (o.edge === edge && g < 600) cost += 10000;
            else if (g < 400) cost += 500;
            for (let ms = t; ms < tr.arrival + 400; ms += 100) {
              if (ms < o.delay || ms > o.arrival + 500) continue;
              const dx = abs(walkX(tr, ms) - walkX(o, ms));
              if (dx < 20) cost += (20 - dx) * 15;
            }
          }
          if (cost < best) {
            best = cost;
            choice = tr;
          }
        }
      });
      Object.assign(j, choice);
    });
    // Abgang: je Seite geht zuerst, wer der Tür am nächsten steht
    let finish = EXIT;
    jobs.forEach(j => (j.exitX = j.base < 160 ? L : R));
    const both = jobs.some(j => j.exitX !== jobs[0].exitX);
    jobs.forEach((j, i) => {
      const ahead = jobs.filter(
        (o, k) => o.exitX === j.exitX && (o.base === j.base ? k < i : abs(o.base - j.exitX) < abs(j.base - j.exitX)),
      ).length;
      j.leave = EXIT + (both && j.exitX > 0 ? GAP / 2 : 0) + ahead * GAP;
      j.clear = j.leave + abs(j.exitX - j.base) * PX;
      finish = Math.max(finish, j.clear);
    });
    return {
      before: from,
      jobs,
      lift,
      first: lift ? Math.min(first, -3000) : first,
      finish: lift ? Math.max(finish, 19000) : finish,
    };
  }

  Object.assign(app, { makePlan });
}

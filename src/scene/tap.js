// Antippen: jedes Bild merkt sich, wo Schilder und Anzeigen stehen
export function addTap(app) {
  const { cv } = app;

  const ziel = (was, x, y, w, h) => {
    if (was) app.ziele.push([was, x, y, w, h]);
  };

  const zielE = (was, x, y, w, h) => ziel(was, app.ox + x * app.S, app.oy + y * app.S, w * app.S, h * app.S);

  function treffer(e) {
    const r = cv.getBoundingClientRect(),
      x = ((e.clientX - r.left) * app.W) / r.width,
      y = ((e.clientY - r.top) * app.HP) / r.height;
    let nah = 10 * app.DPR,
      gut = null;
    for (let i = app.ziele.length - 1; i >= 0; i--) {
      // oben liegende zuerst, knapp daneben zählt auch
      const [was, a, b, w, h] = app.ziele[i],
        d = Math.max(a - x, x - a - w, b - y, y - b - h, 0);
      if (!d) return was;
      if (d < nah) {
        nah = d;
        gut = was;
      }
    }
    return gut;
  }

  const mehrInfo = id => {
    if (app.H && app.H.states[id])
      app.root.host.dispatchEvent(
        new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } }),
      );
  };

  cv.addEventListener('click', e => {
    const z = treffer(e);
    if (typeof z === 'function') z();
    else if (z) mehrInfo(z);
  });

  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') cv.style.cursor = treffer(e) ? 'pointer' : '';
  });

  Object.assign(app, { ziel, zielE });
}

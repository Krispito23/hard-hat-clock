// Kleine Bausteine für die Seite
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function tippbar(e, f) {
  // mit Finger, Maus und Tastatur
  e.setAttribute('role', 'button');
  e.tabIndex = 0;
  e.onclick = f;
  e.onkeydown = k => {
    if (k.key === 'Enter' || k.key === ' ') {
      k.preventDefault();
      f();
    }
  };
}

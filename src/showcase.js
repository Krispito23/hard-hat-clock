// Showcase mode: a small bar of buttons to try out what the site can do. Values stay real, the clock returns to the real time.
import { SURPRISES } from './editor.js';

const FESTE = [
  ['halloween', 'Halloween', 'Halloween'],
  ['easter', 'Ostern', 'Easter'],
  ['maypole', 'Maibaum', 'Maypole'],
  ['christmas', 'Heiligabend', 'Christmas Eve'],
  ['tree', 'Weihnachtsbaum aufstellen', 'Putting up the Christmas tree'],
];

const TIERE = [
  ['squirrel', 'Eichhörnchen', 'Squirrel'],
  ['bats', 'Fledermäuse', 'Bats'],
  ['owl', 'Eule', 'Owl'],
  ['fox', 'Fuchs', 'Fox'],
  ['raccoon', 'Waschbär', 'Raccoon'],
];

const CENTER = [
  ['wall', 'Mauer', 'Brick wall'],
  ['mixer', 'Betonmischer', 'Concrete mixer'],
  ['jackhammer', 'Presslufthammer', 'Jackhammer'],
  ['traffic_light', 'Ampel', 'Traffic light'],
  ['hourglass', 'Sanduhr', 'Hourglass'],
  ['dots', 'Punkte', 'Dots'],
];

const SKY = [
  ['4', 'Morgen', 'Morning'],
  ['1', 'Tag', 'Day'],
  ['2', 'Abend', 'Evening'],
  ['3', 'Nacht', 'Night'],
];

const FOLD = 20000,
  RESET = 300000; // folds up after 20 seconds, back to normal after 5 minutes without a tap

export function createShowcase(root, scene) {
  const bar = document.createElement('div');
  bar.id = 'demo';
  bar.hidden = true;

  let on = false,
    de = null,
    fold = 0,
    reset = 0,
    center,
    sky,
    menu = null,
    owner = null;

  const t = (d, e) => (de ? d : e);

  const open = (o, ms) => {
    if (!o) close();
    bar.className = o ? '' : 'zu';
    clearTimeout(fold);
    if (o) fold = setTimeout(() => open(false), ms || FOLD);
  };

  const touch = done => {
    open(true, done && bar.offsetHeight > 60 ? 4000 : FOLD); // several rows would cover the show
    clearTimeout(reset);
    reset = setTimeout(end, RESET);
  };

  const end = () => {
    clearTimeout(reset);
    scene.showcase.end();
    if (center) center.value = sky.value = '';
  };

  const button = (text, f, cls) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.className = cls || '';
    b.onclick = () => {
      if (cls !== 'liste') close();
      touch(!cls);
      f();
    };
    bar.appendChild(b);
    return b;
  };

  // Own list instead of the browser's: it opens at once and looks the same on every device
  const close = () => {
    if (!menu) return;
    menu.remove();
    menu = null;
    owner.setAttribute('aria-expanded', 'false');
  };

  const select = (first, list, f, once) => {
    const all = (once ? [] : [['', first, first]]).concat(list),
      box = { v: '' };
    const b = button(
      '',
      () => {
        const again = menu && owner === b;
        close();
        if (again) return;
        owner = b;
        menu = document.createElement('div');
        menu.className = 'wahl';
        menu.setAttribute('role', 'listbox');
        menu.setAttribute('aria-label', first);
        all.forEach(([v, d, e]) => {
          const o = document.createElement('button');
          o.type = 'button';
          o.textContent = t(d, e);
          o.setAttribute('role', 'option');
          o.setAttribute('aria-selected', String(!once && v === box.v));
          o.onclick = () => {
            close();
            b.focus();
            if (!once) box.value = v;
            touch(true);
            f(v);
          };
          menu.appendChild(o);
        });
        bar.appendChild(menu);
        b.setAttribute('aria-expanded', 'true');
        const room = bar.parentNode.clientHeight - bar.offsetTop - 8,
          under = b.offsetTop + b.offsetHeight + 6,
          low = room - under < Math.min(menu.scrollHeight, 200); // little room: cover the buttons
        menu.style.top = (low ? 0 : under) + 'px';
        menu.style.maxHeight = Math.max(80, low ? room : room - under) + 'px';
      },
      'liste',
    );
    b.setAttribute('aria-haspopup', 'listbox');
    b.setAttribute('aria-expanded', 'false');
    Object.defineProperty(box, 'value', {
      get: () => box.v,
      set: v => {
        box.v = v;
        const o = all.find(o => o[0] === v);
        b.textContent = (o ? t(o[1], o[2]) : first) + ' ▾';
      },
    });
    box.value = '';
    return box;
  };

  root.addEventListener(
    'click',
    e => {
      if (menu && !bar.contains(e.target)) {
        e.stopPropagation();
        close();
      }
    },
    true,
  ); // a tap beside the list only closes it

  root.addEventListener('keydown', e => {
    if (menu && e.key === 'Escape') {
      e.stopPropagation();
      close();
      owner.focus();
    }
  });

  function build() {
    const c = scene.showcase;
    close();
    bar.textContent = '';
    button(t('Nächste Minute', 'Next minute'), () => c.minute());
    button(t('Großer Umbau', 'Big rebuild'), () => c.rebuild());
    select(
      t('Überraschung …', 'Surprise …'),
      SURPRISES.filter(s => s[0] !== 'animals' && s[0] !== 'windows').concat(TIERE, FESTE),
      v => c.surprise(v),
      true,
    );
    button(t('Hochhaus-Bild', 'Tower picture'), () => c.picture());
    center = select(
      t('Mitte: normal', 'Center: normal'),
      CENTER.map(([v, d, e]) => [v, 'Mitte: ' + d, 'Center: ' + e]),
      v => c.center(v),
    );
    sky = select(
      t('Himmel: echt', 'Sky: real'),
      SKY.map(([v, d, e]) => [v, 'Himmel: ' + d, 'Sky: ' + e]),
      v => c.sky(v),
    );
    button(t('Zeitraffer', 'Time lapse'), () => {
      sky.value = '';
      c.lapse();
    });
    button(t('Zurück zu echt', 'Back to real'), () => {
      end();
      open(false);
    });
    const b = button('🎬', () => {}, 'auf');
    b.setAttribute('aria-label', t('Vorführmodus öffnen', 'Open showcase mode'));
  }

  return {
    bar,
    update(show) {
      if (!show) {
        if (on) {
          on = false;
          bar.hidden = true;
          clearTimeout(fold);
          end();
        }
        return;
      }
      const d = scene.german();
      if (de !== d) {
        de = d;
        build();
      }
      if (!on) {
        on = true;
        bar.hidden = false;
        open(true);
      }
    },
    stop() {
      clearTimeout(fold);
      if (on) {
        end();
        open(false);
      }
    },
  };
}

import { createScene } from './scene.js';
import { CSS } from './style.js';
import { createShowcase } from './showcase.js';
import { configForm, stubConfig } from './editor.js';

const VERSION = '__VERSION__';

class HardHatClock extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML =
      '<style>' +
      CSS +
      '</style><ha-card><canvas id="c" role="img" aria-label="Hard Hat Clock"></canvas><div id="kal" hidden><div id="tage"></div><p id="info" hidden></p></div><div id="blatt" hidden><button id="vor" type="button">‹</button><button id="nach" type="button">›</button></div><div id="mehr" hidden></div></ha-card>';
    this._scene = createScene(root);
    this._showcase = createShowcase(root, this._scene);
    root.querySelector('ha-card').appendChild(this._showcase.bar);
    this._measure = () => this._layout();
    this._observer = new ResizeObserver(() => this._size());
    this._visible = () => (document.hidden ? this._scene.stop() : this._scene.start());
  }

  static getConfigForm() {
    return configForm();
  }

  static getStubConfig(hass) {
    return stubConfig(hass);
  }

  setConfig(config) {
    if (!config) throw new Error('Invalid configuration');
    ['calendars', 'bins', 'signs', 'hide', 'warning_entities', 'bin_calendars'].forEach(k => {
      if (config[k] != null && !Array.isArray(config[k])) throw new Error('"' + k + '" must be a list');
    });
    this._config = config;
    this._apply();
    if (this.isConnected) this._layout();
  }

  _apply() {
    // Without any entity the card shows example data, so the card picker and a fresh card are never empty
    const c = this._config,
      empty = !c.weather_entity && !(c.calendars || []).length;
    this._scene.config(c, c.demo === true || (c.demo !== false && empty));
    this._showcase.update(c.showcase === true);
  }

  set hass(hass) {
    this._hass = hass;
    this._scene.hass(hass);
    if (this._config) this._showcase.update(this._config.showcase === true);
  }

  get hass() {
    return this._hass;
  }

  set layout(l) {
    this._layoutName = l;
    if (this.isConnected) this._layout();
  }

  get layout() {
    return this._layoutName;
  }

  connectedCallback() {
    this._observer.observe(this);
    addEventListener('resize', this._measure);
    document.addEventListener('visibilitychange', this._visible);
    this._layout();
    requestAnimationFrame(this._measure);
    setTimeout(this._measure, 600);
    if (!document.hidden) this._scene.start();
  }

  disconnectedCallback() {
    this._observer.disconnect();
    removeEventListener('resize', this._measure);
    document.removeEventListener('visibilitychange', this._visible);
    this._showcase.stop();
    this._scene.stop();
  }

  _layout() {
    if (!this.isConnected || !this._config) return;
    const h = this._config.height;
    if (h) this.style.height = isNaN(h) ? String(h) : h + 'px';
    else if (this._layoutName === 'panel')
      this.style.height = Math.max(240, Math.floor(innerHeight - Math.max(0, this.getBoundingClientRect().top))) + 'px';
    else if (this._layoutName === 'grid') this.style.height = '100%';
    else
      this.style.height =
        Math.round(
          Math.min(Math.max(this.clientWidth * ((this._config.calendars || []).length ? 0.8 : 0.5), 200), 720),
        ) + 'px';
    this._size();
  }

  _size() {
    this._scene.resize(this.clientWidth, this.clientHeight);
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: 'full', rows: 8, min_columns: 6, min_rows: 3 };
  }

  // For trying things out in the browser console: card.show('ufo',3) at night, card.minute() builds the next minute
  show(kind, sky) {
    this._scene.show(kind, sky);
  }

  minute() {
    this._scene.minute();
  }
}

if (!customElements.get('hard-hat-clock')) {
  customElements.define('hard-hat-clock', HardHatClock);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'hard-hat-clock',
    name: 'Hard Hat Clock',
    description: 'A construction site where tiny workers rebuild the clock every minute, with weather and calendar',
    preview: true,
    documentationURL: 'https://github.com/Krispito23/hard-hat-clock',
  });
  console.info(
    '%c Hard Hat Clock %c ' + VERSION + ' ',
    'background:#ffd23f;color:#101828;font-weight:700',
    'background:#101828;color:#ffd23f',
  );
}

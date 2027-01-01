// Settings form. Home Assistant draws it from this description.
const DE = {
  weather_entity: 'Wetter',
  calendars: 'Kalender',
  entity: 'Entität',
  name: 'Name',
  color: 'Farbe',
  icon: 'Symbol (Emoji)',
  _site: 'Auf der Baustelle',
  rain_entity: 'Regentonne: Regensensor',
  solar_entity: 'Solarpanel: Leistung, Sonnenstrahlung oder Sonnenstunden',
  solar_yield_entity: 'Solarpanel: Ertrag heute (freiwillig)',
  wind_entity: 'Windhose: Windsensor',
  temperature_entity: 'Thermometer am Kran: Außentemperatur',
  temperature_minmax: 'Thermometer anzeigen',
  _boards: 'Schilder und Mülltonnen',
  signs: 'Schilder (bis zu vier gleichzeitig, die oberen haben Vorrang)',
  hide_when: 'Ausblenden bei (z. B. Standby, aus, < 5)',
  bin_calendars: 'Müllkalender',
  keyword: 'Stichwort im Müllkalender',
  bins: 'Mülltonnen (freiwillig, mit Müllkalender meist nicht nötig; sobald hier etwas steht, erscheinen nur diese)',
  bin_days: 'Tonnen so viele Tage vorher zeigen',
  warning_entities: 'Wetterwarnungen',
  dwd_online: 'Warnungen des DWD aus dem Internet holen',
  _tower: 'Leuchtschild am Hochhaus',
  sign_content: 'Inhalt',
  sign_entity: 'Entität für das Leuchtschild',
  sign_text: 'Eigener Text',
  sign_name: 'Untere Zeile',
  sign_icon: 'Symbol (Emoji)',
  sign_color: 'Farbe',
  _banner: 'Banner am Doppeldecker',
  banner_text: 'Text oder Anlass',
  banner_date: 'Countdown bis',
  mode: 'Betriebsart',
  building: 'Rohbau im Hintergrund zeigen',
  traffic_light_entity: 'Ampel: Sensor',
  traffic_light_yellow: 'Ampel: Gelb ab',
  traffic_light_red: 'Ampel: Rot ab',
  _fun: 'Uhr und Überraschungen',
  center: 'Mitte der Uhr',
  frequency: 'Überraschungen',
  hide: 'Nicht zeigen',
  seasonal_decoration: 'Saisonale Deko',
  _more: 'Darstellung',
  language: 'Sprache',
  time_format: 'Uhrzeit',
  height: 'Höhe in Pixeln',
  demo: 'Beispieldaten zeigen',
  showcase: 'Vorführmodus: Knöpfe in der Karte zeigen',
};

const EN = {
  weather_entity: 'Weather',
  calendars: 'Calendars',
  entity: 'Entity',
  name: 'Name',
  color: 'Color',
  icon: 'Icon (emoji)',
  _site: 'On the site',
  rain_entity: 'Rain barrel: rain sensor',
  solar_entity: 'Solar panel: power, irradiance or sunshine hours',
  solar_yield_entity: 'Solar panel: yield today (optional)',
  wind_entity: 'Windsock: wind sensor',
  temperature_entity: 'Thermometer on the crane: outdoor temperature',
  temperature_minmax: 'Show the thermometer',
  _boards: 'Signs and bins',
  signs: 'Signs (up to four at a time, the first ones come first)',
  hide_when: 'Hide when (e.g. Standby, off, < 5)',
  bin_calendars: 'Waste calendars',
  keyword: 'Keyword in the waste calendar',
  bins: 'Waste bins (optional, usually not needed with a waste calendar; once you add any, only these appear)',
  bin_days: 'Show the bins this many days ahead',
  warning_entities: 'Weather warnings',
  dwd_online: 'Fetch German weather service (DWD) warnings online',
  _tower: 'Neon sign on the tower',
  sign_content: 'Content',
  sign_entity: 'Entity for the neon sign',
  sign_text: 'Your text',
  sign_name: 'Second line',
  sign_icon: 'Icon (emoji)',
  sign_color: 'Color',
  _banner: 'Banner behind the biplane',
  banner_text: 'Text or occasion',
  banner_date: 'Countdown to',
  mode: 'Mode',
  building: 'Show the building shell in the background',
  traffic_light_entity: 'Traffic light: sensor',
  traffic_light_yellow: 'Traffic light: yellow from',
  traffic_light_red: 'Traffic light: red from',
  _fun: 'Clock and surprises',
  center: 'Center of the clock',
  frequency: 'Surprises',
  hide: 'Do not show',
  seasonal_decoration: 'Seasonal decoration',
  _more: 'Appearance',
  language: 'Language',
  time_format: 'Time format',
  height: 'Height in pixels',
  demo: 'Show example data',
  showcase: 'Showcase mode: show buttons in the card',
};

const HELP_DE = {
  weather_entity:
    'Bestimmt den Himmel, das Leuchtschild und die Vorhersage im Kalender. Keine Wetter-Entität ausgewählt: Der Himmel bleibt klar und es gibt keine Vorhersage.',
  calendars:
    'Jeder Kalender bekommt einen Namen und eine Farbe. Kein Kalender ausgewählt: Die Baustelle füllt die ganze Karte.',
  rain_entity:
    'Die Tonne zeigt den Regen von heute und ist bei 20 mm voll. Kein Sensor ausgewählt: Die Regentonne wird nicht angezeigt.',
  solar_entity:
    'Der Sensor bestimmt, was am Panel steht. Leistung deiner Solaranlage (W, kW): Du siehst, was sie gerade liefert, und die Zellen leuchten entsprechend hell. Sonnenstrahlung (W/m², Lux): Die Karte zählt daraus die Sonnenstunden von heute. Fertige Sonnenstunden (h, min) werden übernommen. Kein Sensor ausgewählt: Das Solarpanel wird nicht angezeigt.',
  solar_yield_entity:
    'Sensor für den Ertrag des Tages (Wh, kWh), der um Mitternacht neu beginnt. Er wird abends angezeigt, sobald deine Anlage nichts mehr liefert. Ohne Leistungssensor steht er den ganzen Tag da.',
  wind_entity:
    'Kein Sensor ausgewählt: Die Windhose nimmt den Wind aus der Wetter-Entität. Hat auch die keinen Wind, wird die Windhose nicht angezeigt.',
  temperature_entity:
    'Zeigt die Temperatur von jetzt und den Höchst- und Tiefstwert von heute. Kein Sensor ausgewählt: Das Thermometer wird nicht angezeigt.',
  temperature_minmax: 'Ausgeschaltet: Das ganze Thermometer verschwindet, auch wenn ein Sensor ausgewählt ist.',
  building:
    'Das Haus hinter der Baustelle wächst jeden Tag ein Stück: erst die Stützen, dann die Decke, dann Wand und Fenster. Am Monatsende ist ein Stockwerk fertig, am 1. Januar beginnt es von vorn. Ausgeschaltet: Der Rohbau wird nicht angezeigt. Im Hochformat ist dafür kein Platz.',
  traffic_light_entity:
    'Eine Ampel auf der Plattform zeigt diesen Sensor in Grün, Gelb oder Rot, zum Beispiel CO₂, Luftfeuchtigkeit oder den Stand eines Akkus. Kein Sensor ausgewählt: Die Ampel wird nicht angezeigt. Im Hochformat ist dafür kein Platz.',
  traffic_light_yellow: 'Ab diesem Wert leuchtet die Ampel gelb. Nichts eingetragen: Gelb wird ausgelassen.',
  traffic_light_red:
    'Ab diesem Wert leuchtet die Ampel rot. Sind kleine Werte schlecht, trage hier die kleinere Zahl ein: Bei Gelb 40 und Rot 20 wird die Ampel ab 40 abwärts gelb und ab 20 abwärts rot.',
  mode: 'Normal: alles bewegt sich, ab und zu kommt eine Überraschung. Minimal: Die Arbeiter bauen die Uhr weiter um, aber es gibt keine Überraschungen. Minimal plus: nur die Uhr mit zwei Punkten in der Mitte und deine Sensoren, nichts bewegt sich. Kalender, Schilder, Mülltonnen und saisonale Deko bleiben immer.',
  bin_calendars:
    'Die Tonnen werden automatisch aus diesem Kalender erkannt: Bio, Papier, Gelbe Tonne, Restmüll und Glas. Geeignet sind zum Beispiel Waste Collection Schedule, eine ICS-Datei oder dein Familienkalender.',
  bins: 'Freiwillig, mit einem Müllkalender meist nicht nötig. Nur für eigene Namen, Farben oder Sensoren: je Tonne ein Stichwort aus dem Müllkalender oder ein Sensor. Sobald hier etwas steht, erscheinen nur diese Tonnen.',
  bin_days:
    'Von 0 bis 14. Bei 0 stehen die Tonnen nur am Abholtag bis mittags draußen. Nichts eingetragen: fünf Tage vorher. Liegen mehrere Abholtage in dieser Zeit, bekommt jeder sein eigenes Schild, soweit Platz ist.',
  warning_entities:
    'Sensoren der Integrationen DWD-Wetterwarnungen oder Meteoalarm. Kein Sensor ausgewählt: Warnungen erscheinen nur, wenn der Schalter darunter an ist.',
  dwd_online: 'Schickt dafür den gerundeten Standort von Home Assistant an api.brightsky.dev.',
  seasonal_decoration:
    'Weihnachtsbaum, Adventskerzen, Halloween, Ostern und Maibaum, jeweils zur passenden Zeit. Ausgeschaltet: nichts davon erscheint.',
  sign_entity: 'Wird nur gebraucht, wenn beim Inhalt „Entität“ ausgewählt ist.',
  banner_text: 'Kein Text eingetragen: Der Doppeldecker zeigt einen Gruß.',
  banner_date:
    'Mit Datum steht auf dem Banner „Noch 12 Tage bis …“. Kein Datum ausgewählt: Es steht nur der Text darauf.',
  height: 'Keine Höhe eingetragen: Die Karte wählt die passende Höhe selbst.',
  demo: 'Zeigt erfundene Werte statt deiner eigenen.',
  showcase:
    'Mit den Knöpfen kannst du Umbau, Überraschungen, Himmel und Zeitraffer sofort ansehen. Deine Werte bleiben echt, danach läuft wieder die echte Uhrzeit.',
};

const HELP_EN = {
  weather_entity:
    'Drives the sky, the neon sign and the forecast in the calendar. No weather entity selected: the sky stays clear and there is no forecast.',
  calendars: 'Give every calendar a name and a color. No calendar selected: the site fills the whole card.',
  rain_entity:
    'The barrel shows the rain of today and is full at 20 mm. No sensor selected: the rain barrel is not shown.',
  solar_entity:
    'The sensor decides what the panel shows. Power of your solar system (W, kW): what it delivers right now, and the cells light up accordingly. Irradiance (W/m², lux): the card counts today’s sunshine hours from it. Ready-made sunshine hours (h, min) are shown as they are. No sensor selected: the solar panel is not shown.',
  solar_yield_entity:
    'Sensor for today’s yield (Wh, kWh) that starts over at midnight. It is shown in the evening, once your system stops delivering. Without a power sensor it is shown all day.',
  wind_entity:
    'No sensor selected: the windsock uses the wind of the weather entity. If that has no wind either, the windsock is not shown.',
  temperature_entity:
    'Shows the current temperature and the high and low of today. No sensor selected: the thermometer is not shown.',
  temperature_minmax: 'Switched off: the whole thermometer disappears, even if a sensor is selected.',
  building:
    'The building behind the site grows a little every day: first the columns, then the slab, then wall and windows. At the end of the month one storey is finished, on January 1 it starts over. Switched off: the building is not shown. There is no room for it in portrait.',
  traffic_light_entity:
    'A traffic light on the platform shows this sensor in green, yellow or red, for example CO₂, humidity or the charge of a battery. No sensor selected: the traffic light is not shown. There is no room for it in portrait.',
  traffic_light_yellow: 'From this value on the light is yellow. Nothing entered: yellow is skipped.',
  traffic_light_red:
    'From this value on the light is red. If low values are bad, enter the smaller number here: with yellow 40 and red 20 the light turns yellow at 40 and below, and red at 20 and below.',
  mode: 'Normal: everything moves and a surprise comes by now and then. Minimal: the workers keep rebuilding the clock, but there are no surprises. Minimal plus: only the clock with two dots in the middle and your sensors, nothing moves. Calendar, signs, bins and seasonal decoration always stay.',
  bin_calendars:
    'The bins are recognized automatically from this calendar: organic, paper, recycling, trash and glass. Suitable are for example Waste Collection Schedule, an ICS file or your family calendar.',
  bins: 'Optional, usually not needed with a waste calendar. Only for your own names, colors or sensors: each bin uses a keyword from the waste calendar or a sensor. As soon as you add one here, only these bins appear.',
  bin_days:
    'From 0 to 14. With 0 the bins are only out on the day of the collection, until noon. Nothing entered: five days ahead. If several collection days fall into this time, each gets its own sign, as far as there is room.',
  warning_entities:
    'Sensors of the DWD Weather Warnings or Meteoalarm integrations. No sensor selected: warnings only appear if the switch below is on.',
  dwd_online: 'Sends the rounded location of Home Assistant to api.brightsky.dev.',
  seasonal_decoration:
    'Christmas tree, Advent candles, Halloween, Easter and maypole, each at its time of the year. Switched off: none of them appear.',
  sign_entity: 'Only needed if the content is set to "Entity".',
  banner_text: 'No text entered: the biplane shows a greeting.',
  banner_date: 'With a date the banner says "12 days until …". No date selected: it shows just the text.',
  height: 'No height entered: the card picks a suitable height.',
  demo: 'Shows made-up values instead of your own.',
  showcase:
    'The buttons let you watch the rebuild, surprises, sky and time lapse right away. Your values stay real, and afterwards the clock returns to the real time.',
};

const german = () => {
  const ha = document.querySelector('home-assistant'),
    l =
      (ha && ha.hass && ((ha.hass.locale && ha.hass.locale.language) || ha.hass.language)) ||
      navigator.language ||
      'en';
  return /^de/.test(l);
};

const list = (de, ...o) => ({
  select: { mode: 'dropdown', options: o.map(([value, d, e]) => ({ value, label: de ? d : e })) },
});

const COLORS = [
  ['#2e7d32', 'Grün', 'Green'],
  ['#8bc34a', 'Hellgrün', 'Light green'],
  ['#1e88e5', 'Blau', 'Blue'],
  ['#59c8ff', 'Hellblau', 'Light blue'],
  ['#ab47bc', 'Lila', 'Purple'],
  ['#ff6c92', 'Rosa', 'Pink'],
  ['#e53935', 'Rot', 'Red'],
  ['#ff9800', 'Orange', 'Orange'],
  ['#ffd23f', 'Gelb', 'Yellow'],
  ['#90a4ae', 'Grau', 'Gray'],
];

const NEON = [
  ['#ffd23f', 'Gelb', 'Yellow'],
  ['#5dff8a', 'Grün', 'Green'],
  ['#59e6ff', 'Blau', 'Blue'],
  ['#ff6a5a', 'Rot', 'Red'],
  ['#ff8af0', 'Rosa', 'Pink'],
  ['#ffffff', 'Weiß', 'White'],
];

export const SURPRISES = [
  ['animals', 'Wildtiere (Eule, Fledermäuse, Fuchs …)', 'Wild animals (owl, bats, fox …)'],
  ['balloon', 'Heißluftballon', 'Balloon'],
  ['bike', 'Fahrrad vor dem Mond', 'Bike in front of the moon'],
  ['biplane', 'Doppeldecker', 'Biplane'],
  ['birds', 'Vogelschwarm', 'Flock of birds'],
  ['cat', 'Katze', 'Cat'],
  ['clock_out', 'Feierabend an der Stechuhr', 'Clocking out'],
  ['fighters', 'Sternenjäger', 'Star fighters'],
  ['fireworks', 'Feuerwerk', 'Fireworks'],
  ['helicopter', 'Hubschrauber', 'Helicopter'],
  ['lunch', 'Mittagspause', 'Lunch break'],
  ['meteor_shower', 'Sternschnuppenregen', 'Meteor shower'],
  ['pigeons', 'Tauben auf dem Kran', 'Pigeons on the crane'],
  ['plane', 'Flugzeug', 'Plane'],
  ['shooting_star', 'Sternschnuppe', 'Shooting star'],
  ['sparrows', 'Spatzen auf der Plattform', 'Sparrows on the platform'],
  ['ufo', 'Ufo', 'UFO'],
  ['windows', 'Bilder im Hochhaus', 'Pictures in the tower windows'],
];

export function configForm() {
  const de = german(),
    L = de ? DE : EN,
    HELP = de ? HELP_DE : HELP_EN,
    text = { text: {} };
  const f = (entity, extra) => ({ name: entity, selector: { entity: extra || {} } });
  const group = (name, icon, schema) => ({ type: 'expandable', name, title: L[name], icon, flatten: true, schema });
  const objects = (name, label_field, fields) => ({
    name,
    selector: { object: { multiple: true, label_field, description_field: 'entity', fields } },
  });
  const field = (name, selector, required) => ({
    [name]: { label: L[name], selector, ...(required ? { required: true } : {}) },
  });
  return {
    schema: [
      f('weather_entity', { filter: { domain: 'weather' } }),
      objects('calendars', 'name', {
        ...field('entity', { entity: { filter: { domain: 'calendar' } } }, true),
        ...field('name', text),
        ...field('color', list(de, ...COLORS)),
      }),
      group('_site', 'mdi:crane', [
        f('rain_entity', { filter: { domain: 'sensor', device_class: 'precipitation' } }),
        f('solar_entity', {
          filter: [{ domain: 'sensor', device_class: ['power', 'energy', 'irradiance', 'illuminance', 'duration'] }],
        }),
        f('solar_yield_entity', { filter: [{ domain: 'sensor', device_class: 'energy' }] }),
        f('wind_entity', { filter: [{ domain: 'sensor', device_class: 'wind_speed' }, { domain: 'weather' }] }),
        f('temperature_entity', { filter: { domain: 'sensor', device_class: 'temperature' } }),
        { name: 'temperature_minmax', default: true, selector: { boolean: {} } },
        { name: 'building', default: true, selector: { boolean: {} } },
        f('traffic_light_entity', { filter: { domain: ['sensor', 'number', 'input_number'] } }),
        {
          type: 'grid',
          name: '',
          flatten: true,
          schema: ['traffic_light_yellow', 'traffic_light_red'].map(name => ({
            name,
            selector: { number: { mode: 'box', step: 'any' } },
          })),
        },
      ]),
      group('_boards', 'mdi:sign-text', [
        objects('signs', 'name', {
          ...field('entity', { entity: {} }, true),
          ...field('name', text),
          ...field('icon', text),
          ...field('color', list(de, ...COLORS)),
          ...field('hide_when', text),
        }),
        f('bin_calendars', { multiple: true, filter: { domain: 'calendar' } }),
        objects('bins', 'name', {
          ...field('name', text, true),
          ...field('keyword', text),
          ...field('entity', { entity: { filter: { domain: 'sensor' } } }),
          ...field(
            'color',
            list(
              de,
              ['black', 'Schwarz', 'Black'],
              ['yellow', 'Gelb', 'Yellow'],
              ['brown', 'Braun', 'Brown'],
              ['blue', 'Blau', 'Blue'],
              ['green', 'Grün', 'Green'],
              ['red', 'Rot', 'Red'],
              ['orange', 'Orange', 'Orange'],
            ),
          ),
        }),
        {
          name: 'bin_days',
          selector: { number: { min: 0, max: 14, mode: 'box', unit_of_measurement: de ? 'Tage' : 'days' } },
        },
        f('warning_entities', {
          multiple: true,
          filter: [{ integration: 'dwd_weather_warnings' }, { integration: 'meteoalarm' }],
        }),
        { name: 'dwd_online', selector: { boolean: {} } },
      ]),
      group('_tower', 'mdi:office-building', [
        {
          name: 'sign_content',
          selector: list(
            de,
            ['weather', 'Wetter', 'Weather'],
            ['entity', 'Entität', 'Entity'],
            ['countdown', 'Countdown vom Banner', 'Countdown from the banner'],
            ['text', 'Eigener Text', 'Your text'],
            ['none', 'Kein Hochhaus', 'No tower'],
          ),
        },
        f('sign_entity'),
        {
          type: 'grid',
          name: '',
          flatten: true,
          schema: [
            { name: 'sign_text', selector: text },
            { name: 'sign_name', selector: text },
            { name: 'sign_icon', selector: text },
            { name: 'sign_color', selector: list(de, ...NEON) },
          ],
        },
      ]),
      group('_banner', 'mdi:airplane', [
        { name: 'banner_text', selector: text },
        { name: 'banner_date', selector: { date: {} } },
      ]),
      group('_fun', 'mdi:party-popper', [
        {
          name: 'mode',
          selector: list(
            de,
            ['normal', 'Normal', 'Normal'],
            ['minimal', 'Minimal', 'Minimal'],
            ['minimal_plus', 'Minimal plus', 'Minimal plus'],
          ),
        },
        {
          name: 'center',
          selector: list(
            de,
            ['hourly', 'Stündlich neu', 'Changes every hour'],
            ['wall', 'Mauer', 'Brick wall'],
            ['mixer', 'Betonmischer', 'Concrete mixer'],
            ['jackhammer', 'Presslufthammer', 'Jackhammer'],
            ['traffic_light', 'Ampel', 'Traffic light'],
            ['hourglass', 'Sanduhr', 'Hourglass'],
            ['dots', 'Punkte', 'Dots'],
          ),
        },
        {
          name: 'frequency',
          selector: list(de, ['rare', 'Selten', 'Rare'], ['normal', 'Normal', 'Normal'], ['often', 'Oft', 'Often']),
        },
        {
          name: 'hide',
          selector: {
            select: { multiple: true, options: SURPRISES.map(([value, d, e]) => ({ value, label: de ? d : e })) },
          },
        },
        { name: 'seasonal_decoration', default: true, selector: { boolean: {} } },
      ]),
      group('_more', 'mdi:palette', [
        {
          name: 'language',
          selector: list(
            de,
            ['auto', 'Wie Home Assistant', 'Like Home Assistant'],
            ['de', 'Deutsch', 'German'],
            ['en', 'Englisch', 'English'],
          ),
        },
        {
          name: 'time_format',
          selector: list(
            de,
            ['auto', 'Wie Home Assistant', 'Like Home Assistant'],
            ['24', '24 Stunden', '24 hours'],
            ['12', '12 Stunden', '12 hours'],
          ),
        },
        { name: 'height', selector: { number: { min: 200, max: 3000, mode: 'box', unit_of_measurement: 'px' } } },
        { name: 'demo', selector: { boolean: {} } },
        { name: 'showcase', selector: { boolean: {} } },
      ]),
    ],
    computeLabel: s => L[s.name] || s.title || s.name,
    computeHelper: s => HELP[s.name],
  };
}

// First configuration when the card is added: picks what is obviously there
export function stubConfig(hass) {
  const s = (hass && hass.states) || {},
    ids = Object.keys(s),
    a = id => s[id].attributes || {},
    find = (cls, prefer, not) => {
      const l = ids.filter(id => /^sensor\./.test(id) && a(id).device_class === cls && !(not && not.test(id)));
      return l.find(id => prefer.test(id)) || '';
    };
  const c = {
    weather_entity: ids.find(id => /^weather\./.test(id)) || '',
    calendars: ids
      .filter(id => /^calendar\./.test(id))
      .slice(0, 4)
      .map((entity, i) => ({ entity, name: a(entity).friendly_name || entity, color: COLORS[[2, 0, 5, 7][i]][0] })),
    rain_entity: find('precipitation', /daily|today|heute|tag/i),
    solar_entity: find('irradiance', /./),
    wind_entity: find('wind_speed', /wind/i, /gust|böe|max/i),
    temperature_entity: find('temperature', /outdoor|outside|aussen|au_en|garten/i),
  };
  Object.keys(c).forEach(k => {
    if (!c[k] || (Array.isArray(c[k]) && !c[k].length)) delete c[k];
  });
  return c;
}

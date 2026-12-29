# Hard Hat Clock

An animated construction site for your Home Assistant dashboard. Every minute a crew of tiny workers climbs up and rebuilds the digits of the clock. Below the site there is room for your calendar, and your sensors become part of the scene.

> **Inspired by [SegmentCrew](https://github.com/pcupit/SegmentCrew).** The idea of tiny workers rebuilding a segment clock comes from this great project for the ESP32. Hard Hat Clock brings it to Home Assistant and adds to it.
>
> **Made with Claude.** This project was created entirely with [Claude](https://claude.ai), the AI assistant by Anthropic.

![The site by day](docs/day.png)
![The site at night](docs/night.png)

## The story behind it

I saw the SegmentCrew project on Instagram and wanted it as a screensaver for Home Assistant. Then more and more was added: weather, a calendar, a rain barrel, a cat. By now it is a dashboard of its own.

## What you see

- **Clock** built from beams that the workers and the crane swap every minute. The part in the middle changes every hour: brick wall, concrete mixer, jackhammer, traffic light or hourglass. You can also fix one, or use plain dots.
- **Sky** that follows the sun at your Home Assistant location, with moon phase, clouds, rain, snow, fog and lightning from your weather entity. Shooting stars need a clear sky.
- **Calendar** with the next days, a color for every calendar and the forecast for each day.
- **Neon sign** on the tower: weather, any entity, a countdown or your own text.
- **Rain barrel, solar panel, windsock and thermometer**, each driven by a sensor you choose. Without a sensor they are not there.
- **Signs** for any entity you like, **waste bins** a few days before collection, and **weather warnings**.
- **Surprises**: balloon, cat, helicopter, a UFO at night, a Christmas tree in December and more. Each one can be switched off.

## Installation

### Marketplace / HACS

Add `https://github.com/Krispito23/hard-hat-clock` as a custom repository of the type *Dashboard*, then download it.

### By hand

1. Copy `dist/hard-hat-clock.js` to `/config/www/`.
2. Open *Settings > Dashboards > three dots > Resources* and add `/local/hard-hat-clock.js` as a *JavaScript module*. If you do not see *Resources*, turn on advanced mode in your profile.
3. Reload the page and add the card *Hard Hat Clock*.

For a wall tablet, use a view of the type *Panel (single card)*. The card then fills the whole screen.

## Settings

Everything can be set in the card editor, in English and German. As long as neither weather nor a calendar is selected, the card shows example data.

```yaml
type: custom:hard-hat-clock
weather_entity: weather.home
calendars:
  - entity: calendar.family
    name: Family
    color: "#1e88e5"
rain_entity: sensor.rain_today
solar_entity: sensor.solar_radiation
wind_entity: sensor.wind_speed
temperature_entity: sensor.outdoor_temperature
signs:
  - entity: sensor.home_battery
    name: Home battery
    icon: 🔋
    color: "#8bc34a"
  - entity: sensor.dishwasher
    name: Dishwasher
    icon: 🍽️
    hide_when: standby, off
bin_calendars:
  - calendar.waste
banner_text: Vacation
banner_date: "2027-07-10"
```

| Option | Values | Default |
| --- | --- | --- |
| `weather_entity` | weather entity for sky, sign and forecast | |
| `calendars` | list of `entity`, `name`, `color` | |
| `rain_entity` | rain today or a total counter. The barrel shows the rain of today and is full at 20 mm | no barrel |
| `solar_entity` | W/m², lux or sunshine hours | no panel |
| `wind_entity` | wind sensor or weather entity | wind of the weather entity |
| `temperature_entity` | outdoor temperature, shown with the high and low of the day | no thermometer |
| `temperature_minmax` | `false` hides the whole thermometer, even if a sensor is selected | `true` |
| `signs` | list of `entity`, `name`, `icon`, `color`, `hide_when`, see below | |
| `bin_calendars` | list of calendars with waste collections, see below | |
| `bins` | list of `name`, `color` (black, yellow, brown, blue, green, red, orange) and either `keyword` or `entity`, see below | |
| `warning_entities` | sensors of DWD Weather Warnings or Meteoalarm | |
| `dwd_online` | `true` fetches German weather warnings online, see Privacy | `false` |
| `sign_content` | `weather`, `entity`, `countdown`, `text`, `none` | `weather` |
| `sign_entity`, `sign_text`, `sign_name`, `sign_icon`, `sign_color` | content of the neon sign | |
| `banner_text`, `banner_date` | banner behind the biplane, with a countdown if there is a date | |
| `center` | `hourly`, `wall`, `mixer`, `jackhammer`, `traffic_light`, `hourglass`, `dots` | `hourly` |
| `frequency` | `rare`, `normal`, `often` | `normal` |
| `hide` | surprises to leave out: `balloon`, `bike`, `biplane`, `birds`, `cat`, `clock_out`, `fighters`, `fireworks`, `helicopter`, `holidays`, `lunch`, `meteor_shower`, `pigeons`, `plane`, `shooting_star`, `spaceship`, `sparrows`, `ufo`, `windows` | |
| `christmas_tree` | `true` or `false`, first Advent to January 6 | `true` |
| `language`, `time_format` | `auto`, `de`, `en` and `auto`, `24`, `12` | `auto` |
| `height` | height in pixels | automatic |
| `demo` | `true` always shows example data | |
| `showcase` | `true` shows buttons for trying things out, see below | `false` |

### Showcase mode

Switch on `showcase` (in the editor under *Appearance*) to get a bar of buttons in the card: build the next minute, the big rebuild from 19:59 to 20:00, any surprise, the pictures in the tower, the part in the middle, the sky by day, evening or night, and a whole day as a time lapse. Your own values stay as they are. The bar folds up into a small 🎬 button, and the clock returns to the real time by itself.

### Signs

Up to four signs hang on the site at a time. You can list more, for example if some only appear when needed: the first ones in the list come first. A weather warning takes the place of the last sign while it lasts. Long names are cut off, so a short `name` looks best.

`hide_when` makes a sign disappear for certain states, separated by commas. Write them as Home Assistant shows or stores them, and use `<` or `>` for numbers: `standby, off` or `< 5`.

### Waste bins

The bins stand on the platform from five days before the collection until noon of that day. There are three ways to get the dates:

- **Calendar**: choose one or more calendars in `bin_calendars`. That can be the calendar of [Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule) or your family calendar. Organic, paper, recycling, trash and glass are recognized by their usual English and German names.
- **ICS file**: add it to Home Assistant as a calendar first, with *Waste Collection Schedule* or the *Remote calendar* integration, then choose that calendar.
- **Sensor**: give a bin an `entity`. The state may be "in 3 days", "tomorrow", a number of days or a date.

For your own names and colors, list the bins. `keyword` is the text to look for in the calendar, several are separated by commas:

```yaml
bin_calendars:
  - calendar.waste
bins:
  - name: Bulky waste
    keyword: bulky, furniture
    color: orange
  - name: Paper bin
    entity: sensor.paper_bin
    color: blue
```

## Privacy

The card talks only to your Home Assistant. The one exception is `dwd_online`: it sends the rounded location of your Home Assistant to `api.brightsky.dev`, a public interface to the data of the German weather service. It is off by default.

## Extensions

A second script can add its own signs or change calendar entries, without touching this card:

```js
window.hardHatClockPlugins = window.hardHatClockPlugins || [];
window.hardHatClockPlugins.push({
  colors: {Anna: '#ff6c92'},               // colors for people
  event(entry, raw, calendar) {            // change name, icon, leute (people) or set hide
    if (/dentist/i.test(entry.name)) entry.leute = ['Anna'];
  },
  boards(hass, api) {                      // extra signs, 94 units wide
    const s = hass.states['sensor.door'];
    return s ? [{height: 25, color: '#ff9800', draw: (x, y, u) => api.label(s.state, x + 10 * u, y + 16 * u, 11 * u, api.INK, 'left', 800, 70 * u)}] : [];
  }
});
```

## Deutsch

Eine animierte Baustelle als Karte für Home Assistant: Kleine Bauarbeiter bauen jede Minute die Uhr um, darunter steht der Kalender. Wetter, Regentonne, Solarpanel, Windhose, Thermometer, Schilder und Mülltonnen richten sich nach den Entitäten, die du in den Einstellungen der Karte auswählst. Die Oberfläche ist auf Deutsch, wenn Home Assistant auf Deutsch steht. Im Vorführmodus (Einstellungen der Karte, *Darstellung*) erscheinen Knöpfe, mit denen du Umbau, Überraschungen, Himmel und Zeitraffer sofort ansehen kannst.

Die Idee stammt von [SegmentCrew](https://github.com/pcupit/SegmentCrew), einer Uhr für den ESP32. Dieses Projekt wurde komplett mit [Claude](https://claude.ai) erstellt.

**Wie es dazu kam:** Ich habe das Projekt von SegmentCrew auf Instagram gesehen und wollte es als Bildschirmschoner für Home Assistant. Und dann kam immer mehr dazu.

**Urheberrecht:** Wenn sich jemand in seinen Urheberrechten verletzt fühlt, kann er sich gerne melden, am einfachsten über ein [Issue](https://github.com/Krispito23/hard-hat-clock/issues).

## Development

`npm install`, then `npm run build` writes `dist/hard-hat-clock.js`.

## Credits and license

MIT License. The clock, the workers and their choreography are based on [SegmentCrew](https://github.com/pcupit/SegmentCrew) for the ESP32, Copyright (c) 2026 SegmentCrew contributors. See [LICENSE](LICENSE).

If you feel that this project infringes your copyright, please get in touch by opening an [issue](https://github.com/Krispito23/hard-hat-clock/issues).

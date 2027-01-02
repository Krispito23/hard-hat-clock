<img src="https://raw.githubusercontent.com/Krispito23/hard-hat-clock/main/docs/logo.png" alt="Hard Hat Clock logo" width="110" align="right">

# Hard Hat Clock for Home Assistant

🇩🇪 [Deutsche Anleitung](#deutsch)

An animated construction site for your Home Assistant dashboard. Every minute a crew of tiny workers climbs up and rebuilds the digits of the clock. Below the site there is room for your calendar, and your sensors become part of the scene.

**Works best in landscape format**, for example on a wall tablet. It also runs on a phone held upright, but there is less room, so some details are missing.

> **Inspired by [SegmentCrew](https://github.com/pcupit/SegmentCrew).** The idea of tiny workers rebuilding a segment clock comes from this great project for the ESP32. Hard Hat Clock brings it to Home Assistant and adds to it.
>
> **Made with Claude.** This project was created entirely with [Claude](https://claude.ai), the AI assistant by Anthropic.

![The site by day](docs/day.png)
![The site at night](docs/night.png)

## The story behind it

I saw the SegmentCrew project on Instagram and wanted it as a screensaver for Home Assistant. Then more and more was added: weather, a calendar, a rain barrel, a cat. By now it is a dashboard of its own.

## What you see

- **Clock** built from beams that the workers and the crane swap every minute. The part in the middle changes every hour: brick wall, concrete mixer, jackhammer, traffic light or hourglass. You can also fix one, or use plain dots.
- **Sky** that follows the sun at your Home Assistant location, pink in the morning and orange in the evening, with moon phase, clouds, rain, snow, fog and lightning from your weather entity. Shooting stars need a clear sky.
- **Calendar** with the next days, a color for every calendar and the forecast for each day.
- **Neon sign** on the tower: weather, any entity, a countdown or your own text.
- **Rain barrel, solar panel, windsock and thermometer**, each driven by a sensor you choose. Without a sensor they are not there.
- **Signs** for any entity you like, **waste bins** a few days before collection, and **weather warnings**.
- **Surprises**: balloon, cat, helicopter, a UFO that has plans for the cat, and more. Each one can be switched off. They wait until the crew has finished rebuilding the clock.
- **A building shell** in the background that grows a little every day and by one storey every month. On January 1 it starts over.
- **Traffic light** for any sensor, with your own limits for yellow and red.
- **Three modes**: everything, no surprises, or no animation at all.
- **Seasonal decoration** for Christmas, Easter, May Day and Halloween, with one switch for all of it.
- **Wild animals**, one at a time: a squirrel leaps across the digits, a fox hunts at dusk, an owl sits on the hour, bats hang from the digits from April to October, and a raccoon searches the waste bin when one is out.

## Installation

You need an administrator account in Home Assistant. The card was tested with Home Assistant 2026.12.

### Step 1: Install the card

**With the Marketplace** (built into Home Assistant since 2026.11). It needs a free GitHub account, Home Assistant asks you to connect it.

[![Open Hard Hat Clock in the Marketplace of your Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Krispito23&repository=hard-hat-clock&category=plugin)

1. Click the button above and open the link in your Home Assistant.
2. The first time, Home Assistant shows a notice about community software and asks you to connect GitHub: you get a code and enter it at GitHub. Then click the button above once more.
3. Confirm that you want to add the repository.
4. Select *Install*, then *Install* again.
5. Reload the browser page when Home Assistant asks for it.

If the button does not work, open *Settings > Marketplace*, select *Add from link* at the top right and enter `https://github.com/Krispito23/hard-hat-clock`. If you are asked for a type, choose *Dashboard*.

**With HACS** (Home Assistant before 2026.11): open HACS, select the three dots and *Custom repositories*, enter the same address with the type *Dashboard*, then download the card and reload the page.

<details>
<summary><b>By hand</b>, without Marketplace or HACS</summary>

1. Download [`hard-hat-clock.js`](https://github.com/Krispito23/hard-hat-clock/raw/main/dist/hard-hat-clock.js) and copy it to the folder `/config/www/`. Create the folder if it does not exist and restart Home Assistant once in that case.
2. Open the [resources](https://my.home-assistant.io/redirect/lovelace_resources/) (*Settings > Dashboards > three dots > Resources*) and add `/local/hard-hat-clock.js?v=1` as a *JavaScript module*.
3. Reload the browser page.

For an update, replace the file and raise the number to `?v=2`, so that browsers do not keep the old version.

</details>

### Step 2: Put it on a dashboard

1. Open a dashboard and select the pencil at the top right.
2. Select *Add card* and search for *Hard Hat Clock*.
3. Choose your weather and your calendars and save. Everything else is optional.

As long as nothing is selected, the card shows example data, so you can look around first.

**For a wall tablet**, the card can fill the whole screen: while editing the dashboard, add a new view with the layout *Panel (single card)* and put the card there.

### If something does not work

| What you see | What helps |
| --- | --- |
| "Configuration error" instead of the card | The device still uses old files. Reload the page. In the Home Assistant app, close the app completely and open it again. |
| The card is not in the list | Reload the page. If it is still missing, check that `hard-hat-clock.js` is listed under [resources](https://my.home-assistant.io/redirect/lovelace_resources/). |
| An old version after an update | Reload the page or restart the app, on every device. |
| "Example data" at the bottom | Choose a weather entity or a calendar in the card settings. |
| No rain barrel, solar panel or thermometer | These only appear if you choose a sensor for them. |

Still stuck? Open an [issue](https://github.com/Krispito23/hard-hat-clock/issues) and say which Home Assistant version and device you use.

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
| `solar_entity` | the unit decides what the panel shows: W or kW is the current power, W/m² or lux is counted as sunshine hours, h or min is shown as sunshine hours, kWh as yield | no panel |
| `solar_yield_entity` | today's yield (Wh, kWh), shown in the evening once the system stops delivering | |
| `wind_entity` | wind sensor or weather entity | wind of the weather entity |
| `temperature_entity` | outdoor temperature, shown with the high and low of the day | no thermometer |
| `temperature_minmax` | `false` hides the whole thermometer, even if a sensor is selected | `true` |
| `building` | `false` hides the building shell in the background | `true` |
| `traffic_light_entity` | any sensor with a number, see below | no traffic light |
| `traffic_light_yellow`, `traffic_light_red` | limits for yellow and red | |
| `signs` | list of `entity`, `name`, `icon`, `color`, `hide_when`, see below | |
| `bin_calendars` | list of calendars with waste collections, see below | |
| `bins` | list of `name`, `color` (black, yellow, brown, blue, green, red, orange) and either `keyword` or `entity`, see below | |
| `bin_days` | how many days before the collection the bins appear, 0 to 14 | `5` |
| `warning_entities` | sensors of DWD Weather Warnings or Meteoalarm | |
| `dwd_online` | `true` fetches German weather warnings online, see Privacy | `false` |
| `sign_content` | `weather`, `entity`, `countdown`, `text`, `none` | `weather` |
| `sign_entity`, `sign_text`, `sign_name`, `sign_icon`, `sign_color` | content of the neon sign | |
| `banner_text`, `banner_date` | banner behind the biplane, with a countdown if there is a date | |
| `mode` | `normal`, `minimal`, `minimal_plus`, see below | `normal` |
| `center` | `hourly`, `wall`, `mixer`, `jackhammer`, `traffic_light`, `hourglass`, `dots` | `hourly` |
| `frequency` | `rare`, `normal`, `often` | `normal` |
| `hide` | surprises to leave out: `animals` (all wild animals), `balloon`, `bike`, `biplane`, `birds`, `cat`, `clock_out`, `fighters`, `fireworks`, `helicopter`, `lunch`, `meteor_shower`, `pigeons`, `plane`, `shooting_star`, `sparrows`, `ufo`, `windows` | |
| `seasonal_decoration` | `false` leaves out the Christmas tree, Advent candles, Halloween, Easter and maypole | `true` |
| `language`, `time_format` | `auto`, `de`, `en` and `auto`, `24`, `12` | `auto` |
| `height` | height in pixels | automatic |
| `demo` | `true` always shows example data | |
| `showcase` | `true` shows buttons for trying things out, see below | `false` |

### Mode

- `normal`: everything moves, and a surprise comes by now and then.
- `minimal`: the workers keep rebuilding the clock every minute, but there are no surprises.
- `minimal_plus`: only the clock with two dots in the middle and your sensors. The digits change without workers and nothing moves.

Calendar, signs, bins and seasonal decoration stay in every mode.

### Traffic light

The traffic light stands on the platform and shows a sensor in green, yellow or red, with the value on a small sign. The colors start at the limits you enter:

```yaml
traffic_light_entity: sensor.co2
traffic_light_yellow: 1000
traffic_light_red: 1400
```

If low values are the bad ones, enter the smaller number for red. With yellow 40 and red 20, a battery turns the light yellow at 40 and below, and red at 20 and below. Without limits all lamps stay dark. The traffic light and the building shell need a card in landscape format, in portrait there is no room for them.

### Tapping

- **Signs, neon sign, traffic light, rain barrel, solar panel, thermometer, wind sock and bins** open the Home Assistant dialog of their entity, with value and history. A weather warning fetched online shows its text.
- **Events** open a small window with time, place and description.
- **The arrows** next to the calendar, on a phone below it, show the following days. After a minute without a tap, today is back.

### Showcase mode

Switch on `showcase` (in the editor under *Appearance*) to get a bar of buttons in the card: build the next minute, the big rebuild from 19:59 to 20:00, any surprise, the pictures in the tower, the part in the middle, the sky in the morning, by day, in the evening or at night, and a whole day as a time lapse. Your own values stay as they are. The bar folds up into a small 🎬 button, and the clock returns to the real time by itself.

### Signs

Up to four signs hang on the site at a time. You can list more, for example if some only appear when needed: the first ones in the list come first. A weather warning takes the place of the last sign while it lasts. Long names are cut off, so a short `name` looks best.

`hide_when` makes a sign disappear for certain states, separated by commas. Write them as Home Assistant shows or stores them, and use `<` or `>` for numbers: `standby, off` or `< 5`.

### Waste bins

The bins stand on the platform from five days before the collection until noon of that day. `bin_days` changes the number of days. Bins for different collection days are shown together, each day with its own sign, as far as there is room. There are three ways to get the dates:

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

The card talks only to your Home Assistant. The one exception is `dwd_online`: it sends the rounded location of your Home Assistant to `api.brightsky.dev`, a public interface to the data of the German weather service. It is off by default. As with any request on the web, that service sees your IP address, and for a card in the browser also the address you open Home Assistant with. If you use the DWD integration of Home Assistant, pick its sensors as `warning_entities` instead and leave this off.

## Extensions

A second script can add its own signs and drawings or change calendar entries, without touching this card:

```js
window.hardHatClockPlugins = window.hardHatClockPlugins || [];
window.hardHatClockPlugins.push({
  colors: {Anna: '#ff6c92'},               // colors for people, also as a function of the card settings: config => ({...})
  event(entry, raw, calendar, config) {    // change name, icon, leute (people), location, description or set hide
    if (/dentist/i.test(entry.name)) entry.leute = ['Anna'];
  },
  boards(hass, api, config) {              // extra signs, 94 units wide. A tap opens entity. config: settings of this card
    const s = hass.states['sensor.door'];
    return s ? [{height: 25, color: '#ff9800', entity: 'sensor.door', draw: (x, y, u) => api.label(s.state, x + 10 * u, y + 16 * u, 11 * u, api.INK, 'left', 800, 70 * u)}] : [];
  },
  draw(hass, api, config) {                // extra drawing on the site, behind signs and bins
    const v = api.view;                    // left, right, ground, craneX, craneY, landscape, phone, night (0 to 1), snow, time, binSignRight
    api.box(v.right - 20, v.ground - 30, 12, 30, '#b08d62');   // x, y, width, height. Also api.disc(x, y, radius, color) and api.image(canvas, x, y, width, height)
    api.tap('sensor.door', v.right - 20, v.ground - 30, 12, 30);
  }
});
```

## Deutsch

Eine animierte Baustelle als Karte für Home Assistant: Kleine Bauarbeiter bauen jede Minute die Uhr um, darunter steht der Kalender. Wetter, Regentonne, Solarpanel, Windhose, Thermometer, Schilder und Mülltonnen richten sich nach den Entitäten, die du in den Einstellungen der Karte auswählst. Ab und zu kommen Überraschungen vorbei, vom Heißluftballon bis zu Eichhörnchen, Fuchs und Eule. Jede lässt sich abwählen. Im Hintergrund wächst ein Rohbau: jeden Tag ein Stück, jeden Monat ein Stockwerk, am 1. Januar beginnt er von vorn. Die Oberfläche ist auf Deutsch, wenn Home Assistant auf Deutsch steht. Im Vorführmodus (Einstellungen der Karte, *Darstellung*) erscheinen Knöpfe, mit denen du Umbau, Überraschungen, Himmel und Zeitraffer sofort ansehen kannst.

**Am besten funktioniert die Karte im Querformat**, zum Beispiel auf einem Tablet an der Wand. Sie läuft auch auf dem Handy im Hochformat, dort ist aber weniger Platz und einige Details fehlen.

### Schritt 1: Karte installieren

Du brauchst ein Administrator-Konto in Home Assistant. Getestet ist die Karte mit Home Assistant 2026.12.

**Mit dem Marketplace** (seit 2026.11 in Home Assistant eingebaut). Dafür ist ein kostenloses GitHub-Konto nötig, Home Assistant fragt nach der Verbindung.

[![Hard Hat Clock im Marketplace deines Home Assistant öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Krispito23&repository=hard-hat-clock&category=plugin)

1. Klicke auf den Knopf und öffne den Link in deinem Home Assistant.
2. Beim ersten Mal zeigt Home Assistant einen Hinweis zu Software aus der Community und bittet dich, GitHub zu verbinden: Du bekommst einen Code und gibst ihn bei GitHub ein. Klicke danach noch einmal auf den Knopf.
3. Bestätige, dass das Repository hinzugefügt werden soll.
4. Wähle *Installieren* und dann noch einmal *Installieren*.
5. Lade die Seite im Browser neu, wenn Home Assistant danach fragt.

Klappt der Knopf nicht, öffne *Einstellungen > Marketplace*, wähle oben rechts *Über Link hinzufügen* und gib `https://github.com/Krispito23/hard-hat-clock` ein. Wirst du nach dem Typ gefragt, wähle *Dashboard*.

**Mit HACS** (Home Assistant vor 2026.11): Öffne HACS, wähle die drei Punkte und *Benutzerdefinierte Repositories*, gib dieselbe Adresse mit dem Typ *Dashboard* ein, lade die Karte herunter und lade die Seite neu.

<details>
<summary><b>Von Hand</b>, ohne Marketplace und HACS</summary>

1. Lade [`hard-hat-clock.js`](https://github.com/Krispito23/hard-hat-clock/raw/main/dist/hard-hat-clock.js) herunter und lege die Datei in den Ordner `/config/www/`. Gibt es den Ordner noch nicht, lege ihn an und starte Home Assistant danach einmal neu.
2. Öffne die [Ressourcen](https://my.home-assistant.io/redirect/lovelace_resources/) (*Einstellungen > Dashboards > drei Punkte > Ressourcen*) und füge `/local/hard-hat-clock.js?v=1` als *JavaScript-Modul* hinzu.
3. Lade die Seite im Browser neu.

Bei einem Update ersetzt du die Datei und erhöhst die Zahl auf `?v=2`, damit die Browser nicht die alte Fassung behalten.

</details>

### Schritt 2: Karte ins Dashboard setzen

1. Öffne ein Dashboard und wähle oben rechts den Stift.
2. Wähle *Karte hinzufügen* und suche nach *Hard Hat Clock*.
3. Wähle dein Wetter und deine Kalender aus und speichere. Alles andere ist freiwillig.

Solange nichts ausgewählt ist, zeigt die Karte Beispieldaten. Du kannst dich also erst einmal umsehen.

**Für ein Tablet an der Wand** kann die Karte den ganzen Bildschirm füllen: Füge beim Bearbeiten des Dashboards eine neue Ansicht mit dem Layout *Panel (einzelne Karte)* hinzu und setze die Karte dort ein.

### Betriebsart

Unter *Uhr und Überraschungen* wählst du, wie viel los ist:

- **Normal**: Alles bewegt sich, ab und zu kommt eine Überraschung.
- **Minimal**: Die Arbeiter bauen die Uhr weiter jede Minute um, aber es gibt keine Überraschungen.
- **Minimal plus**: nur die Uhr mit zwei Punkten in der Mitte und deine Sensoren. Die Ziffern wechseln ohne Arbeiter und nichts bewegt sich.

Kalender, Schilder, Mülltonnen und saisonale Deko bleiben immer.

### Solarpanel

Der Sensor bestimmt, was am Panel steht. Mit der Leistung deiner Solaranlage (W oder kW) siehst du, was sie gerade liefert, und die Zellen leuchten entsprechend hell. Wählst du dazu den Ertrag des Tages (kWh), steht er abends da. Aus einem Strahlungssensor (W/m² oder Lux) zählt die Karte die Sonnenstunden von heute, fertige Sonnenstunden übernimmt sie.

### Ampel und Rohbau

Beides steht unter *Auf der Baustelle*. Die Ampel zeigt einen Sensor deiner Wahl in Grün, Gelb oder Rot und den Wert auf einem kleinen Schild, zum Beispiel CO₂ mit Gelb ab 1000 und Rot ab 1400. Sind kleine Werte schlecht, trage bei Rot die kleinere Zahl ein: Bei Gelb 40 und Rot 20 wird die Ampel ab 40 abwärts gelb und ab 20 abwärts rot. Ohne Sensor gibt es keine Ampel, ohne Grenzen bleiben alle Lampen dunkel. Den Rohbau blendest du mit einem Schalter aus. Im Hochformat ist für beides kein Platz.

### Antippen

- **Schilder, Leuchtschild, Ampel, Regentonne, Solarpanel, Thermometer, Windsack und Mülltonnen** öffnen das Fenster von Home Assistant mit Wert und Verlauf. Eine online geholte Wetterwarnung zeigt ihren Text.
- **Termine** öffnen ein kleines Fenster mit Uhrzeit, Ort und Beschreibung.
- **Die Pfeile** neben dem Kalender, am Handy darunter, zeigen die nächsten Tage. Nach einer Minute ohne Tippen steht wieder heute da.

### Wenn etwas nicht klappt

| Was du siehst | Was hilft |
| --- | --- |
| „Konfigurationsfehler“ statt der Karte | Das Gerät benutzt noch alte Dateien. Lade die Seite neu. In der Home-Assistant-App: App ganz schließen und neu öffnen. |
| Die Karte fehlt in der Auswahl | Lade die Seite neu. Fehlt sie immer noch, prüfe, ob `hard-hat-clock.js` unter [Ressourcen](https://my.home-assistant.io/redirect/lovelace_resources/) steht. |
| Nach einem Update erscheint die alte Fassung | Lade die Seite neu oder starte die App neu, und zwar auf jedem Gerät. |
| Unten steht „Beispieldaten“ | Wähle in den Einstellungen der Karte ein Wetter oder einen Kalender aus. |
| Regentonne, Solarpanel oder Thermometer fehlen | Sie erscheinen nur, wenn du einen Sensor dafür auswählst. |

Kommst du nicht weiter, schreib gern auf Deutsch ein [Issue](https://github.com/Krispito23/hard-hat-clock/issues) und nenne deine Home-Assistant-Version und dein Gerät.

### Hintergrund

Die Idee stammt von [SegmentCrew](https://github.com/pcupit/SegmentCrew), einer Uhr für den ESP32. Dieses Projekt wurde komplett mit [Claude](https://claude.ai) erstellt.

**Wie es dazu kam:** Ich habe das Projekt von SegmentCrew auf Instagram gesehen und wollte es als Bildschirmschoner für Home Assistant. Und dann kam immer mehr dazu.

**Urheberrecht:** Wenn sich jemand in seinen Urheberrechten verletzt fühlt, kann er sich gerne melden, am einfachsten über ein [Issue](https://github.com/Krispito23/hard-hat-clock/issues).

## Development

`npm install`, then `npm run build` writes `dist/hard-hat-clock.js`.

## Credits and license

MIT License. The clock, the workers and their choreography are based on [SegmentCrew](https://github.com/pcupit/SegmentCrew) for the ESP32, Copyright (c) 2026 SegmentCrew contributors. See [LICENSE](LICENSE).

If you feel that this project infringes your copyright, please get in touch by opening an [issue](https://github.com/Krispito23/hard-hat-clock/issues).

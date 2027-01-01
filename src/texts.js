// Texte der Karte. Die Karte nimmt die Sprache von Home Assistant, alles außer Deutsch zeigt Englisch.
export const TEXTE = {
  de: {
    termin: 'Termin',
    heute: 'Heute',
    morgen: 'Morgen',
    jetzt: 'Jetzt',
    bis: 'bis',
    ab: 'ab',
    nichts: 'Nichts geplant',
    leer: 'Noch keine Daten',
    inTagen: n => 'In ' + n + ' Tagen',
    kalWeg: 'Kalender gerade nicht erreichbar, neuer Versuch in 5 Minuten',
    kalTeil: 'Ein Teil der Kalender ist gerade nicht erreichbar',
    zurueck: 'Frühere Tage',
    weiter: 'Nächste Tage',
    schliessen: 'Schließen',
    uhr: ' Uhr',
    demo: 'Beispieldaten',
    akku: 'Hausakku',
    wohnen: 'Wohnzimmer',
    papier: 'Papiertonne',
    tonnen: { bio: 'Biotonne', papier: 'Papiertonne', gelb: 'Gelbe Tonne', rest: 'Restmüll', glas: 'Glas' },
    urlaub: 'Urlaub',
    feierabend: 'Feierabend!',
    noch: (n, s) => 'Noch ' + n + ' Tage bis ' + s,
    nochKurz: n => [n + ' Tage', 'bis '],
    lagen: {
      'clear-night': 'Klar',
      sunny: 'Sonnig',
      partlycloudy: 'Leicht bewölkt',
      cloudy: 'Bewölkt',
      fog: 'Nebel',
      rainy: 'Regen',
      pouring: 'Starkregen',
      lightning: 'Gewitter',
      'lightning-rainy': 'Gewitter',
      snowy: 'Schnee',
      'snowy-rainy': 'Schneeregen',
      hail: 'Hagel',
      windy: 'Windig',
      'windy-variant': 'Windig',
      exceptional: 'Unwetter',
    },
    geburtstag: n => (/geburtstag/i.test(n) ? n : 'Geburtstag ' + n),
    nikolaus: 'Nikolaus',
    weihnachten: 'Frohe Weihnachten',
    advent: n => n + '. Advent',
    rutsch: 'Guten Rutsch',
    prost: j => 'Prost ' + j,
    gruss: h =>
      h >= 4 && h < 11
        ? 'Moin'
        : h >= 11.5 && h < 13.5
          ? 'Mahlzeit'
          : h >= 16 && h < 19
            ? 'Feierabend'
            : h >= 21 || h < 4
              ? 'Gute Nacht'
              : 'Moin Moin',
    beispiele: [
      [0, 9, 10, 'Zahnarzt', 'Mia', 'Praxis am Markt', 'Versichertenkarte mitnehmen'],
      [0, 18, 19.5, 'Training', 'Ben'],
      [1, 0, 72, 'Urlaub', 'Anna'],
      [1, 16, 17, 'Friseur', 'Anna'],
      [2, 10, 11, 'Werkstatt', 'Ben'],
      [3, 19, 22, 'Grillen mit Nachbarn', 'Ben', 'Im Garten', 'Salat und Brot mitbringen'],
      [4, 0, 24, 'Geburtstag Oma', 'Mia'],
    ],
  },
  en: {
    termin: 'Event',
    heute: 'Today',
    morgen: 'Tomorrow',
    jetzt: 'Now',
    bis: 'until',
    ab: 'from',
    nichts: 'Nothing planned',
    leer: 'No data yet',
    inTagen: n => 'In ' + n + ' days',
    kalWeg: 'Calendars not reachable, trying again in 5 minutes',
    kalTeil: 'Some calendars are not reachable',
    zurueck: 'Earlier days',
    weiter: 'Next days',
    schliessen: 'Close',
    uhr: '',
    demo: 'Example data',
    akku: 'Home battery',
    wohnen: 'Living room',
    papier: 'Paper bin',
    tonnen: { bio: 'Organic bin', papier: 'Paper bin', gelb: 'Recycling', rest: 'Trash', glas: 'Glass' },
    urlaub: 'vacation',
    feierabend: 'Clocking out!',
    noch: (n, s) => n + ' days until ' + s,
    nochKurz: n => [n + ' days', 'until '],
    lagen: {
      'clear-night': 'Clear',
      sunny: 'Sunny',
      partlycloudy: 'Partly cloudy',
      cloudy: 'Cloudy',
      fog: 'Fog',
      rainy: 'Rain',
      pouring: 'Heavy rain',
      lightning: 'Thunderstorm',
      'lightning-rainy': 'Thunderstorm',
      snowy: 'Snow',
      'snowy-rainy': 'Sleet',
      hail: 'Hail',
      windy: 'Windy',
      'windy-variant': 'Windy',
      exceptional: 'Severe weather',
    },
    geburtstag: n => (/birthday/i.test(n) ? n : 'Birthday ' + n),
    nikolaus: 'Ho Ho Ho',
    weihnachten: 'Merry Christmas',
    advent: n => 'Advent ' + n,
    rutsch: 'Happy Holidays',
    prost: j => 'Happy ' + j,
    gruss: h =>
      h >= 4 && h < 11
        ? 'Good Morning'
        : h >= 11.5 && h < 13.5
          ? 'Lunch time'
          : h >= 16 && h < 19
            ? 'Good Evening'
            : h >= 21 || h < 4
              ? 'Good Night'
              : 'Hello',
    beispiele: [
      [0, 9, 10, 'Dentist', 'Mia', 'Market Square Practice', 'Bring the insurance card'],
      [0, 18, 19.5, 'Football', 'Ben'],
      [1, 0, 72, 'Vacation', 'Anna'],
      [1, 16, 17, 'Haircut', 'Anna'],
      [2, 10, 11, 'Garage', 'Ben'],
      [3, 19, 22, 'Barbecue with neighbours', 'Ben', 'In the garden', 'Bring salad and bread'],
      [4, 0, 24, "Grandma's birthday", 'Mia'],
    ],
  },
};

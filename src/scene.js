/*
 * Hard Hat Clock: the scene. Planning, poses and figures are ported from SegmentCrew
 * (https://github.com/pcupit/SegmentCrew), MIT License, Copyright (c) 2026 SegmentCrew contributors. See LICENSE.
 */
import { createState } from './scene/state.js';
import { addCore } from './scene/core.js';
import { addDigits } from './scene/digits.js';
import { addCanvas } from './scene/canvas.js';
import { addLayout } from './scene/layout.js';
import { addPlan } from './scene/plan.js';
import { addWeather } from './scene/weather.js';
import { addSky } from './scene/sky.js';
import { addWorkers } from './scene/workers.js';
import { addCrane } from './scene/crane.js';
import { addBuilding } from './scene/building.js';
import { addBins } from './scene/bins.js';
import { addTower } from './scene/tower.js';
import { addBackdrop } from './scene/backdrop.js';
import { addTap } from './scene/tap.js';
import { addSurprises } from './scene/surprises.js';
import { addForeman } from './scene/foreman.js';
import { addTv } from './scene/tv.js';
import { addAnimals } from './scene/animals.js';
import { addFlyers } from './scene/flyers.js';
import { addFireworks } from './scene/fireworks.js';
import { addCenter } from './scene/center.js';
import { addPlatform } from './scene/platform.js';
import { addSeason } from './scene/season.js';
import { addBreaks } from './scene/breaks.js';
import { addChristmas } from './scene/christmas.js';
import { addWindows } from './scene/windows.js';
import { addBirds } from './scene/birds.js';
import { addSigns } from './scene/signs.js';
import { addClock } from './scene/clock.js';
import { addEvents } from './scene/events.js';
import { addPopup } from './scene/popup.js';
import { addCalendar } from './scene/calendar.js';
import { addData } from './scene/data.js';
import { addBindata } from './scene/bindata.js';
import { addWarnings } from './scene/warnings.js';
import { addForecast } from './scene/forecast.js';
import { addSigndata } from './scene/signdata.js';
import { addExtensions } from './scene/extensions.js';
import { addDemo } from './scene/demo.js';
import { addSettings } from './scene/settings.js';
import { addShowcase } from './scene/showcase.js';
import { addMain } from './scene/main.js';

// Die Szene besteht aus Teilen, jedes in einer eigenen Datei unter scene/. Alle teilen sich app: darin stehen der
// Zustand dieser einen Karte (state.js) und die Funktionen der Teile. Die Reihenfolge zählt: Ein Teil holt sich am
// Anfang, was er von früheren braucht. Was erst später dazukommt, ruft er über app.name() auf.
const TEILE = [
  addDigits,
  addCanvas,
  addLayout,
  addPlan,
  addWeather,
  addSky,
  addWorkers,
  addCrane,
  addBuilding,
  addBins,
  addTower,
  addBackdrop,
  addTap,
  addSurprises,
  addForeman,
  addTv,
  addAnimals,
  addFlyers,
  addFireworks,
  addCenter,
  addPlatform,
  addSeason,
  addBreaks,
  addChristmas,
  addWindows,
  addBirds,
  addSigns,
  addClock,
  addEvents,
  addPopup,
  addCalendar,
  addData,
  addBindata,
  addWarnings,
  addForecast,
  addSigndata,
  addExtensions,
  addDemo,
  addSettings,
  addShowcase,
];

export function createScene(root) {
  const app = createState();
  addCore(app, root);
  TEILE.forEach(add => add(app));
  return addMain(app);
}

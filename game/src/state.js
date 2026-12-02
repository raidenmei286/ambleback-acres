// state.js — the whole game state and the season calendar's weather.
// One plain object, mutated by garden.js; render.js only reads it.
import { makeRng } from "./random.js";

export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = DAYS_PER_SEASON * 4;
export const DAY_SECONDS = 26;
export const BED_COUNT = 12;
export const OPEN_BEDS = 8;

export function seasonOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
}

// Seeded forecast for a whole year: 'sun' | 'cloud' | 'rain' | 'snow'.
export function makeForecast(seed) {
  const rng = makeRng(seed ^ 0xf00d);
  const out = [];
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const s = seasonOf(d);
    const r = rng();
    if (s === 0) out.push(r < 0.3 ? "rain" : r < 0.75 ? "sun" : "cloud");
    else if (s === 1) out.push(r < 0.7 ? "sun" : r < 0.9 ? "cloud" : "rain");
    else if (s === 2) out.push(r < 0.45 ? "cloud" : r < 0.8 ? "sun" : "rain");
    else out.push(r < 0.55 ? "snow" : r < 0.8 ? "cloud" : "sun");
  }
  return out;
}

export function emptyBed(locked) {
  return { crop: null, watered: false, dryDays: 0, locked: !!locked, pest: null, crow: false };
}

export function newGame(seed = 20261201) {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(emptyBed(i >= OPEN_BEDS));
  return {
    screen: "title",
    seed,
    rng: makeRng(seed),
    forecast: makeForecast(seed),
    day: 1,
    year: 1,
    dayT: 0.18,
    coins: 60,
    score: 0,
    seeds: { turnip: 3, carrot: 2, tomato: 0, corn: 0, pumpkin: 0, frostberry: 0 },
    crate: { turnip: 0, carrot: 0, tomato: 0, corn: 0, pumpkin: 0, frostberry: 0 },
    beds,
    selectedSeed: "turnip",
    cratePick: null,
    contentment: 55,
    order: null,
    upgrades: { sprinkler: false, scarecrow: false, bigcan: false, shellbeds: false },
    prices: { sprinkler: 80, scarecrow: 70, bigcan: 60, shellbeds: 150 },
    popups: [],
    motes: [],
    bubble: null,
    pour: null,
    gardener: { x: 455, y: 690, tx: 455, ty: 690, face: 1, tool: "none", toolT: 0 },
    hoverBed: -1,
    mouse: { x: 640, y: 400 },
    muted: false,
    banner: null,
    stats: { planted: 0, harvested: 0, earned: 0, fed: 0, orders: 0, shooed: 0 },
    time: 0,
  };
}

export function weatherToday(state) {
  return state.forecast[(state.day - 1) % YEAR_DAYS];
}

export function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color: color || "#2e2a26", t: 0 });
}

export function say(state, who, text, secs = 2.6) {
  state.bubble = { who, text, t: 0, secs };
}

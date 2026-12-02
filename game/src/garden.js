// garden.js — the keeper's work: every action a click can take, the dawn
// rollover that grows the garden, and the year's turn into the summary.
import { CROPS, CROP_BY_ID, stageOf } from "./crops.js";
import { DAY_SECONDS, DAYS_PER_SEASON, YEAR_DAYS, addPopup, say, seasonOf, weatherToday } from "./state.js";
import { bedCenter } from "./layout.js";
import { auraActive, lineFor } from "./tortoise.js";
import { sfx } from "./audio.js";

export function makeOrder(state) {
  const pool = CROPS.filter((c) => state.day >= c.loves * DAYS_PER_SEASON - 2 || c.loves === 0);
  const crop = pool[Math.floor(state.rng() * pool.length)];
  const count = 2 + Math.floor(state.rng() * 3);
  state.order = {
    id: crop.id, count, got: 0,
    reward: Math.round(crop.sell * count * 1.5),
  };
}

export function createActions(state) {
  const bedC = (i) => bedCenter(i);

  function plant(i) {
    const bed = state.beds[i];
    const id = state.selectedSeed;
    if (state.seeds[id] <= 0) { sfx.error(state); say(state, "keeper", "No seeds — click a packet to buy."); return; }
    state.seeds[id]--;
    bed.crop = { id, ticks: 0 };
    bed.watered = false; bed.dryDays = 0;
    state.stats.planted++;
    const c = bedC(i);
    addPopup(state, c.x, c.y - 40, CROP_BY_ID[id].name + " planted", "#3f7a34");
    state.gardener.tool = "seed"; state.gardener.toolT = 0.8;
    sfx.plant(state);
  }

  function water(i) {
    const bed = state.beds[i];
    bed.watered = true; bed.dryDays = 0;
    const c = bedC(i);
    state.pour = { bed: i, t: 0 };
    state.gardener.tool = "can"; state.gardener.toolT = 0.9;
    state.gardener.tx = c.x; state.gardener.ty = c.y + 74;
    for (let k = 0; k < 10; k++) {
      state.motes.push({ kind: "drop", x: c.x - 30 + state.rng() * 60, y: c.y - 66, vx: (state.rng() - 0.5) * 30, vy: 60 + state.rng() * 60, t: 0, life: 0.55 });
    }
    if (state.upgrades.bigcan) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      for (const j of [i - 1, i + 1, i - 4, i + 4]) {
        const nb = state.beds[j];
        if (!nb || nb.locked || !nb.crop) continue;
        const sameRow = Math.floor(j / 4) === row && Math.abs((j % 4) - col) === 1;
        const sameCol = (j % 4) === col && Math.abs(Math.floor(j / 4) - row) === 1;
        if (sameRow || sameCol) { nb.watered = true; nb.dryDays = 0; }
      }
    }
    sfx.water(state);
  }

  function harvest(i) {
    const bed = state.beds[i];
    const id = bed.crop.id;
    state.crate[id]++;
    state.stats.harvested++;
    state.score += 10;
    const c = bedC(i);
    addPopup(state, c.x, c.y - 52, "+1 " + CROP_BY_ID[id].name, "#b5761a");
    for (let k = 0; k < 8; k++) {
      state.motes.push({ kind: "spark", x: c.x, y: c.y - 20, vx: (state.rng() - 0.5) * 120, vy: -40 - state.rng() * 80, t: 0, life: 0.6 });
    }
    bed.crop = null; bed.watered = false; bed.dryDays = 0;
    state.gardener.tool = "basket"; state.gardener.toolT = 0.8;
    sfx.harvest(state);
  }

  function shoo(i) {
    const bed = state.beds[i];
    const c = bedC(i);
    if (bed.pest) {
      bed.pest = null;
      state.stats.shooed++;
      addPopup(state, c.x, c.y - 60, "Shoo!", "#7a4a9e");
      state.motes.push({ kind: "bug", x: c.x + 20, y: c.y - 30, vx: 190, vy: -160, t: 0, life: 0.8 });
      sfx.shoo(state);
    } else if (bed.crow) {
      bed.crow = false;
      state.stats.shooed++;
      addPopup(state, c.x, c.y - 60, "Scram, crow!", "#44403c");
      state.motes.push({ kind: "feather", x: c.x, y: c.y - 44, vx: 60, vy: -30, t: 0, life: 1.1 });
      sfx.shoo(state);
    }
  }

  return {
    start() {
      if (state.screen !== "title") return;
      state.screen = "play";
      if (!state.order) makeOrder(state);
      say(state, "tortoise", "Morning, keeper. The garden rides again.");
      sfx.day(state);
    },

    clickBed(i) {
      const bed = state.beds[i];
      if (bed.locked) { sfx.error(state); say(state, "keeper", "That shell-bed needs the Shell Beds upgrade."); return; }
      if (bed.pest || bed.crow) { shoo(i); return; }
      if (!bed.crop) { plant(i); return; }
      if (stageOf(bed.crop) === 3) { harvest(i); return; }
      if (!bed.watered) { water(i); return; }
      say(state, "keeper", "Watered and growing. Patience.");
    },

    clickSeed(n) {
      const crop = CROPS[n];
      if (!crop) return;
      if (state.seeds[crop.id] > 0) {
        state.selectedSeed = crop.id;
        sfx.click(state);
      } else if (state.coins >= crop.cost) {
        state.coins -= crop.cost;
        state.seeds[crop.id]++;
        state.selectedSeed = crop.id;
        sfx.coin(state);
      } else {
        sfx.error(state);
        say(state, "keeper", "Not enough coins for " + crop.name + " seeds.");
      }
    },

    clickCrate(n) {
      const crop = CROPS[n];
      if (!crop || state.crate[crop.id] <= 0) return;
      state.cratePick = state.cratePick === crop.id ? null : crop.id;
      sfx.click(state);
      if (state.cratePick) say(state, "keeper", "Now click Ambleback's head to feed her.");
    },

    clickHead() {
      if (state.cratePick && state.crate[state.cratePick] > 0) {
        const id = state.cratePick;
        state.crate[id]--;
        state.cratePick = null;
        state.contentment = Math.min(100, state.contentment + 11);
        state.stats.fed++;
        state.score += 5;
        addPopup(state, 1055, 150, "♥ " + CROP_BY_ID[id].name, "#c24d6d");
        for (let k = 0; k < 6; k++) {
          state.motes.push({ kind: "heart", x: 1000 + state.rng() * 110, y: 210, vx: (state.rng() - 0.5) * 24, vy: -34 - state.rng() * 26, t: 0, life: 1.2 });
        }
        sfx.feed(state);
      } else {
        say(state, "tortoise", lineFor(state));
        sfx.click(state);
      }
    },

    sellAll() {
      let total = 0;
      let items = 0;
      for (const c of CROPS) {
        const n = state.crate[c.id];
        if (!n) continue;
        total += n * c.sell;
        items += n;
        if (state.order && state.order.id === c.id) {
          state.order.got = Math.min(state.order.count, state.order.got + n);
        }
        state.crate[c.id] = 0;
      }
      if (!items) { sfx.error(state); return; }
      state.coins += total;
      state.stats.earned += total;
      state.score += total;
      addPopup(state, 1176, 606, "+" + total + "c", "#b5761a");
      sfx.coin(state);
      if (state.order && state.order.got >= state.order.count) {
        state.coins += state.order.reward;
        state.stats.earned += state.order.reward;
        state.stats.orders++;
        state.score += 50;
        addPopup(state, 1076, 452, "ORDER DONE +" + state.order.reward + "c", "#3f7a34");
        makeOrder(state);
      }
      state.cratePick = null;
    },

    buy(key) {
      if (state.upgrades[key]) return;
      const price = state.prices[key];
      if (state.coins < price) { sfx.error(state); say(state, "keeper", "Not enough coins yet."); return; }
      state.coins -= price;
      state.upgrades[key] = true;
      if (key === "shellbeds") for (const b of state.beds) b.locked = false;
      if (key === "scarecrow") for (const b of state.beds) b.crow = false;
      addPopup(state, 1076, 660, "Upgrade fitted!", "#3f7a34");
      sfx.coin(state);
    },

    sleep() {
      state.dayT = 1; // the update loop rolls the dawn over
    },

    toggleMute() {
      state.muted = !state.muted;
    },

    newYear() {
      state.year++;
      state.day = 1;
      state.dayT = 0.18;
      for (const b of state.beds) { b.crop = null; b.watered = false; b.pest = null; b.crow = false; b.dryDays = 0; }
      state.screen = "play";
      state.banner = { text: "Year " + state.year + " — Ambleback ambles on", t: 0 };
      makeOrder(state);
      sfx.day(state);
    },
  };
}

// --- the dawn rollover -------------------------------------------------
function dawn(state) {
  const w = weatherToday(state);
  const aura = auraActive(state);
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    const watered = bed.watered || w === "rain";
    const def = CROP_BY_ID[bed.crop.id];
    const winterLocked = seasonOf(state.day) === 3 && def.id !== "frostberry";
    if (watered && !bed.pest && !winterLocked) {
      bed.crop.ticks++;
      if (def.loves === seasonOf(state.day)) bed.crop.ticks += 0; // love shows in the face, pace stays fair
      if (aura && state.rng() < 0.4) bed.crop.ticks++;
      bed.dryDays = 0;
    } else if (!watered) {
      bed.dryDays++;
    }
    bed.watered = w === "rain";
    if (bed.pest && state.rng() < 0.3) bed.pest = null; // some wander off
  }
  // sprinkler: waters a cross of beds around the middle of the shell
  if (state.upgrades.sprinkler) {
    for (const i of [5, 6, 9, 10]) if (state.beds[i].crop) state.beds[i].watered = true;
  }
  // pests and crows arrive with the new day
  const growing = state.beds.map((b, i) => (b.crop && stageOf(b.crop) < 3 ? i : -1)).filter((i) => i >= 0);
  if (growing.length && state.rng() < 0.35) {
    const i = growing[Math.floor(state.rng() * growing.length)];
    if (!state.beds[i].pest) state.beds[i].pest = "aphid";
  }
  const mature = state.beds.map((b, i) => (b.crop && stageOf(b.crop) === 3 ? i : -1)).filter((i) => i >= 0);
  if (mature.length && !state.upgrades.scarecrow && state.rng() < 0.22) {
    const i = mature[Math.floor(state.rng() * mature.length)];
    state.beds[i].crow = true;
    say(state, "keeper", "A crow is eyeing the harvest — click it!");
  }
  state.contentment = Math.max(0, state.contentment - 6);
  state.day++;
  state.dayT = 0;
  if (state.day > YEAR_DAYS) {
    state.screen = "summary";
    return;
  }
  const s = seasonOf(state.day);
  if ((state.day - 1) % DAYS_PER_SEASON === 0 && state.day > 1) {
    const names = ["Meadowmere", "Sunsprawl", "Emberwood", "Frostmere"];
    state.banner = { text: "Ambleback ambles into " + names[s] + "…", t: 0 };
    say(state, "tortoise", "New ground underfoot. " + names[s] + " suits my shell.");
  }
  if (w === "rain") say(state, "keeper", "Rain! Every bed drinks free today.");
  sfx.day(state);
}

export function rankOf(state) {
  const s = state.score;
  if (s >= 2600) return "S";
  if (s >= 1900) return "A";
  if (s >= 1300) return "B";
  if (s >= 800) return "C";
  return "D";
}

// --- per-frame update ----------------------------------------------------
export function update(state, dt) {
  state.time += dt;
  // gardener ambles after the mouse
  const g = state.gardener;
  g.x += (g.tx - g.x) * Math.min(1, dt * 5);
  g.y += (g.ty - g.y) * Math.min(1, dt * 5);
  if (g.toolT > 0) { g.toolT -= dt; if (g.toolT <= 0) g.tool = "none"; }
  if (state.pour) { state.pour.t += dt; if (state.pour.t > 0.9) state.pour = null; }
  if (state.bubble) { state.bubble.t += dt; if (state.bubble.t > state.bubble.secs) state.bubble = null; }
  if (state.banner) { state.banner.t += dt; if (state.banner.t > 3.2) state.banner = null; }
  for (const p of state.popups) p.t += dt;
  state.popups = state.popups.filter((p) => p.t < 1.4);
  for (const m of state.motes) { m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; if (m.kind === "drop") m.vy += 300 * dt; }
  state.motes = state.motes.filter((m) => m.t < m.life);
  if (state.screen !== "play") return;
  state.dayT += dt / DAY_SECONDS;
  if (state.dayT >= 1) dawn(state);
}

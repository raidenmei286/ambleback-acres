// shots.js — staged scenes for the hand-in screenshots. Every scene is a
// real, reachable game state assembled through the same state fields the
// game itself mutates; nothing is drawn that the game cannot draw.
import { bedCenter } from "./layout.js";

function setBed(state, i, id, ticks, opts = {}) {
  const bed = state.beds[i];
  bed.crop = id ? { id, ticks } : null;
  bed.watered = !!opts.watered;
  bed.dryDays = opts.dryDays || 0;
  bed.pest = opts.pest || null;
  bed.crow = !!opts.crow;
}

export function applyShot(state, n) {
  state.screen = "play";
  if (n === 1) {
    // Spring, day 3: every growth stage on the shell at once, and the
    // keeper caught mid-pour with the can in hand.
    state.day = 3;
    state.coins = 145;
    state.score = 260;
    state.contentment = 68;
    state.seeds = { turnip: 2, carrot: 3, tomato: 1, corn: 0, pumpkin: 0, frostberry: 0 };
    state.crate = { turnip: 2, carrot: 0, tomato: 0, corn: 0, pumpkin: 0, frostberry: 0 };
    state.order = { id: "tomato", count: 3, got: 0, reward: 135 };
    setBed(state, 0, "turnip", 2, { watered: true });
    setBed(state, 1, "carrot", 2, { watered: true });
    setBed(state, 2, "tomato", 2, {});
    setBed(state, 3, null, 0, {});
    setBed(state, 4, "carrot", 0, {});
    setBed(state, 5, "carrot", 2, { watered: true });
    setBed(state, 6, "turnip", 1, { watered: true });
    setBed(state, 7, null, 0, {});
    const c = bedCenter(2);
    state.gardener.x = c.x; state.gardener.tx = c.x;
    state.gardener.y = c.y + 74; state.gardener.ty = c.y + 74;
    state.gardener.tool = "can";
    state.pour = { bed: 2, t: -1.4 }; // mid-pour when the shutter falls
    state.bubble = { who: "keeper", text: "Drink up, little imp.", t: 0, secs: 99 };
  } else if (n === 2) {
    // Summer, day 11: the garden in full swing — sprinkler fitted,
    // scarecrow on duty, crate heavy, and Ambleback mid-bliss at a feed.
    state.day = 11;
    state.coins = 320;
    state.score = 940;
    state.contentment = 88;
    state.upgrades.sprinkler = true;
    state.upgrades.scarecrow = true;
    state.seeds = { turnip: 1, carrot: 2, tomato: 3, corn: 2, pumpkin: 0, frostberry: 0 };
    state.crate = { turnip: 4, carrot: 2, tomato: 3, corn: 0, pumpkin: 0, frostberry: 0 };
    state.cratePick = "tomato";
    state.order = { id: "corn", count: 3, got: 1, reward: 171 };
    setBed(state, 0, "tomato", 3, { watered: true });
    setBed(state, 1, "corn", 2, { watered: true });
    setBed(state, 2, "carrot", 3, { watered: true });
    setBed(state, 3, "tomato", 2, {});
    setBed(state, 4, "turnip", 1, { watered: true });
    setBed(state, 5, "corn", 3, { watered: true });
    setBed(state, 6, "tomato", 0, {});
    setBed(state, 7, "carrot", 1, { watered: true });
    state.gardener.x = 700; state.gardener.tx = 700;
    state.gardener.y = 668; state.gardener.ty = 668;
    for (let k = 0; k < 5; k++) {
      state.motes.push({ kind: "heart", x: 1000 + k * 26, y: 218 - k * 6, vx: 4, vy: -22, t: k * 0.14, life: 9 });
    }
    state.bubble = { who: "tortoise", text: "Tomato Imp, my favourite. You spoil this hill.", t: 0, secs: 99 };
  } else if (n === 3) {
    // Autumn, day 19: Emberwood peak — pumpkins ready under their halos,
    // an aphid rascal at work, a crow with intent, harvest in hand.
    state.day = 19;
    state.coins = 512;
    state.score = 1730;
    state.contentment = 47;
    state.upgrades.sprinkler = true;
    state.upgrades.bigcan = true;
    state.seeds = { turnip: 0, carrot: 1, tomato: 1, corn: 2, pumpkin: 2, frostberry: 1 };
    state.crate = { turnip: 1, carrot: 3, tomato: 2, corn: 2, pumpkin: 1, frostberry: 0 };
    state.order = { id: "pumpkin", count: 3, got: 2, reward: 293 };
    setBed(state, 0, "pumpkin", 5, { watered: true });
    setBed(state, 1, "corn", 4, { watered: true });
    setBed(state, 2, "pumpkin", 5, { watered: true, crow: true });
    setBed(state, 3, "tomato", 3, { watered: true });
    setBed(state, 4, "carrot", 2, {});
    setBed(state, 5, "pumpkin", 3, { watered: true });
    setBed(state, 6, "tomato", 2, { pest: "aphid" });
    setBed(state, 7, "corn", 1, {});
    const c = bedCenter(5);
    state.gardener.x = c.x + 30; state.gardener.tx = c.x + 30;
    state.gardener.y = c.y + 76; state.gardener.ty = c.y + 76;
    state.gardener.tool = "basket";
    state.bubble = { who: "keeper", text: "Shoo, crow! Those pumpkins are spoken for.", t: 0, secs: 99 };
  } else if (n === 4) {
    // The year's end: Frostmere behind her, the reckoning on screen.
    state.day = 28;
    state.coins = 486;
    state.score = 2140;
    state.contentment = 72;
    state.upgrades.sprinkler = true;
    state.upgrades.scarecrow = true;
    state.upgrades.bigcan = true;
    state.seeds = { turnip: 1, carrot: 0, tomato: 0, corn: 1, pumpkin: 0, frostberry: 2 };
    state.crate = { turnip: 0, carrot: 1, tomato: 0, corn: 0, pumpkin: 2, frostberry: 3 };
    state.order = { id: "frostberry", count: 2, got: 0, reward: 165 };
    setBed(state, 0, "frostberry", 4, { watered: true });
    setBed(state, 1, "frostberry", 2, { watered: true });
    setBed(state, 2, "turnip", 1, {});
    setBed(state, 5, "frostberry", 3, { watered: true });
    state.stats = { planted: 71, harvested: 64, earned: 1830, fed: 9, orders: 5, shooed: 7 };
    state.screen = "summary";
  }
}

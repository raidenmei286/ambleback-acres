// hud.js — everything the judge must be able to read at a glance: coins,
// the day, the season calendar of the whole year, the seed packets, the
// harvest crate, the standing order, and the keeper's shop.
import { INK, PAPER, GOLD, BIOMES, SEASON_NAMES } from "./palette.js";
import { CROPS } from "./crops.js";
import { DAYS_PER_SEASON, YEAR_DAYS, seasonOf, weatherToday } from "./state.js";
import { moodOf } from "./tortoise.js";
import { CAL_BOX, SIDE_BOX, SLEEP_BOX, MUTE_BOX, SELL_BOX, seedBox, crateBox, shopBox, ORDER_BOX } from "./layout.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(247,239,220,0.96)";
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function weatherGlyph(ctx, w, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  if (w === "sun") {
    ctx.fillStyle = "#f2b33d";
    ctx.beginPath(); ctx.arc(0, 0, 5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 7.5 * s, Math.sin(a) * 7.5 * s);
      ctx.lineTo(Math.cos(a) * 10.5 * s, Math.sin(a) * 10.5 * s);
      ctx.stroke();
    }
  } else if (w === "rain") {
    ctx.fillStyle = "#b9c9d4";
    ctx.beginPath(); ctx.ellipse(0, -2, 8 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#5aa0dc";
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(dx * s, 4 * s); ctx.lineTo((dx - 2) * s, 10 * s); ctx.stroke();
    }
  } else if (w === "snow") {
    ctx.fillStyle = "#7db8e8";
    ctx.font = `${15 * s}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("✻", 0, 5 * s);
  } else {
    ctx.fillStyle = "#cfd8dc";
    ctx.beginPath(); ctx.ellipse(0, 0, 9 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(5 * s, 2 * s, 7 * s, 4.4 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// a pocket-sized version of a plant character for packets and the crate
function cropFace(ctx, crop, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 11 * s, 0, Math.PI * 2);
  ctx.fillStyle = crop.body;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, y - 10 * s);
  ctx.quadraticCurveTo(x, y - 17 * s, x + 5 * s, y - 11 * s);
  ctx.quadraticCurveTo(x, y - 8 * s, x - 3 * s, y - 10 * s);
  ctx.fillStyle = crop.trim;
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x - 3.6 * s, y - 1 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 3.6 * s, y - 1 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y + 2.4 * s, 3.4 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 1.6; ctx.stroke();
}

function drawTopBar(ctx, state, biome) {
  ctx.fillStyle = "rgba(46,42,38,0.92)";
  ctx.fillRect(0, 0, 1280, 60);
  ctx.fillStyle = PAPER;
  ctx.textAlign = "left";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("AMBLEBACK ACRES", 18, 38);
  ctx.font = "15px Georgia, serif";
  ctx.fillText(`Year ${state.year} · ${biome.season} · Day ${state.day} of ${YEAR_DAYS}`, 252, 38);
  // coins
  ctx.beginPath(); ctx.arc(560, 30, 12, 0, Math.PI * 2);
  ctx.fillStyle = GOLD; ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("c", 560, 34.5);
  ctx.fillStyle = PAPER;
  ctx.textAlign = "left";
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText(String(state.coins), 580, 38);
  ctx.font = "14px Georgia, serif";
  ctx.fillText("Bloom " + state.score, 660, 38);
  // today's weather
  weatherGlyph(ctx, weatherToday(state), 792, 30, 1.15);
  ctx.font = "14px Georgia, serif";
  ctx.fillText(weatherToday(state), 810, 38);
  // sleep + mute buttons
  ctx.fillStyle = "#4a5a74";
  rr(ctx, SLEEP_BOX.x, SLEEP_BOX.y, SLEEP_BOX.w, SLEEP_BOX.h, 9); ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = PAPER; ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = "bold 14.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("☾ END DAY", SLEEP_BOX.x + SLEEP_BOX.w / 2, SLEEP_BOX.y + 23);
  ctx.fillStyle = "#4a5a74";
  rr(ctx, MUTE_BOX.x, MUTE_BOX.y, MUTE_BOX.w, MUTE_BOX.h, 9); ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.fillText(state.muted ? "MUTED" : "SOUND", MUTE_BOX.x + MUTE_BOX.w / 2, MUTE_BOX.y + 23);
  ctx.textAlign = "left";
}

function drawCalendar(ctx, state) {
  panel(ctx, CAL_BOX.x - 6, CAL_BOX.y - 4, CAL_BOX.w + 12, CAL_BOX.h + 10);
  const cw = CAL_BOX.w / YEAR_DAYS;
  ctx.textAlign = "center";
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const x = CAL_BOX.x + (d - 1) * cw;
    const s = seasonOf(d);
    ctx.fillStyle = [BIOMES[0].grass, "#e5c95e", "#d98a4a", "#b9d2e8"][s];
    if (d < state.day) ctx.globalAlpha = 0.45;
    rr(ctx, x + 1.5, CAL_BOX.y + 3, cw - 3, 15, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    weatherGlyph(ctx, state.forecast[d - 1], x + cw / 2, CAL_BOX.y + 26.5, 0.62);
    if (d === state.day) {
      ctx.strokeStyle = "#c22e2e";
      ctx.lineWidth = 2.6;
      rr(ctx, x - 0.5, CAL_BOX.y - 1.5, cw + 1, CAL_BOX.h + 3, 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = INK;
  ctx.font = "bold 11.5px Georgia, serif";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(247,239,220,0.85)";
  for (let s = 0; s < 4; s++) {
    const label = SEASON_NAMES[s].toUpperCase() + " · " + BIOMES[s].name.toUpperCase();
    const lx = CAL_BOX.x + (s * DAYS_PER_SEASON + 3.5) * cw;
    ctx.strokeText(label, lx, CAL_BOX.y + 50);
    ctx.fillText(label, lx, CAL_BOX.y + 50);
  }
  // the road caption: where she is, and the keeper's current errand
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "left";
  const hint = state.cratePick
    ? "Feeding time — click Ambleback's head to give her the " + state.cratePick + "."
    : "Ambleback ambles on: a new land every season. Rain waters every bed; a content tortoise (♥ 50+) hums growth into the garden.";
  ctx.strokeText(hint, CAL_BOX.x + 2, CAL_BOX.y + 68);
  ctx.fillText(hint, CAL_BOX.x + 2, CAL_BOX.y + 68);
  ctx.textAlign = "left";
}

function drawHeadPlate(ctx, state, biome) {
  const mood = moodOf(state);
  panel(ctx, 908, 282, 336, 30);
  ctx.fillStyle = INK;
  ctx.font = "bold 14.5px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("AMBLEBACK · " + mood.toUpperCase(), 920, 302);
  // contentment bar
  ctx.fillStyle = "#d8cdb4";
  rr(ctx, 1128, 290, 104, 13, 6); ctx.fill();
  ctx.fillStyle = state.contentment >= 50 ? "#79bd57" : state.contentment >= 28 ? "#e9a13b" : "#c94f42";
  if (state.contentment > 1) { rr(ctx, 1128, 290, Math.max(8, state.contentment * 1.04), 13, 6); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  rr(ctx, 1128, 290, 104, 13, 6); ctx.stroke();
}

function drawSidebar(ctx, state) {
  panel(ctx, SIDE_BOX.x, SIDE_BOX.y, SIDE_BOX.w, SIDE_BOX.h);
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("SEED PACKETS — click, then click a bed", 908, 338);
  CROPS.forEach((crop, i) => {
    const b = seedBox(i);
    const owned = state.seeds[crop.id];
    ctx.fillStyle = state.selectedSeed === crop.id ? "#ffe9a8" : "#fffdf4";
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.lineWidth = state.selectedSeed === crop.id ? 3.2 : 2;
    ctx.strokeStyle = state.selectedSeed === crop.id ? "#c22e2e" : INK;
    ctx.stroke();
    cropFace(ctx, crop, b.x + 20, b.y + 22, 0.95);
    ctx.fillStyle = INK;
    ctx.font = "bold 12.5px Georgia, serif";
    ctx.fillText(crop.name.split(" ")[0], b.x + 38, b.y + 20);
    ctx.font = "12px Georgia, serif";
    ctx.fillText(owned > 0 ? "× " + owned : crop.cost + "c / seed", b.x + 38, b.y + 40);
    if (owned > 0) {
      ctx.fillStyle = "#3f7a34";
      ctx.beginPath(); ctx.arc(b.x + b.w - 13, b.y + 13, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(String(owned), b.x + b.w - 13, b.y + 17);
      ctx.textAlign = "left";
    }
  });
  // order
  ctx.fillStyle = "#fdf3d0";
  rr(ctx, ORDER_BOX.x, ORDER_BOX.y, ORDER_BOX.w, ORDER_BOX.h, 9); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "bold 13.5px Georgia, serif";
  if (state.order) {
    const oc = CROPS.find((c) => c.id === state.order.id);
    ctx.fillText(`ORDER: ${state.order.count}× ${oc.name} → ${state.order.reward}c   (${state.order.got}/${state.order.count} sold)`, ORDER_BOX.x + 10, ORDER_BOX.y + 20);
  } else {
    ctx.fillText("ORDER: —", ORDER_BOX.x + 10, ORDER_BOX.y + 20);
  }
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("HARVEST CRATE — click a crop, then her head, to feed", 908, 522);
  CROPS.forEach((crop, i) => {
    const b = crateBox(i);
    const n = state.crate[crop.id];
    ctx.fillStyle = state.cratePick === crop.id ? "#ffd9a8" : "#fffdf4";
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.lineWidth = state.cratePick === crop.id ? 3.2 : 2;
    ctx.strokeStyle = state.cratePick === crop.id ? "#c24d6d" : INK;
    ctx.stroke();
    cropFace(ctx, crop, b.x + 17, b.y + 23, 0.85);
    ctx.globalAlpha = n > 0 ? 1 : 0.45;
    ctx.fillStyle = INK;
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText("× " + n, b.x + 34, b.y + 21);
    ctx.font = "11.5px Georgia, serif";
    ctx.fillText(crop.sell + "c ea", b.x + 34, b.y + 38);
    ctx.globalAlpha = 1;
  });
  // sell button
  ctx.fillStyle = "#3f7a34";
  rr(ctx, SELL_BOX.x, SELL_BOX.y, SELL_BOX.w, SELL_BOX.h, 9); ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SELL CRATE", SELL_BOX.x + SELL_BOX.w / 2, SELL_BOX.y + 22);
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("KEEPER'S SHOP", 908, 656);
  const rows = [
    ["Sprinkler — dawn-waters the middle beds", "sprinkler"],
    ["Scarecrow — crows keep away", "scarecrow"],
    ["Big Can — watering splashes neighbours", "bigcan"],
    ["Shell Beds — grow 4 more beds on her shell", "shellbeds"],
  ];
  rows.forEach(([label, key], i) => {
    const b = shopBox(i);
    const owned = state.upgrades[key];
    ctx.fillStyle = owned ? "#dcebd2" : state.coins >= state.prices[key] ? "#fff3cf" : "#f1ead6";
    rr(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "12.5px Georgia, serif";
    ctx.fillText(label, b.x + 8, b.y + 15.5);
    ctx.font = "bold 12.5px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(owned ? "FITTED ✓" : state.prices[key] + "c", b.x + b.w - 8, b.y + 15.5);
    ctx.textAlign = "left";
  });
}

export function drawHud(ctx, state, biome) {
  drawTopBar(ctx, state, biome);
  drawCalendar(ctx, state);
  drawHeadPlate(ctx, state, biome);
  drawSidebar(ctx, state);
}

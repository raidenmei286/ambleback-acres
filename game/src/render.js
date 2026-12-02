// render.js — paints the world: biome sky, Ambleback's shell with its
// garden beds, the plant folk, the keeper, weather and little weather-
// beaten details. HUD and panels live in hud.js; people live in
// characters.js. This file only composes.
import { BIOMES, INK, PAPER } from "./palette.js";
import { bedRect } from "./layout.js";
import { seasonOf, weatherToday } from "./state.js";
import { stageOf } from "./crops.js";
import { drawPlant, drawGardener, drawTortoiseHead, drawAphid, drawCrow } from "./characters.js";
import { drawHud } from "./hud.js";
import { drawSummary } from "./gameover.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawScenery(ctx, state, biome) {
  const t = state.time;
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, biome.sky[0]);
  g.addColorStop(1, biome.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  // distant biome silhouettes, drifting as she ambles
  const drift = (t * 6) % 260;
  ctx.fillStyle = biome.far;
  for (let i = -1; i < 6; i++) {
    const x = i * 260 - drift + 40;
    ctx.beginPath();
    ctx.moveTo(x, 210);
    ctx.quadraticCurveTo(x + 110, 96, x + 230, 210);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = biome.mid;
  for (let i = -1; i < 7; i++) {
    const x = i * 210 - ((t * 11) % 210) + 10;
    if (state.season === 1) { // Sunsprawl cacti
      ctx.fillRect(x, 128, 13, 62);
      ctx.fillRect(x - 12, 148, 12, 8); ctx.fillRect(x - 12, 132, 8, 24);
      ctx.fillRect(x + 13, 142, 12, 8); ctx.fillRect(x + 17, 126, 8, 24);
    } else if (state.season === 3) { // Frostmere pines
      ctx.beginPath();
      ctx.moveTo(x, 108); ctx.lineTo(x + 22, 168); ctx.lineTo(x + 12, 168); ctx.lineTo(x + 26, 196); ctx.lineTo(x - 26, 196); ctx.lineTo(x - 12, 168); ctx.lineTo(x - 22, 168); ctx.closePath(); ctx.fill();
    } else { // round trees, spring green or ember orange
      ctx.beginPath(); ctx.arc(x + 16, 140, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + 12, 158, 8, 34);
    }
  }
  // clouds
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 4; i++) {
    const x = ((i * 340 + t * 9) % 1420) - 90;
    const y = 88 + (i % 2) * 36;
    ctx.beginPath();
    ctx.ellipse(x, y, 44, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 26, y + 4, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTortoiseBody(ctx, state, biome) {
  const t = state.time;
  const bob = Math.sin(t * 0.9) * 3;
  ctx.save();
  ctx.translate(0, bob);
  // tail
  ctx.beginPath();
  ctx.moveTo(38, 560); ctx.quadraticCurveTo(-6, 590, 16, 640); ctx.quadraticCurveTo(44, 612, 58, 584);
  ctx.closePath(); ctx.fillStyle = "#8fae6b"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  // walking legs
  const stepA = Math.sin(t * 1.8) * 10;
  const stepB = Math.sin(t * 1.8 + Math.PI) * 10;
  for (const [lx, st] of [[196, stepA], [688, stepB]]) {
    ctx.beginPath();
    ctx.ellipse(lx + st, 756, 52, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#8fae6b"; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = "#7d9a46";
    for (const dx of [-26, 0, 26]) { ctx.beginPath(); ctx.ellipse(lx + st + dx, 772, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // the shell dome
  ctx.beginPath();
  ctx.ellipse(455, 486, 438, 352, 0, 0, Math.PI * 2);
  ctx.fillStyle = biome.shell; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  // scute pattern: rings + spokes under the beds
  ctx.strokeStyle = biome.shellDark;
  ctx.lineWidth = 3;
  for (const [rx, ry] of [[150, 118], [252, 198], [352, 276]]) {
    ctx.beginPath(); ctx.ellipse(455, 486, rx, ry, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
  }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(455 + Math.cos(a) * 150, 486 + Math.sin(a) * 118);
    ctx.lineTo(455 + Math.cos(a) * 430, 486 + Math.sin(a) * 344);
    ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
  }
  // grass rim with tufts and tiny flowers
  ctx.beginPath();
  ctx.ellipse(455, 486, 424, 338, 0, 0, Math.PI * 2);
  ctx.strokeStyle = biome.grass; ctx.lineWidth = 13; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.ellipse(455, 486, 431, 345, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2 + Math.sin(k * 7) * 0.05;
    const x = 455 + Math.cos(a) * 420;
    const y = 486 + Math.sin(a) * 334;
    if (y > 700) continue;
    ctx.strokeStyle = "#3f7a34"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + 6, y - 8); ctx.stroke();
    if (k % 4 === 0) {
      ctx.fillStyle = ["#e86a6a", "#f2b33d", "#f7efdc"][k % 3];
      ctx.beginPath(); ctx.arc(x + 2, y - 10, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, i, biome) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const t = state.time;
  // wooden rim
  rr(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 12);
  ctx.fillStyle = bed.locked ? "#8a7a63" : "#a4713d";
  ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  // soil
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fillStyle = bed.locked ? "#9a8a72" : bed.watered ? biome.soilWet : biome.soil;
  ctx.fill();
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.clip();
  // furrows
  ctx.strokeStyle = "rgba(46,42,38,0.28)";
  ctx.lineWidth = 3;
  for (let f = 1; f < 4; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + f * (r.h / 4));
    ctx.lineTo(r.x + r.w - 8, r.y + f * (r.h / 4));
    ctx.stroke();
  }
  if (bed.locked) {
    ctx.fillStyle = "rgba(247,239,220,0.85)";
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SHELL-BED", r.x + r.w / 2, r.y + r.h / 2 - 4);
    ctx.font = "12px Georgia, serif";
    ctx.fillText("grows with the Shell Beds upgrade", r.x + r.w / 2, r.y + r.h / 2 + 16);
  }
  ctx.restore();
  if (state.hoverBed === i && state.screen === "play") {
    rr(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 14);
    ctx.strokeStyle = "#e9a13b"; ctx.lineWidth = 3.4; ctx.stroke();
  }
  if (!bed.crop || bed.locked) return;
  // wet sheen
  if (bed.watered) {
    ctx.fillStyle = "rgba(140,190,235,0.16)";
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
  }
  drawPlant(ctx, bed, r.x + r.w / 2, r.y + r.h - 14, t, 0);
  // dry warning droplet
  if (!bed.watered && stageOf(bed.crop) < 3) {
    const bx = r.x + r.w - 20;
    const by = r.y + 16 + Math.sin(t * 3 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(bx, by - 8);
    ctx.quadraticCurveTo(bx + 6, by + 2, bx, by + 7);
    ctx.quadraticCurveTo(bx - 6, by + 2, bx, by - 8);
    ctx.fillStyle = "#7db8e8"; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (bed.pest) drawAphid(ctx, r.x + r.w - 34, r.y + 30, t + i);
  if (bed.crow) drawCrow(ctx, r.x + r.w - 30, r.y - 2, t + i);
  if (stageOf(bed.crop) === 3) {
    ctx.fillStyle = "#e9a13b";
    rr(ctx, r.x + r.w / 2 - 30, r.y - 14, 60, 19, 9);
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("READY", r.x + r.w / 2, r.y + 0.5);
  }
}

function drawProps(ctx, state) {
  const t = state.time;
  if (state.upgrades.sprinkler) {
    const x = 455, y = 448;
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.lineTo(x, y - 8); ctx.stroke();
    ctx.fillStyle = "#7db8e8";
    ctx.beginPath(); ctx.ellipse(x, y - 12, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = "rgba(110,175,230,0.55)"; ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.quadraticCurveTo(x + k * 22, y - 34, x + k * 34, y + 8 + Math.sin(t * 5 + k) * 2);
      ctx.stroke();
    }
  }
  if (state.upgrades.scarecrow) {
    const x = 852, y = 208;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.3) * 1.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(0, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 6); ctx.lineTo(24, -2); ctx.stroke();
    ctx.fillStyle = "#b5761a";
    ctx.beginPath(); ctx.arc(0, -18, 13, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = "#eec95e";
    ctx.beginPath(); ctx.ellipse(0, -26, 19, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4.5, -18, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4.5, -18, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -13, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }
  // the road sign nailed to her shell
  ctx.save();
  ctx.translate(120, 168);
  ctx.rotate(-0.05);
  ctx.fillStyle = "#a4713d";
  rr(ctx, -86, -17, 172, 34, 7); ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("AMBLEBACK ACRES", 0, 6);
  ctx.restore();
}

function drawWeatherAndMotes(ctx, state, biome) {
  const t = state.time;
  const w = state.screen === "play" ? weatherToday(state) : null;
  if (w === "rain") {
    ctx.strokeStyle = "rgba(90,150,210,0.55)"; ctx.lineWidth = 2.2;
    for (let k = 0; k < 46; k++) {
      const x = ((k * 173 + t * 620) % 1300) - 10;
      const y = ((k * 271 + t * 880) % 840) - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
  }
  if (state.season === 3 || w === "snow") {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let k = 0; k < 40; k++) {
      const x = (k * 149 + Math.sin(t * 0.7 + k) * 22 + 1300) % 1280;
      const y = ((k * 97 + t * 34) % 820) - 10;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.season === 2) {
    for (let k = 0; k < 14; k++) {
      const x = ((k * 211 + t * 26) % 1340) - 30;
      const y = ((k * 131 + t * 44) % 840) - 20;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t + k);
      ctx.fillStyle = ["#d97b2e", "#c24d2e", "#e9a13b"][k % 3];
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  if (state.season === 0) {
    for (let k = 0; k < 5; k++) {
      const x = (k * 260 + t * 30 + Math.sin(t * 2 + k * 2) * 30 + 1280) % 1280;
      const y = 200 + (k % 3) * 120 + Math.cos(t * 1.6 + k) * 14;
      ctx.fillStyle = k % 2 ? "#e86a9a" : "#7db8e8";
      ctx.beginPath(); ctx.ellipse(x - 4, y, 4.6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 4, y, 4.6, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // action motes
  for (const m of state.motes) {
    const a = 1 - m.t / m.life;
    ctx.globalAlpha = Math.max(0, a);
    if (m.kind === "drop") {
      ctx.fillStyle = "#5aa0dc";
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 3, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (m.kind === "spark") {
      ctx.fillStyle = "#e9a13b";
      ctx.beginPath(); ctx.arc(m.x, m.y, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (m.kind === "heart") {
      ctx.fillStyle = "#e86a8a";
      ctx.font = "17px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("♥", m.x, m.y);
    } else if (m.kind === "feather") {
      ctx.fillStyle = "#454a58";
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 8, 3.4, 0.7, 0, Math.PI * 2); ctx.fill();
    } else if (m.kind === "bug") {
      ctx.fillStyle = "#8a4b9e";
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawBubble(ctx, state) {
  if (!state.bubble) return;
  const b = state.bubble;
  const isTortoise = b.who === "tortoise";
  const bx = isTortoise ? 838 : Math.min(760, state.gardener.x + 30);
  const by = isTortoise ? 108 : Math.max(120, state.gardener.y - 150);
  ctx.save();
  ctx.font = "15px Georgia, serif";
  const w = Math.min(330, ctx.measureText(b.text).width + 30);
  ctx.fillStyle = "rgba(247,239,220,0.97)";
  rr(ctx, bx, by, w, 40, 12); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath();
  if (isTortoise) { ctx.moveTo(bx + w - 30, by + 38); ctx.lineTo(bx + w - 8, by + 56); ctx.lineTo(bx + w - 52, by + 39); }
  else { ctx.moveTo(bx + 24, by + 38); ctx.lineTo(bx + 12, by + 54); ctx.lineTo(bx + 46, by + 39); }
  ctx.closePath(); ctx.fillStyle = "rgba(247,239,220,0.97)"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.fillText(b.text, bx + 15, by + 26, w - 26);
  ctx.restore();
}

export function render(ctx, state) {
  state.season = seasonOf(state.day);
  const biome = BIOMES[state.season];
  drawScenery(ctx, state, biome);
  drawTortoiseBody(ctx, state, biome);
  for (let i = 0; i < state.beds.length; i++) drawBed(ctx, state, i, biome);
  drawProps(ctx, state);
  drawTortoiseHead(ctx, state);
  drawGardener(ctx, state);
  drawWeatherAndMotes(ctx, state, biome);
  // popups
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / 1.4);
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 3.4; ctx.strokeStyle = "rgba(247,239,220,0.9)";
    const y = p.y - p.t * 34;
    ctx.strokeText(p.text, p.x, y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, y);
    ctx.globalAlpha = 1;
  }
  drawBubble(ctx, state);
  drawHud(ctx, state, biome);
  if (state.banner) {
    const a = Math.min(1, state.banner.t * 3, (3.2 - state.banner.t) * 2);
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = "#2e2a26";
    rr(ctx, 240, 116, 400, 38, 10); ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.banner.text, 440, 141);
    ctx.globalAlpha = 1;
  }
  if (state.screen === "summary") drawSummary(ctx, state);
  if (state.screen === "title") {
    ctx.fillStyle = "rgba(32,42,28,0.45)";
    ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = PAPER;
    rr(ctx, 300, 250, 680, 268, 18); ctx.fill();
    ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.font = "bold 47px Georgia, serif";
    ctx.fillText("AMBLEBACK ACRES", 640, 322);
    ctx.font = "italic 19px Georgia, serif";
    ctx.fillText("a garden that grows on a giant tortoise,", 640, 356);
    ctx.fillText("and ambles into a new land every season", 640, 382);
    ctx.font = "16px Georgia, serif";
    ctx.fillText("Click a seed packet, click a bed to plant. Click crops to water and pick.", 640, 424);
    ctx.fillText("Feed Ambleback from your crate — a content hill grows a kinder garden.", 640, 448);
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillStyle = "#3f7a34";
    ctx.fillText("CLICK OR PRESS SPACE TO KEEP THE GARDEN", 640, 492);
  }
}

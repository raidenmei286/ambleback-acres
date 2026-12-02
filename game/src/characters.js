// characters.js — every living thing in Ambleback Acres is drawn here, and
// every one of them is a character: the keeper with her watering can, six
// plant folk who grow faces as they grow bodies, aphid rascals, a crow
// with intent, and Ambleback the tortoise herself.
import { INK } from "./palette.js";
import { CROP_BY_ID, stageOf } from "./crops.js";
import { moodOf } from "./tortoise.js";

function ellipse(ctx, x, y, rx, ry, fill, lw = 3) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function circle(ctx, x, y, r, fill, lw = 3) {
  ellipse(ctx, x, y, r, r, fill, lw);
}

function line(ctx, x1, y1, x2, y2, w = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.stroke();
}

// A face: eyes + mouth by mood. moods: happy, sleepy, proud, worried, wow.
function face(ctx, x, y, s, mood, t) {
  const blink = (t % 3.4) < 0.12;
  ctx.fillStyle = INK;
  if (blink || mood === "sleepy") {
    line(ctx, x - 9 * s, y - 2 * s, x - 2 * s, y - 2 * s, 2.4 * s);
    line(ctx, x + 2 * s, y - 2 * s, x + 9 * s, y - 2 * s, 2.4 * s);
  } else {
    circle(ctx, x - 5.5 * s, y - 2 * s, 2.6 * s, INK, 0);
    circle(ctx, x + 5.5 * s, y - 2 * s, 2.6 * s, INK, 0);
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x - 4.6 * s, y - 3 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6.4 * s, y - 3 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (mood === "happy" || mood === "joyful") ctx.arc(x, y + 2 * s, 6 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === "proud") ctx.arc(x, y + 3 * s, 4.5 * s, 0.1 * Math.PI, 0.9 * Math.PI);
  else if (mood === "worried") ctx.arc(x, y + 9 * s, 4.5 * s, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (mood === "wow") { ctx.arc(x, y + 6 * s, 3.2 * s, 0, Math.PI * 2); ctx.fillStyle = "#7a3b2e"; ctx.fill(); }
  else ctx.arc(x, y + 4 * s, 4 * s, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // cheeks
  ctx.fillStyle = "rgba(232,110,110,0.45)";
  ctx.beginPath(); ctx.ellipse(x - 11 * s, y + 3 * s, 3.4 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 11 * s, y + 3 * s, 3.4 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
}

function leaf(ctx, x, y, len, ang, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

// --- the plant folk -------------------------------------------------------
// base = soil line the character stands in. Stage silhouettes are distinct
// per crop: nobody is a scaled copy of anybody else.
export function drawPlant(ctx, bed, cx, base, t, sway) {
  const crop = bed.crop;
  if (!crop) return;
  const def = CROP_BY_ID[crop.id];
  const stage = stageOf(crop);
  const wilt = bed.dryDays >= 2;
  const mood = bed.pest ? "worried" : stage === 3 ? "proud" : wilt ? "sleepy" : "happy";
  const wob = Math.sin(t * 1.7 + cx * 0.05) * (stage === 3 ? 1.6 : 2.6) + (sway || 0);
  ctx.save();
  ctx.translate(cx + wob, base);

  if (stage === 0) {
    // seed mound with a face peeking out of the soil
    ctx.beginPath();
    ctx.ellipse(0, 2, 26, 12, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = "#5d3f24";
    ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    leaf(ctx, 0, -8, 15, -0.9, def.trim);
    leaf(ctx, 2, -8, 13, -0.25, def.trim);
    face(ctx, 0, -2, 0.62, "sleepy", t + cx);
    ctx.restore();
    return;
  }

  if (stage === 1) {
    // sprout: a small round body, two leaf-hair tufts, big curious face
    line(ctx, -3, 0, -4, -12, 3.4);
    line(ctx, 3, 0, 4, -12, 3.4);
    circle(ctx, 0, -24, 15, def.body);
    leaf(ctx, -4, -36, 17, -2.2, def.trim);
    leaf(ctx, 5, -37, 15, -0.7, def.trim);
    face(ctx, 0, -23, 0.8, mood, t + cx);
    ctx.restore();
    return;
  }

  if (stage === 2) {
    // leafy juvenile: taller, leaf arms out, determined grin
    line(ctx, -4, 0, -5, -26, 4);
    line(ctx, 4, 0, 5, -26, 4);
    leaf(ctx, -8, -34, 24, 2.6, def.trim);
    leaf(ctx, 8, -34, 24, 0.5, def.trim);
    ellipse(ctx, 0, -44, 19, 23, def.body);
    leaf(ctx, -5, -64, 19, -2.4, def.trim);
    leaf(ctx, 4, -66, 21, -0.5, def.trim);
    leaf(ctx, 0, -68, 15, -1.5, def.trim);
    face(ctx, 0, -42, 0.95, mood, t + cx);
    ctx.restore();
    return;
  }

  // stage 3 — mature, each crop in its full character
  const bobY = Math.sin(t * 2.2 + cx) * 2;
  ctx.translate(0, bobY);
  if (crop.id === "turnip") {
    ellipse(ctx, 0, -26, 30, 27, def.body);
    ctx.beginPath(); ctx.ellipse(0, -38, 29, 15, 0, 0, Math.PI * 2); ctx.fillStyle = def.trim; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    leaf(ctx, -6, -50, 24, -2.3, def.trim);
    leaf(ctx, 2, -54, 27, -1.2, def.trim);
    leaf(ctx, 9, -50, 22, -0.3, def.trim);
    line(ctx, 0, 0, 0, 6, 3);
    face(ctx, 0, -24, 1.05, mood, t + cx);
  } else if (crop.id === "carrot") {
    ctx.beginPath();
    ctx.moveTo(-20, -58); ctx.quadraticCurveTo(0, -66, 20, -58);
    ctx.quadraticCurveTo(14, -18, 0, 2); ctx.quadraticCurveTo(-14, -18, -20, -58);
    ctx.closePath(); ctx.fillStyle = def.body; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    line(ctx, -11, -36, 2, -34, 2.2); line(ctx, -6, -22, 7, -20, 2.2);
    leaf(ctx, -7, -60, 26, -2.5, def.trim);
    leaf(ctx, 0, -64, 30, -1.5, def.trim);
    leaf(ctx, 8, -60, 24, -0.4, def.trim);
    face(ctx, 0, -40, 0.85, mood, t + cx);
  } else if (crop.id === "tomato") {
    circle(ctx, 0, -30, 31, def.body);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath(); ctx.ellipse(-11, -44, 8, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 5; k++) leaf(ctx, -8 + k * 4, -58, 15, -2.6 + k * 0.45, def.trim);
    face(ctx, 0, -28, 1.1, mood, t + cx);
  } else if (crop.id === "corn") {
    ellipse(ctx, 0, -52, 17, 46, def.body);
    ctx.strokeStyle = "rgba(46,42,38,0.35)"; ctx.lineWidth = 1.6;
    for (let y = -84; y < -24; y += 12) { ctx.beginPath(); ctx.moveTo(-15, y); ctx.lineTo(15, y + 4); ctx.stroke(); }
    leaf(ctx, -12, -20, 30, 2.9, def.trim);
    leaf(ctx, 12, -20, 30, 0.25, def.trim);
    leaf(ctx, -10, -88, 22, -2.2, "#e8b23a");
    leaf(ctx, 10, -88, 22, -0.9, "#e8b23a");
    face(ctx, 0, -50, 0.8, mood, t + cx);
  } else if (crop.id === "pumpkin") {
    ellipse(ctx, 0, -28, 40, 30, def.body);
    ctx.strokeStyle = "rgba(46,42,38,0.3)"; ctx.lineWidth = 2;
    for (const dx of [-24, -12, 12, 24]) { ctx.beginPath(); ctx.ellipse(dx * 0.4, -28, 12, 28, 0, 0, Math.PI * 2); ctx.stroke(); }
    line(ctx, 0, -56, 3, -64, 5);
    leaf(ctx, 4, -62, 20, -0.8, def.trim);
    face(ctx, 0, -26, 1.15, mood, t + cx);
  } else {
    // frostberry: a snowy berry bush with berry children riding it
    ellipse(ctx, 0, -30, 36, 28, "#4d7a52");
    ctx.fillStyle = "#eef6fb";
    ctx.beginPath(); ctx.ellipse(0, -46, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    for (const [bx, by] of [[-20, -34], [2, -42], [22, -30], [-6, -22], [14, -16]]) {
      circle(ctx, bx, by, 8.5, def.body, 2.4);
    }
    face(ctx, 0, -30, 0.72, mood, t + cx);
  }
  // READY halo
  ctx.strokeStyle = "rgba(233,161,59,0.85)";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.ellipse(0, -34, 47, 52, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// --- pests -----------------------------------------------------------------
export function drawAphid(ctx, x, y, t) {
  const hop = Math.abs(Math.sin(t * 6)) * 4;
  ctx.save();
  ctx.translate(x, y - hop);
  ellipse(ctx, 0, 0, 13, 10, "#8a4b9e");
  circle(ctx, -11, -3, 7, "#a86bc4", 2.4);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-13, -4, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-9.5, -4, 1.7, 0, Math.PI * 2); ctx.fill();
  line(ctx, -15, -9, -19, -15, 2); line(ctx, -8, -10, -9, -17, 2);
  for (const dx of [-6, 0, 6]) line(ctx, dx, 8, dx - 2, 14, 2.2);
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.ellipse(5, -2, 4.5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCrow(ctx, x, y, t) {
  const flap = Math.sin(t * 9) * 0.5;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 3);
  ctx.save();
  ctx.rotate(-0.5 - flap * 0.4);
  ctx.beginPath(); ctx.ellipse(-20, -8, 20, 7, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = "#3b3f4a"; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
  ellipse(ctx, 0, 0, 17, 13, "#454a58");
  circle(ctx, 14, -8, 9.5, "#454a58", 2.6);
  ctx.beginPath(); ctx.moveTo(22, -8); ctx.lineTo(33, -4); ctx.lineTo(22, -1); ctx.closePath();
  ctx.fillStyle = "#e9a13b"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(16, -10, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(17, -10, 1.6, 0, Math.PI * 2); ctx.fill();
  line(ctx, -16, 4, -30, 12, 3); line(ctx, -15, 0, -29, 2, 3);
  line(ctx, -4, 12, -5, 19, 2.2); line(ctx, 5, 12, 6, 19, 2.2);
  ctx.restore();
}

// --- the keeper --------------------------------------------------------------
export function drawGardener(ctx, state) {
  const g = state.gardener;
  const t = state.time;
  const walk = Math.min(1, Math.hypot(g.tx - g.x, g.ty - g.y) / 30);
  const bob = Math.sin(t * (4 + walk * 7)) * (1.5 + walk * 2.5);
  const faceDir = state.mouse.x >= g.x ? 1 : -1;
  ctx.save();
  ctx.translate(g.x, g.y + bob);
  // shadow
  ctx.fillStyle = "rgba(46,42,38,0.18)";
  ctx.beginPath(); ctx.ellipse(0, 4 - bob, 21, 6, 0, 0, Math.PI * 2); ctx.fill();
  // legs + boots
  const step = Math.sin(t * (4 + walk * 7)) * walk * 6;
  line(ctx, -6, -18, -7 - step, -2, 5);
  line(ctx, 6, -18, 7 + step, -2, 5);
  ellipse(ctx, -8 - step, 0, 7, 4, "#7a4a2e", 2.2);
  ellipse(ctx, 8 + step, 0, 7, 4, "#7a4a2e", 2.2);
  // body: dungarees + shirt
  ctx.beginPath();
  ctx.moveTo(-14, -46); ctx.quadraticCurveTo(0, -52, 14, -46);
  ctx.lineTo(11, -16); ctx.quadraticCurveTo(0, -12, -11, -16); ctx.closePath();
  ctx.fillStyle = "#4a7fb5"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -46); ctx.quadraticCurveTo(0, -52, 14, -46); ctx.lineTo(13, -34); ctx.lineTo(-13, -34); ctx.closePath();
  ctx.fillStyle = "#e2725b"; ctx.fill(); ctx.stroke();
  // head
  circle(ctx, 0, -62, 15, "#f2c297");
  // straw hat
  ctx.beginPath(); ctx.ellipse(0, -70, 24, 6.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#eec95e"; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -74, 12.5, 7, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#eec95e"; ctx.fill(); ctx.stroke();
  line(ctx, -12, -71, 12, -71, 3.4);
  face(ctx, faceDir * 2, -60, 0.78, "happy", t);
  // arms + held tool
  const pour = state.pour !== null;
  if (g.tool === "can" || pour) {
    // watering can held out and tipped, the brief's required still
    const tip = pour ? -0.85 : -0.3;
    line(ctx, 10, -40, 26, -34, 4.6);
    ctx.save();
    ctx.translate(34, -32);
    ctx.rotate(tip);
    ctx.beginPath();
    ctx.moveTo(-13, -8); ctx.lineTo(11, -8); ctx.lineTo(14, 10); ctx.lineTo(-11, 10); ctx.closePath();
    ctx.fillStyle = "#c94f42"; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(-24, 8); ctx.lineTo(-25, 3); ctx.lineTo(-12, -3); ctx.closePath();
    ctx.fillStyle = "#a03a30"; ctx.fill(); ctx.stroke();
    circle(ctx, -25, 6, 3.6, "#7c2d24", 2);
    ctx.beginPath(); ctx.arc(2, -8, 9, Math.PI, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    if (pour) {
      ctx.strokeStyle = "rgba(90,160,220,0.8)";
      ctx.lineWidth = 2.4;
      for (let k = 0; k < 5; k++) {
        const dx = 8 + k * 5;
        ctx.beginPath();
        ctx.moveTo(12, -22);
        ctx.quadraticCurveTo(20 + dx * 0.4, -8, 16 + dx, 14 + (k % 2) * 5);
        ctx.stroke();
      }
    }
  } else if (g.tool === "seed") {
    line(ctx, 10, -40, 24, -30, 4.6);
    ctx.save();
    ctx.translate(28, -26); ctx.rotate(0.2);
    ctx.fillStyle = "#f7efdc"; ctx.fillRect(-9, -12, 18, 24);
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.strokeRect(-9, -12, 18, 24);
    circle(ctx, 0, -2, 5.5, "#79bd57", 2);
    ctx.restore();
  } else if (g.tool === "basket") {
    line(ctx, 10, -40, 22, -28, 4.6);
    ctx.save();
    ctx.translate(26, -20);
    ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(13, -4); ctx.lineTo(9, 10); ctx.lineTo(-9, 10); ctx.closePath();
    ctx.fillStyle = "#b5761a"; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -5, -7, 5.5, "#e2483a", 2.2);
    circle(ctx, 5, -7, 5.5, "#f08a2e", 2.2);
    ctx.restore();
  } else {
    line(ctx, 10, -40, 17, -24, 4.6);
    line(ctx, -10, -40, -17, -24, 4.6);
  }
  ctx.restore();
}

// --- Ambleback's head ---------------------------------------------------------
export function drawTortoiseHead(ctx, state) {
  const t = state.time;
  const mood = moodOf(state);
  const cx = 1076;
  const cy = 196 + Math.sin(t * 0.9) * 4;
  ctx.save();
  // neck rolling down to the shell
  ctx.beginPath();
  ctx.moveTo(972, 300); ctx.quadraticCurveTo(960, 210, 992, 168);
  ctx.lineTo(1090, 128); ctx.quadraticCurveTo(1150, 190, 1168, 300);
  ctx.closePath();
  ctx.fillStyle = "#8fae6b";
  ctx.fill();
  ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
  // head: a big gentle dome of a face
  ctx.beginPath();
  ctx.ellipse(cx, cy, 104, 88, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#9cbb74";
  ctx.fill();
  ctx.lineWidth = 3.6; ctx.stroke();
  // shell-cap crest + spots
  ctx.beginPath(); ctx.ellipse(cx - 8, cy - 62, 74, 30, -0.12, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#7d9a46"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(82,122,58,0.5)";
  for (const [sx, sy, sr] of [[-58, -18, 10], [52, -34, 8], [66, 22, 9], [-70, 26, 7]]) {
    ctx.beginPath(); ctx.ellipse(cx + sx, cy + sy, sr, sr * 0.7, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // leafy tuft hair
  leaf(ctx, cx - 16, cy - 88, 26, -2.1, "#5da24a");
  leaf(ctx, cx + 8, cy - 90, 30, -1.1, "#6db457");
  leaf(ctx, cx + 26, cy - 84, 22, -0.3, "#5da24a");
  // the great eye
  const blink = (t % 4.6) < 0.13 || mood === "hungry" && (t % 3.1) < 0.2;
  if (blink) {
    line(ctx, cx - 46, cy - 8, cx - 18, cy - 8, 3.6);
  } else {
    circle(ctx, cx - 32, cy - 8, 15, "#fdfdf6", 3);
    circle(ctx, cx - 30, cy - 8, 7.5, INK, 0);
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(cx - 27, cy - 11, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  line(ctx, cx - 52, cy - 30, cx - 14, cy - 27, 3.4); // brow
  // nostril + cheek
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.ellipse(cx + 52, cy + 6, 3.4, 2.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(232,110,110,0.4)";
  ctx.beginPath(); ctx.ellipse(cx + 34, cy + 26, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  // mouth by mood
  ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineCap = "round";
  ctx.beginPath();
  if (mood === "joyful") ctx.arc(cx + 18, cy + 26, 26, 0.15 * Math.PI, 0.8 * Math.PI);
  else if (mood === "content") ctx.arc(cx + 18, cy + 30, 20, 0.2 * Math.PI, 0.75 * Math.PI);
  else if (mood === "peckish") ctx.moveTo(cx - 2, cy + 44), ctx.lineTo(cx + 38, cy + 44);
  else ctx.arc(cx + 18, cy + 58, 16, 1.2 * Math.PI, 1.8 * Math.PI);
  ctx.stroke();
  if (mood === "joyful") {
    ctx.fillStyle = "#7a3b2e";
    ctx.beginPath(); ctx.ellipse(cx + 18, cy + 40, 10, 6, 0, 0, Math.PI); ctx.fill();
  }
  ctx.restore();
}

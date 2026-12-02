// gameover.js — the year's-end reckoning: after Frostmere's last day the
// tortoise stops, the keeper counts the year, and Ambleback gives her
// verdict. Press R and the road goes on.
import { INK, PAPER } from "./palette.js";
import { rankOf } from "./garden.js";

const VERDICTS = {
  S: "“A legendary garden. I shall brag about it at every river crossing.”",
  A: "“A splendid year, keeper. My shell has never felt so loved.”",
  B: "“A good garden, honestly kept. We amble on.”",
  C: "“Modest blooms — but the road is long and so am I.”",
  D: "“We grew… mostly character. Feed me better next year.”",
};

export function drawSummary(ctx, state) {
  ctx.fillStyle = "rgba(30,38,26,0.55)";
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(330, 148, 620, 504, 18);
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("YEAR " + state.year + " ON THE ROAD", 640, 206);
  ctx.font = "italic 16.5px Georgia, serif";
  const rank = rankOf(state);
  ctx.fillText(VERDICTS[rank], 640, 238);
  // the great rank shell
  ctx.beginPath();
  ctx.ellipse(640, 326, 62, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#7d9a46";
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 326, 36, 29, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(46,42,38,0.55)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = "#fdfdf6";
  ctx.font = "bold 52px Georgia, serif";
  ctx.fillText(rank, 640, 346);
  const rows = [
    ["Crops harvested", state.stats.harvested],
    ["Coins earned", state.stats.earned + "c"],
    ["Orders delivered", state.stats.orders],
    ["Meals fed to Ambleback", state.stats.fed],
    ["Pests & crows shooed", state.stats.shooed],
    ["Bloom Score", state.score],
  ];
  ctx.font = "17.5px Georgia, serif";
  rows.forEach(([label, value], i) => {
    const y = 428 + i * 27;
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.fillText(label, 420, y);
    ctx.textAlign = "right";
    ctx.font = "bold 17.5px Georgia, serif";
    ctx.fillText(String(value), 860, y);
    ctx.font = "17.5px Georgia, serif";
  });
  ctx.textAlign = "center";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillStyle = "#3f7a34";
  ctx.fillText("PRESS R — AMBLE INTO YEAR " + (state.year + 1), 640, 428 + rows.length * 27 + 24);
  ctx.textAlign = "left";
}

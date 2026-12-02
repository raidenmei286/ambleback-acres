// main.js — boot: state, input, the frame loop, and the ?shot= staging
// hook the screenshot captures use.
import { newGame } from "./state.js";
import { createActions, update } from "./garden.js";
import { attachInput } from "./input.js";
import { render } from "./render.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = newGame();
const actions = createActions(state);
attachInput(canvas, state, actions);

const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  applyShot(state, Number(shot));
  state.time = 2.4; // let idle animation settle into a living frame
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__ambleback = { state, actions };

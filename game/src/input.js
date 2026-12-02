// input.js — mouse and keyboard wiring. Geometry (bed rectangles, panel
// hit boxes) comes from layout.js so render and input never disagree.
import { bedRect, HEAD_BOX, SLEEP_BOX, MUTE_BOX, SELL_BOX, seedBox, crateBox, shopBox } from "./layout.js";
import { ensureAudio } from "./audio.js";

export function attachInput(canvas, state, actions) {
  const toGame = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * canvas.width,
      y: ((ev.clientY - r.top) / r.height) * canvas.height,
    };
  };

  canvas.addEventListener("mousemove", (ev) => {
    const p = toGame(ev);
    state.mouse = p;
    state.hoverBed = -1;
    for (let i = 0; i < state.beds.length; i++) {
      const b = bedRect(i);
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) state.hoverBed = i;
    }
    if (state.screen === "play") {
      state.gardener.tx = Math.min(860, Math.max(60, p.x));
      state.gardener.ty = Math.min(760, Math.max(180, p.y + 26));
    }
  });

  canvas.addEventListener("click", (ev) => {
    ensureAudio(state);
    const p = toGame(ev);
    if (state.screen === "title") { actions.start(); return; }
    if (state.screen === "summary") return;
    if (inBox(p, MUTE_BOX)) { actions.toggleMute(); return; }
    if (inBox(p, SLEEP_BOX)) { actions.sleep(); return; }
    if (inBox(p, SELL_BOX)) { actions.sellAll(); return; }
    if (inBox(p, HEAD_BOX)) { actions.clickHead(); return; }
    for (let i = 0; i < 6; i++) if (inBox(p, seedBox(i))) { actions.clickSeed(i); return; }
    for (let i = 0; i < 6; i++) if (inBox(p, crateBox(i))) { actions.clickCrate(i); return; }
    const shops = ["sprinkler", "scarecrow", "bigcan", "shellbeds"];
    for (let i = 0; i < 4; i++) if (inBox(p, shopBox(i))) { actions.buy(shops[i]); return; }
    if (state.hoverBed >= 0) actions.clickBed(state.hoverBed);
  });

  window.addEventListener("keydown", (ev) => {
    if (state.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) { actions.start(); return; }
    if (state.screen === "summary" && ev.code === "KeyR") { actions.newYear(); return; }
    if (state.screen !== "play") return;
    if (ev.code === "Space") { ev.preventDefault(); actions.sleep(); }
    const n = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6"].indexOf(ev.code);
    if (n >= 0) actions.clickSeed(n);
    if (ev.code === "KeyM") actions.toggleMute();
  });
}

function inBox(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

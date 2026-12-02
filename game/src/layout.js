// layout.js — every rectangle the renderer draws and the input reads.
// One source of truth for beds, panels and buttons on the 1280x800 stage.
export const W = 1280;
export const H = 800;

export const HUD_BOX = { x: 0, y: 0, w: 1280, h: 60 };
export const CAL_BOX = { x: 24, y: 68, w: 862, h: 34 };
export const SIDE_BOX = { x: 896, y: 316, w: 360, h: 460 };
export const HEAD_BOX = { x: 908, y: 76, w: 336, h: 228 };

export const MUTE_BOX = { x: 1196, y: 12, w: 64, h: 36 };
export const SLEEP_BOX = { x: 1040, y: 12, w: 148, h: 36 };

export const BED_W = 168;
export const BED_H = 116;
export const BED_X0 = 96;
export const BED_Y0 = 246;
export const BED_DX = 186;
export const BED_DY = 134;

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { x: BED_X0 + col * BED_DX, y: BED_Y0 + row * BED_DY, w: BED_W, h: BED_H };
}

export function bedCenter(i) {
  const r = bedRect(i);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// Sidebar rows: seeds 0..5, crate 0..5, shop 0..3.
export function seedBox(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 908 + col * 114, y: 352 + row * 64, w: 106, h: 58 };
}

export function crateBox(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 908 + col * 114, y: 528 + row * 50, w: 106, h: 46 };
}

export const SELL_BOX = { x: 1108, y: 628, w: 136, h: 34 };

export function shopBox(i) {
  return { x: 908, y: 676 + i * 24, w: 336, h: 22 };
}

export const ORDER_BOX = { x: 908, y: 478, w: 336, h: 30 };

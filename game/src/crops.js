// crops.js — the six plantable characters of Ambleback Acres. Every crop is
// a little being with a face at every growth stage; `days` is watered days
// to maturity, `loves` is the biome index whose season grows it faster.
export const CROPS = [
  { id: "turnip", name: "Turnip Tot", cost: 5, sell: 12, days: 2, loves: 0,
    body: "#f3e9f7", trim: "#9b6bc4", blurb: "Sprouts if you so much as hum." },
  { id: "carrot", name: "Carrot Kid", cost: 8, sell: 20, days: 3, loves: 0,
    body: "#f08a2e", trim: "#4d9b47", blurb: "All hair, no patience." },
  { id: "tomato", name: "Tomato Imp", cost: 12, sell: 30, days: 3, loves: 1,
    body: "#e2483a", trim: "#3f8f3a", blurb: "Sunbathes professionally." },
  { id: "corn", name: "Corn Sprite", cost: 15, sell: 38, days: 4, loves: 1,
    body: "#f5c93f", trim: "#5da24a", blurb: "Tall, golden, listens well." },
  { id: "pumpkin", name: "Pumpkin Pal", cost: 25, sell: 65, days: 5, loves: 2,
    body: "#ef7d20", trim: "#7a5a2e", blurb: "Emberwood's round royalty." },
  { id: "frostberry", name: "Frostberry", cost: 20, sell: 55, days: 4, loves: 3,
    body: "#7fb2e0", trim: "#e8f2fa", blurb: "Only blooms in the cold." },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Growth stage from watered ticks: 0 seed, 1 sprout, 2 leafy, 3 mature.
export function stageOf(crop) {
  if (!crop) return -1;
  if (crop.ticks >= CROP_BY_ID[crop.id].days) return 3;
  if (crop.ticks <= 0) return 0;
  if (crop.ticks === 1) return 1;
  return 2;
}

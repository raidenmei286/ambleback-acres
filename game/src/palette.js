// palette.js — the Ambleback Acres colours: warm storybook inks, and one
// tint set per biome the tortoise ambles through.
export const INK = "#2e2a26";
export const PAPER = "#f7efdc";
export const GOLD = "#e9a13b";
export const COIN = "#f2b33d";

export const BIOMES = [
  {
    name: "Meadowmere", season: "Spring",
    sky: ["#bfe6f5", "#e8f7e3"], far: "#9ccb8e", mid: "#77b364",
    grass: "#79bd57", shell: "#6d9e4f", shellDark: "#527a3a", soil: "#7a5233", soilWet: "#54371f",
  },
  {
    name: "Sunsprawl", season: "Summer",
    sky: ["#a8dcf7", "#fdf3c9"], far: "#e3cf8f", mid: "#c9b264",
    grass: "#a9bd4e", shell: "#7d9a46", shellDark: "#5d7533", soil: "#86603a", soilWet: "#5d3f22",
  },
  {
    name: "Emberwood", season: "Autumn",
    sky: ["#f7d9ae", "#fdeeda"], far: "#d99a5b", mid: "#b96f3e",
    grass: "#b98a44", shell: "#7c8440", shellDark: "#5c6330", soil: "#75502f", soilWet: "#4f3319",
  },
  {
    name: "Frostmere", season: "Winter",
    sky: ["#c3d9ee", "#f2f7fb"], far: "#aebfd2", mid: "#8fa5ba",
    grass: "#dfe9ee", shell: "#7d9271", shellDark: "#5d7052", soil: "#6e5138", soilWet: "#48331f",
  },
];

export const SEASON_NAMES = BIOMES.map((b) => b.season);

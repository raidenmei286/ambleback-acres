// tortoise.js — Ambleback herself: mood from contentment, the lines she
// says, and what her contentment does for the garden.
export function moodOf(state) {
  const c = state.contentment;
  if (c >= 75) return "joyful";
  if (c >= 50) return "content";
  if (c >= 28) return "peckish";
  return "hungry";
}

export const MOOD_LINES = {
  joyful: ["The whole hill is humming.", "Best garden on any road.", "I dreamed this garden. It came true."],
  content: ["A fine pace, keeper.", "Sun on my shell, roots in my garden.", "We amble, therefore we bloom."],
  peckish: ["A keeper's garden feeds its hill too…", "Something crunchy would be lovely.", "My shell feels light today."],
  hungry: ["Keeper. The hill is hungry.", "One little turnip? For the road?", "I carried the garden all year, you know."],
};

export function lineFor(state) {
  const lines = MOOD_LINES[moodOf(state)];
  return lines[Math.floor(state.rng() * lines.length)];
}

// Contentment aura: at 50+ the tortoise's hum gives watered crops a
// chance of a bonus growth tick at dawn.
export function auraActive(state) {
  return state.contentment >= 50;
}

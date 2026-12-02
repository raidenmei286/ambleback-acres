# Ambleback Acres

**A garden that grows on the back of a giant tortoise — and ambles into a new land every season.**

Ambleback is an ancient, gentle tortoise. On her shell ride twelve garden
beds, one keeper (you), and everything a gardening game needs: seed
packets, a watering can, a harvest crate, standing orders, a keeper's
shop, and a 28-day season calendar with the weather printed on it.

## The hook

- **The garden moves.** Each season Ambleback ambles into a new biome —
  Spring in Meadowmere, Summer in Sunsprawl, Autumn in Emberwood, Winter
  in Frostmere — and the whole world changes with her: palette, weather,
  scenery, and which crops thrive.
- **The hill is a character.** Her great face fills the screen's corner.
  Feed her from your harvest crate and her contentment rises; at 50+ her
  humming gives watered crops bonus growth. Let her go hungry and the
  garden feels it.
- **Every plant is a person.** Six plant folk — Turnip Tot, Carrot Kid,
  Tomato Imp, Corn Sprite, Pumpkin Pal and Frostberry — grow through four
  stages, each with its own body and face: sleepy seed, curious sprout,
  leafy juvenile, and a proud, haloed READY at maturity.

## How to play

Open `game/index.html` in a desktop browser. Fully offline, no network.

- Click a **seed packet**, then click a **bed** to plant.
- Click a growing crop to **water** it (watch the soil darken), click a
  READY crop to **harvest**, click pests and crows to **shoo** them.
- **Sell** the crate for coins, fill **orders** for bonuses, buy
  **upgrades** (Sprinkler, Scarecrow, Big Can, Shell Beds).
- Click a crate crop, then **Ambleback's head**, to feed her.
- **End Day** (or Space) brings the dawn: watered crops grow, rain waters
  everything, and the calendar marches through the seasons. After
  Frostmere's last day comes the year's reckoning — then press **R** and
  amble into a new year.
- Keys: `1–6` pick a seed packet, `Space` ends the day, `M` mutes.

## Layout of the entry

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via the kit's builder.
- `game/` — the playable game, one job per module under `game/src/`
  (state, garden logic, characters, tortoise, render, HUD, input, audio,
  crops, layout, shots, summary).
- `screenshots/` — four real captures of the game's own staged states.
- `vendor/makefun-game.ts` — the kit's dossier builder, copied unchanged.

MIT licensed.

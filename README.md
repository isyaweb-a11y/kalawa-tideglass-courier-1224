# KALAWA — The Tideglass Courier

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/isyaweb-a11y/kalawa-tideglass-courier-1224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/isyaweb-a11y/kalawa-tideglass-courier-1224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open world courier game across a volcanic archipelago, built for
make.fun's "Make the best open world game" bounty. You are the tideglass
courier of Kepulauan Kalawa: five inhabited islands joined by stone
causeways under the sleeping Gunung Kala. Walk, or ride your wind-scooter,
follow the dotted gold route between named landmarks, talk to islanders,
and carry six parcels — tideglass ink, coral peppers, a wind-bell ribbon,
moonwell oil, a tide chart, a star map — until the Festival of Lanterns.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Static files only, no network requests, keyboard and mouse:

- **WASD / arrows** — walk and ride · **Shift** — hurry
- **E** — talk to islanders, mount / park the wind-scooter
- **M** — archipelago map with route and landmarks
- **Click** — pin a route waypoint · **Wheel** — camera zoom · **B** — bell

## The world

- Five towns (Pelabuhan Senja, Bukit Lonceng, Pasar Karang, Tanjung Api
  Kecil, Kebun Awan), twelve named landmarks to discover, a rotating
  lighthouse beam, windmill, moon well, star balcony and market stalls.
- A six-parcel delivery chain that pulls you across every causeway, a
  tide-pass that stamps each delivery, dialogue with ten islanders.
- Day cycle from dawn gold to lantern night, monsoon rain squalls,
  trade-wind gusts that push leaves, smoke and the scooter.
- Minimap and full map that match the ground, compass ribbon with parcel
  marker, objective beacon, synthesized gamelan-pluck audio (no files).

## Layout

- `game/` — the playable game: `index.html` plus one ES module per system
  under `game/src/` (world data, terrain, actors, quests, weather, HUD,
  input, audio, main loop). No library, no build step.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game in a browser.
- `serve.ts` — local static server for play-testing.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.

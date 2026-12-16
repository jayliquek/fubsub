# Implementation plan

Follows the spec's build order. Each phase ends with something Jay can open on a
phone.

## Phase 0: Screens (done)

- Vite + React + TypeScript, installable as a Home Screen web app (manifest).
- Design tokens in `src/styles/tokens.css`; icon set in `src/icons`.
- Five screens from the mockups on sample data: Home, Ride map, Riding, Check in,
  Collection.
- Tile renderer (`Mosaic`) drawing `tiles.json` pictures with a tile-by-tile
  fill in.

## Phase 1: Station list, live trains and delays (every line, every station)

1. Import the MTA station list (475 entries) into `stations.json` with complex
   IDs, GTFS stop IDs, lines and lat/lon. Write a small script so it can be
   re-run.
2. Feed server: one small service (Cloudflare Worker, Fly.io or similar) that
   reads MTA GTFS-realtime trip updates and alerts and returns
   `{ arrivals: Arrival[], statuses: LineStatus[], fetchedAt }` per station.
   Cache for ~20 s. Rewrite MTA alert text into plain words.
3. Find my station: "Show me what's here" start screen, browser geolocation,
   nearest station computed on the phone (location never leaves it), one-tap
   fix through the station picker.
4. Next trains row with tap for every line, delay lines in plain words, the
   all-lines status screen (22 lines + 3 shuttles), and the serious-delay
   layout where the alert takes the top spot.

## Phase 2: Fact cards, Found it, fare cards, collection

1. Load Jay's full fact dataset (84 facts) and wire the fallback: station fact,
   then MTA art catalog entry, then line fact, then any-station fact.
2. MTA art catalog import for step 2 of the fallback.
3. "Found it" with set progress ("3 of 5 found").
4. Fare cards from the card list (19 cards, 15 pictures) through one template,
   one per visit, flip for the story.
5. Collection: replace the sample finds with real ones; month paging.
6. Real tile pictures in `tiles.json` (or a converter from photos to tile grids).

## Phase 3: Ride, countdown, no signal, usage

1. Ride screen from real trip data: pick any stop with a direct train, list the
   stops and what to spot, tap a stop to correct it.
2. Q countdown from DeKalb Av to Manhattan: tap when the doors close, count down
   to the tunnel art on the right. Time it on three rides.
3. No signal: service worker caches the app, data files and last feed answer;
   show the age of old train times first.
4. Anonymous usage counts of opens and "Found it" per station.

## Phase 4: Share with 10 friends for two weeks before P1

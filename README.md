# Funsub

Formerly called Headhouse in the spec and mockups.

A mobile web app that makes the NYC subway worth looking up for. Open it at any
subway station to see the next trains and something to look for while you walk,
wait or ride. The MVP goes to Jay and about 10 friends as a link, with an iPhone
app to follow.

This README is the product spec (Dec 14, 2026) turned into build notes. The
step-by-step plan lives in [docs/PLAN.md](docs/PLAN.md).

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and build to dist/
```

Screens: `/` Home, `/ride` Ride map, `/riding` Riding, `/check-in` Check in,
`/collection` Collection. They run on sample data today (see "Status").

## The problem

Subway apps treat the ride as dead time. Art, sealed platforms and old tilework
sit in plain view, and nothing points them out at the right moment. Citymapper
already covers trip planning. Funsub bets that timing and charm bring people
back.

| It is | It isn't |
| --- | --- |
| A companion for the walk, the wait and the ride | A door-to-door trip planner |
| Every subway station in New York City | Buses, commuter or Staten Island rail |
| A web link that works one-handed | An App Store app, yet |
| Hand-picked facts, each with a source | An AI-written fact feed |

## MVP (P0)

Home shows your station, a row of arrival times, then one large card. Two
buttons sit below: "Where to?" and a grid icon for your collection.

1. **Find my station.** "Show me what's here" opens the nearest station. One tap
   fixes a wrong guess, or pick from a list. Location stays on the phone.
2. **Next trains.** A row above the card shows three. Tap it for every line.
3. **Delays on every line.** Delays at your station show next to its trains, in
   plain words. One tap opens the status of all 22 lines and 3 shuttles. In a
   serious delay the alert takes the top spot and the fact card moves down.
4. **Stops left.** Pick any stop with a direct train. The ride screen lists each
   stop and what to spot. Tap a stop to correct it.
5. **A fact for where you are.** Waiting is the default; one tap switches to
   Walking or Riding. The card has a tile picture and one short line. Tap to
   expand it.
6. **Collect the set.** Tap "Found it" and the card shows "3 of 5 found". No
   account needed.
7. **Fare cards.** "Found it" at a station tied to a real limited-edition
   MetroCard earns our version of it. Flip it for the story. One card per visit.
8. **Your collection.** Cards cascade across the top, newest in front. Below, a
   month calendar shows each card on the day you found it. Tap one to flip it.
9. **Look up now, on one ride.** On the Q from DeKalb Av to Manhattan, tap when
   the doors close. A countdown says when the tunnel art is on your right.
10. **Lose signal.** Saved cards still work. Old train times and alerts show
    their age.

Loading shows a short fact, and photos fill in tile by tile.

### Moments and what they show

| State | What the rider sees | Rule |
| --- | --- | --- |
| Opening the app | One short line while the station loads | Station and trains replace it as soon as ready |
| Photo loading | Picture fills in tile by tile | Stops early if the photo is ready |
| Walking | One glanceable line on what to spot | No long text while moving |
| Waiting | Photo cards and longer facts, swiped by hand | Next trains stay in view |
| Riding | Countdown to the next thing to see | Only on rides we have timed |
| No signal | "You're underground, like about 60% of stations." Then saved cards | Say first that saved train times are old |
| Serious delay | The delay first, then trains that still run | No loading jokes. Fact card moves below the alert |

## How every station gets a card

All 84 facts in the fact dataset ship in the MVP. They cover about 35 stations,
so the app works down this list until it finds something. No station is ever
empty.

1. A fact about this station, from our dataset.
2. The artwork here (title, artist, year) from the MTA art catalog.
3. A fact about your line, or else one that fits any station.

Station names, lines and locations come from the MTA station list (475 entries).
The fallback lives in `factsFor()` in [src/lib/store.tsx](src/lib/store.tsx).

## Content: Jay's sheets

The facts and fare cards come from two Claude Sheets that Jay edits:

- **Subway fact dataset** (Facts tab): 84 facts in 11 sets, each with stop IDs,
  moment (Walking, Waiting, Riding), where to look, priority, status and sources.
- **MetroCard collaborations** (MetroCards tab): the 19 P0 cards, earned by
  "Found it" at a station that sold the real card, with 15 tile pictures.

To update the app after editing a sheet:

1. Download each tab as CSV from the sheet's page and save it over
   `data/sheets/facts.csv` or `data/sheets/metrocards.csv`.
2. Run `npm run import-sheets`. It rewrites `src/data/facts.json`,
   `sets.json`, `cards.json` and `stations-from-dataset.json`.
3. Commit and push. Vercel redeploys.

Fact IDs are made from the station and the first words of the fact, and finds
are saved by ID, so rewording the start of a fact resets who found it.
Facts marked "Needs checking" still ship, but show last. Notes are never shown.

Stations come from the MTA's own list: download
[MTA Subway Stations](https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f)
as CSV into `data/mta/stations.csv` and run `npm run import-stations`.

The MTA 2019 fact bank from the spec lives in `src/data/fact-bank-2019.json`,
the opening lines in `loading-lines.json` and the P1 quiz in `quiz.json`.

## Architecture

Built to move to iPhone: only the screens and the tile renderer get rebuilt.

```
src/
  data/          Content as plain JSON + types.ts (shared with the iPhone app)
    stations.json  MTA station list: 424 stations from 475 stops (generated)
    stations-from-dataset.json  Every station the fact dataset names
    facts.json     Fact dataset, all 84 (generated from data/sheets)
    sets.json      The 11 sets facts are collected in (generated)
    cards.json     The 19 P0 fare cards (generated)
    fact-bank-2019.json, loading-lines.json, quiz.json  From the spec
    tiles.json     Tile pictures as color grids
    lines.json     Route bullet colors
    routes.json    Every line's stop order, travel times and track shapes (generated from MTA GTFS)
  styles/tokens.css  The one style file: colors, type, spacing, motion
  components/    Mosaic (tile renderer), bullets, mode switch, buttons, cards
  screens/       Home, Ride, Riding, CheckIn, Collection
  icons/         Funsub icon set (SVG, currentColor)
  lib/store.tsx  App state, location, the ride in progress, fact fallback, finds
  lib/transit.ts Ride planning (direct or one change) and stop-by-stop tracking
  lib/live.ts    Polls /api/trains every 20 s while the page is open
api/
  trains.ts      Vercel function: MTA GTFS-realtime feeds → JSON, cached 15 s
```

- **Content is data.** Stations, facts, cards and tile pictures are JSON. Jay
  edits the fact dataset and the app reloads it. Each fact has its MTA stop IDs
  and a source.
- **One small server.** `api/trains.ts` runs as a Vercel function. It reads the
  MTA's free GTFS-realtime feeds (no key needed), decodes them and returns
  `{ at, trips: [{ id, line, dir, stops: [[stopId, unixTime]] }] }`, cached at
  the edge for 15 seconds so every phone shares one MTA call. `npm run dev`
  serves it locally too.
- **Wayfinding.** GPS doesn't work underground, so the app matches you to a
  train instead: from your station and destination it plans the ride
  (`npm run import-gtfs` builds the schedule data), picks the next train due at
  your stop, and follows that train stop by stop in the live feed. With no
  signal it falls back to the timetable from when that train reached you.
  Above ground, a location fix near a stop pins you to it.
- **One style file.** `tokens.css` holds every color, size, spacing step and
  motion timing.
- **Finds can move.** Each find is saved as `{ id, kind, date }` with its stop or
  card ID, ready to import into the iPhone app.
- **Usage:** anonymous counts of opens and "Found it" taps per station, no names.

## Status

| Area | State |
| --- | --- |
| Home, Ride map, Riding, Check in, Collection screens | Built from the mockups |
| Mode switch, fact carousel, tap to expand, station picker | Built |
| Tile renderer with tile-by-tile fill in | Built (canvas) |
| Finds saved on the phone, fare card flip | Built (localStorage) |
| "Show me what's here" start screen, all-lines status screen | Not designed yet |
| Location (finds your station), live train times, feed server | Built |
| Stop-by-stop ride tracking on every line, one change max | Built (live, timetable fallback, GPS above ground) |
| Drawn ride map from real track shapes | Built |
| Delays and service alerts | Not started |
| Fact dataset (84), sets with "3 of 5 found", 19 fare cards | Built, imported from Jay's sheets |
| Full MTA station list (475 stops, 424 stations) | Built, from data.ny.gov (`npm run import-stations`) |
| Real tile art | Not started. Tile pictures are placeholders |
| Q countdown ride, no-signal mode, usage counts | Not started |

The collection screen shows sample finds until the phone has real ones.

## Success targets

Four weeks after sharing with 10 friends: 5 use it three days a week, 7 can name
something they noticed, and every station opens to a card.

## Risks

- Location fails underground. Always show the guessed station, with a one-tap fix.
- Most stations lack their own fact. Write next for the ones friends open most.
- The countdown fires late. Time it on three rides; the app must stay on screen.
- Browsers can clear saved finds. Ask friends to add it to their Home Screen.
- A fact is wrong or gone. Fix it in the dataset when a friend reports it.
- Branding. Funsub needs a trademark check. MTA logos and maps need a license
  (the route bullets here use MTA colors and need checking before sharing).

## Later (P1)

Mini quiz, swappable tile pictures, browse from home, more countdown rides (the 6
past old City Hall, the L, the 4/5), friend check-ins and community counts, 27
more fare cards, transfers and best exits, and the iPhone app with lock screen
countdown and widget.

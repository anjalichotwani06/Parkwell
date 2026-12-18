# ParkFlow

*Don't just find parking. Distribute it intelligently.*

A congestion-aware parking recommender for Nagpur (pilot area: Sitabuldi). Pick a destination on the map; ParkFlow filters out prohibited/unverified zones, ranks the rest with a transparent rule-based score, explains each ranking, and uses a **pending-arrivals ledger** so drivers already on their way lower a zone's estimated availability for the next driver.

## IMPORTANT: data status
- `server/src/data/zones.json` is a **DEMO SEED**: 8 illustrative zones near Sitabuldi. Coordinates are approximate placeholders, **not surveyed parking sites**. Legality ("verified_allowed" etc.), capacity and occupancy are **assumed/simulated** and labelled so in the UI.
- **There is no live occupancy data.** Availability = a simulated hour-of-day baseline minus pending soft claims.
- OSM ingestion (`npm run osm:ingest`) produces a **separate** file of mapped candidates, all `legality: unverified`. Nothing loads it into the app yet.
- A "claim" ("I'm heading here") is a **simulated soft claim**, never a reservation.
- Not included (by design): ML, LLMs/Gemini, JEV, auth, payments, sensors.

## Prerequisites (Windows)
1. **Node.js 20 LTS or newer** (built and tested here on Node 22) - https://nodejs.org. Includes npm.
2. **VS Code** (optional but recommended). 
3. Check in a terminal: `node -v` and `npm -v`.

## Install and run
Two terminals are needed because backend and frontend are two separate programs that each keep running.

Terminal 1 (backend, VS Code: Terminal > New Terminal):
```
cd server
npm install
npm run dev
```
Expect: `ParkFlow API running on http://localhost:5000`

Terminal 2 (frontend, use the "+" button for a second terminal):
```
cd client
npm install
npm run dev
```
Expect: `Local: http://localhost:5173/`

Open **http://localhost:5173**. No environment variables are required (backend port can be changed with `PORT`).

### Check the frontend can reach the backend
Open http://localhost:5173/api/health - it should show `{"status":"ok","service":"parkflow-api"}`. (This goes through the Vite proxy, the same path the app uses.) Then click the map: ranked suggestions should appear on the left.

### Stop / restart
Ctrl+C in each terminal. Restart with `npm run dev`. Restarting the backend clears all ledger claims (in-memory).

## Using the app
1. Click the map (or "Use pilot-area centre") to set a destination.
2. Choose vehicle, arrival hour, walk radius - results update automatically.
3. Click a marker or card for details (legality, capacity, data source, last updated, why this rank).
4. "I'm heading here" creates a soft claim; the zone's estimated free spaces drop for the next search. "I've parked"/"Cancel" ends it. Claims expire after 10 minutes.

## Tests
```
cd server
npm test
```
Runs 19 tests (API, filters, ledger, OSM transform with an offline fixture). The frontend has no automated tests yet; see the manual checklist in TROUBLESHOOTING.md.

## OSM ingestion
```
cd server
npm run osm:ingest -- --input tests/fixtures/overpass-sample.json --output src/data/osm/test-output.json   # offline
npm run osm:ingest -- --bbox 21.136,79.078,21.156,79.098 --save-raw                                           # live, run once
```
For live runs set a contact in PowerShell first: `$env:OVERPASS_CONTACT="you@example.com"` (cmd: `set OVERPASS_CONTACT=you@example.com`). The live path has **not** been tested (it needs internet access to overpass-api.de). OSM data is © OpenStreetMap contributors (ODbL).

## Known limitations
- Demo data only (see above). Real use needs site-verified zones.
- Walking distance = 1.3 x straight-line distance (an assumption), not routed.
- No congestion factor, no near-tie rotation yet.
- Frontend visual behaviour (map, markers, layout, tile loading) has not been verified in a real browser by the author of this scaffold.

## Documents
ARCHITECTURE.md · FILE_GUIDE.md · API_DOCUMENTATION.md · TROUBLESHOOTING.md

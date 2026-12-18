# File Guide
Every project file, what it's for, and how it connects. (`node_modules/`, `client/dist/` and lock files are generated.)

## Root
- `README.md`, `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `TROUBLESHOOTING.md`, `FILE_GUIDE.md` - handover docs; update them when behaviour changes.
- `.gitignore` - keeps `node_modules`, build output, logs and large raw OSM downloads out of git.

## server/ (Node + Express, ES modules)
- `package.json` - dependencies (express, cors) and scripts: `start`, `dev` (auto-reload), `test` (runs the three test files), `osm:ingest`. `"type":"module"` enables `import` syntax.
- `src/index.js` - starts listening on `PORT` (default 5000). Imports `app.js`. Separate from `app.js` so tests can import the app without opening a fixed port.
- `src/app.js` - builds the Express app: `cors()`, `express.json()`, `/api/health`, mounts `routes/parking.js` at `/api/parking` and `routes/claims.js` at `/api/claims`, then 404 and 500 handlers.
- `src/routes/parking.js` - `GET /`, `GET /nearby`, `POST /recommend`. Validates input (`validLatLng`, vehicleType, hour, radius) then calls services. Uses `parkingService` and `recommendationService`.
- `src/routes/claims.js` - ledger endpoints. Checks the zone exists and reuses `hardFilterReason` so prohibited/unverified zones can't be claimed. Calls `ledgerService`.
- `src/services/parkingService.js` - loads `zones.json` and `profiles.json` once. `getAllZones`, `getZoneById`, `getZonesNear` (adds `distanceM`), `getMeta`, `getProfiles`. The one place to change when moving to a DB or live feed.
- `src/services/recommendationService.js` - the engine: `hardFilterReason`, `scoreZone`, `explain`, `recommend`, exported `WEIGHTS`, `MAX_RADIUS_M`, `DETOUR`. Reads pending claims from `ledgerService`. See ARCHITECTURE.md for the formula.
- `src/services/ledgerService.js` - in-memory soft-claim ledger: `createClaim`, `markArrived`, `cancelClaim`, `expireStale`, `pendingCounts`, `listClaims`, `resetLedger` (tests only).
- `src/services/osmTransform.js` - pure Overpass-JSON -> candidate records (`transformOverpass`) and query builder (`buildOverpassQuery`). Used by the CLI and tests.
- `src/utils/geo.js` - `haversineM` distance in metres. Used by `parkingService`.
- `src/data/zones.json` - DEMO seed dataset (`meta` + `zones`). Schema per zone: `id, name, location, type, capacity{value,source}, occupancyProfile, legality{status,evidence}, vehicleTypes, provenance{geometry,capacity,occupancy,legality}, dataSource, lastUpdated`. Replace with real, verified zones later; keep the schema.
- `src/data/profiles.json` - SIMULATED hour-of-day occupancy curves (`market`, `residential`, `lot`) referenced by `occupancyProfile`.
- `src/data/osm/` - output folder of `osm:ingest` (`osm-parking.json`). Empty until you run the script; not read by the API.
- `scripts/osmIngest.js` - CLI: `--bbox` (live Overpass call) or `--input` (saved response), `--output`, `--save-raw`. Calls `osmTransform`.
- `tests/api.test.js` - starts the app on a random port and tests endpoints, filters across all hours/vehicles, determinism, validation, claims API.
- `tests/ledger.test.js` - ledger rules with an injected clock, and the availability effect in the engine.
- `tests/osm.test.js` - transform rules and offline CLI run against the fixture.
- `tests/fixtures/overpass-sample.json` - hand-written synthetic Overpass-format response (fake IDs; NOT real OSM data).

## client/ (React 18 + Vite + Leaflet)
- `package.json` - dependencies and scripts `dev`, `build`, `preview`.
- `vite.config.js` - React plugin; dev server on 5173; proxies `/api` to `http://localhost:5000`.
- `index.html` - page shell with `<div id="root">` and the script tag for `src/main.jsx`.
- `src/main.jsx` - mounts `<App/>`; imports Leaflet CSS and `styles.css`.
- `src/App.jsx` - top-level state and orchestration (see ARCHITECTURE.md "Frontend data flow"); shows the demo-data banner and errors; defines the anonymous per-tab `CLIENT_ID`.
- `src/api.js` - all backend calls; relative URLs; turns network/HTTP failures into readable Errors.
- `src/labels.js` - display text for legality/provenance, date formatting, Google Maps link builder.
- `src/components/Controls.jsx` - destination helper, vehicle toggle, hour select, radius slider.
- `src/components/MapView.jsx` - Leaflet map, OSM tiles with attribution, click-to-set destination, radius circle, colored markers (`divIcon`) by rank/legality.
- `src/components/Recommendations.jsx` - ranked cards and collapsible excluded list.
- `src/components/ZoneDetails.jsx` - details, provenance labels, explanation, Navigate link, claim/arrive/cancel buttons.
- `src/styles.css` - all styling; marker colors (`.pin.*`) and responsive layout.

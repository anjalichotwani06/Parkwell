# Architecture

```
Browser (React + Leaflet)  --/api/*-->  Vite dev proxy (5173)  -->  Express API (5000)
                                                                     routes -> services -> data (JSON) + in-memory ledger
```

## Layers (backend)
| Layer | Files | Rule |
|---|---|---|
| Routes | `routes/parking.js`, `routes/claims.js` | Validate input, call services, shape JSON. No business logic. |
| Services | `parkingService`, `recommendationService`, `ledgerService`, `osmTransform` | All logic. Pure where possible (easy to test). |
| Data | `data/zones.json`, `data/profiles.json`, `data/osm/*` | Static JSON. Swappable later for DB/live feed by changing only `parkingService`. |
| State | ledger Map in `ledgerService` | In-memory; lost on restart. |

## Recommendation pipeline (`recommend()`)
1. **Candidates**: zones within `radiusM` (straight-line haversine) of the destination.
2. **Hard filters** (`hardFilterReason`): exclude if legality is `verified_prohibited`, or not `verified_allowed` (unverified), or the zone doesn't accept the vehicle type. Excluded zones are returned with a reason, never ranked. A high score can't override a filter.
3. **Walk distance**: `walkM = round(straightLine x 1.3)`; zones with `walkM > radiusM` are dropped.
4. **Factor scores (each 0..1)**
   - distance = `clamp(1 - walkM/800)`
   - availability = `clamp(freeEst / max(5, 0.2*capacity))`, where `baseFree = round(capacity x (1 - occupancyProfile[hour]))` and `freeEst = max(0, baseFree - pendingClaims)`. Unknown capacity/profile -> 0.3.
   - suitability = lot/multi-storey 1.0, designated on-street 0.85, side lane 0.7 (unknown 0.5)
   - reliability = `min(trust(occupancy source), trust(capacity source)) x exp(-ageDays/90)`; trust: reported .8, curated .7, osm .6, simulated .5, unknown .2
5. **Weights**: distance .35, availability .30, suitability .15, reliability .20 (assumptions, not tuned). `score = sum(weight x factor)`.
6. **Rank**: sort by score desc, tie-break by zone id (deterministic); take `limit`.
7. **Explain**: each result lists walk distance, estimated free (labelled simulated), type, reliability, and pending claims if any.

Assumptions/limits: weights, 800 m radius, 1.3 detour, 90-day decay, suitability values and occupancy profiles are starting guesses. No congestion factor. Occupancy is simulated. Because there's no rotation yet, a zone that stays best after claims is still recommended.

## Ledger (soft claims)
`createClaim` -> status `pending` (TTL 10 min). One active claim per `clientId`: same zone again = returns existing (`duplicate:true`); another zone = old claim `cancelled` ("superseded"). `markArrived` / `cancelClaim` end a claim; a second transition returns 409. `expireStale` runs before each read/write. `pendingCounts()` feeds the recommender. Claims are labelled `simulated_soft_claim`, `isReservation:false`.

## OSM ingestion (offline pipeline, separate from runtime)
`scripts/osmIngest.js` -> (live Overpass call OR `--input` file) -> `osmTransform.transformOverpass` -> `src/data/osm/osm-parking.json`. Keeps OSM type/id, original tags, attribution, retrieval time; legality always `unverified`, occupancy `unknown`. Not loaded by the API.

## Frontend data flow
`App.jsx` owns state (zones, destination, vehicle, hour, radius, result, selection, claim). `useEffect([dest, vehicle, hour, radius])` -> `fetchRecommendations` -> `result` -> props to `MapView`, `Recommendations`, `ZoneDetails`. A sequence counter discards stale responses. Claim actions call the API then re-run the search.

## Extending later
Live reports: add a reports service beside the ledger and blend into `occupancy` in `scoreZone`. Real zones: replace `zones.json` (keep the schema in FILE_GUIDE). Near-tie rotation / congestion: add inside `recommendationService` (engine stays the baseline).

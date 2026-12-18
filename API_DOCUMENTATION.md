# API Documentation
Base URL (backend): `http://localhost:5000`. Through the frontend proxy: `http://localhost:5173`. All bodies are JSON. Errors: `{"error": "message"}` with 400/404/409/500.

## GET /api/health
`{"status":"ok","service":"parkflow-api"}`

## GET /api/parking
All zones. Response: `{ meta, count, zones[] }`.
`meta`: `datasetId`, `status` (`DEMO_SEED`), `description`, `pilotCenter{lat,lng}`, `lastUpdated`.
Zone fields: `id, name, location{lat,lng}, type, capacity{value|null,source}, occupancyProfile, legality{status,evidence}, vehicleTypes[], provenance{geometry,capacity,occupancy,legality}, dataSource, lastUpdated`.
`legality.status`: `verified_allowed | unverified | verified_prohibited`. `type`: `off_street_lot | multi_storey | designated_on_street | side_lane`.

## GET /api/parking/nearby?lat=&lng=&radius=
Zones within `radius` metres (default 800, max 5000), nearest first, each with `distanceM`. **Not legality-filtered** (the map shows everything). 400 if lat/lng missing or radius invalid.
```
curl "http://localhost:5000/api/parking/nearby?lat=21.1458&lng=79.0882&radius=500"
```

## POST /api/parking/recommend
Body: `lat`, `lng` (required numbers); `vehicleType` (`car` default | `two_wheeler`); `arrivalHour` (0-23, default = server's current hour); `radiusM` (1-5000, default 800); `limit` (default 3).
```
curl -X POST http://localhost:5000/api/parking/recommend -H "Content-Type: application/json" -d "{\"lat\":21.1458,\"lng\":79.0882,\"vehicleType\":\"car\",\"arrivalHour\":18}"
```
Windows cmd quoting shown; in PowerShell use `curl.exe` and the same escaped JSON.
Response: `{ meta, query, weights, recommendations[], excluded[], notice }`.
Each recommendation: `rank, zone{...}, walkM, score, factors{distance,availability,suitability,reliability}, estimatedFree (number|null), pendingClaims, explanation[], labels{legality, occupancy, isLive:false}`.
Each excluded: `id, name, reason, legalityStatus`.
Example from the demo data (car, 18:00, no claims): ranks z-02 (277 m, score 0.73, ~5 free), z-04 (436 m, 0.71, ~6 free), z-03 (363 m, 0.64, ~4 free); excluded z-06 (prohibited), z-07 (not suitable for car), z-05 (legality not verified). Free counts are simulated.

## Claims (simulated soft claims; NOT reservations)
### GET /api/claims
`{ note, pendingByZone{zoneId:n}, claims[] }`
### POST /api/claims
Body: `zoneId`, `clientId` (string, <=64) required; `vehicleType` (default car); `ttlSeconds` (10-3600, default 600).
201 new claim, 200 duplicate (same client+zone), 404 unknown zone, 409 zone not claimable (prohibited/unverified/wrong vehicle), 400 bad input.
Response: `{ note, claim{id,kind:"simulated_soft_claim",isReservation:false,zoneId,status,reason,createdAt,expiresAt}, duplicate, superseded }`.
### POST /api/claims/:id/arrive  and  POST /api/claims/:id/cancel
Status becomes `arrived` / `cancelled`. 404 unknown id, 409 if already ended or expired.
Statuses: `pending | arrived | cancelled | expired`.

## Request-response flow: a driver searches
1. Browser: user clicks map -> `POST /api/parking/recommend {lat,lng,vehicleType,arrivalHour,radiusM,limit:3}` (to `/api`, Vite proxies to 5000).
2. Route validates -> `recommend()` reads pending counts from the ledger, filters, scores, ranks.
3. JSON returns -> React renders cards, markers and the notice.
4. "I'm heading here" -> `POST /api/claims` -> ledger +1 -> frontend repeats step 1; the zone's `estimatedFree` is now lower.

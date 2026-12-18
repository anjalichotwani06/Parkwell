# Troubleshooting

## Where is the problem?
| Symptom | Check |
|---|---|
| Red banner "Cannot reach the ParkFlow server" | Backend not running. Start `server` (`npm run dev`); open http://localhost:5000/api/health |
| http://localhost:5000/api/health works but http://localhost:5173/api/health doesn't | Frontend dev server not running or proxy config (`client/vite.config.js`) changed. Restart `npm run dev` in `client` |
| Page loads, no map tiles (grey) | Internet/tile server blocked; check browser DevTools > Network for tile.openstreetmap.org errors |
| Map is blank / tiny | Leaflet CSS missing (imported in `src/main.jsx`) or the map container has no height (`.map {height:100%}` in styles.css) |
| Markers appear but no suggestions | Click the map or "Use pilot-area centre" first; check DevTools > Network for the `recommend` request and its response |
| "No verified legal zones found" | Radius too small, destination far from the demo zones (they're around 21.1458, 79.0882), or vehicle type has no allowed zones |
| Suggestions don't change after a claim | Request failed (look for the red banner) or the claim was for a different zone |

## Common errors
- **`EADDRINUSE: port 5000`** - another process uses it. Close the old terminal, or run `set PORT=5001` (cmd) / `$env:PORT=5001` (PowerShell) and change the proxy target in `client/vite.config.js` to match.
- **`'node' is not recognized`** - install Node.js LTS, then open a NEW terminal.
- **PowerShell: "running scripts is disabled"** (npm.ps1) - use Command Prompt in VS Code, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **`Cannot find module` / missing packages** - run `npm install` inside BOTH `server` and `client`.
- **`npm test` fails with strange errors on old Node** - check `node -v`; use Node 20+.
- **CORS error in browser console** - you called port 5000 directly from the page. Use relative `/api/...` URLs (as `src/api.js` does).
- **Port 5173 busy** - Vite picks the next port and prints it; open that URL.
- **OSM ingest: `Overpass error 429/504`** - public server is busy; wait and retry (don't loop). **`fetch failed`** - no internet access.
- **Claims vanished** - the backend restarted (ledger is in memory) or 10 minutes passed.
- **curl in PowerShell behaves oddly** - use `curl.exe` (PowerShell aliases `curl` to Invoke-WebRequest), or Postman.

## Debug tips
- Backend: the terminal running `npm run dev` prints errors; add `console.log` in routes/services (`--watch` reloads automatically).
- API: test with the curl examples in API_DOCUMENTATION.md before blaming the UI.
- Frontend: F12 > Console (JS errors) and Network (request status/body).

## Verification checklist
- [ ] `node -v` shows 20+
- [ ] `cd server; npm test` exits 0 (19 passing)
- [ ] http://localhost:5000/api/health -> ok
- [ ] http://localhost:5173 shows map, yellow demo-data banner
- [ ] http://localhost:5173/api/health -> ok (proxy works)
- [ ] Clicking the map shows ranked suggestions and a blue radius circle
- [ ] Green numbered markers match the list; grey "?" and red "x" markers exist
- [ ] Details panel shows legality badge, "Simulated" labels, last-updated time
- [ ] Prohibited/unverified zones appear under "not recommended", never in the ranked list
- [ ] Switching to Two-wheeler changes results (z-07 appears)
- [ ] "I'm heading here" increments "en route" and lowers estimated free
- [ ] Cancel/"I've parked" ends the claim
- [ ] Stopping the backend shows the red error banner

import { useEffect, useState, useCallback, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import MapView from '../components/MapView.jsx';
import Controls from '../components/Controls.jsx';
import Recommendations from '../components/Recommendations.jsx';
import ZoneDetails from '../components/ZoneDetails.jsx';
import { fetchZones, fetchRecommendations, createClaim, arriveClaim, cancelClaim } from '../api.js';

// Anonymous per-tab id so the ledger can stop one browser claiming twice. Not an account.
const CLIENT_ID = 'web-' + Math.random().toString(36).slice(2, 10);

export default function DriverPage() {
  const [meta, setMeta] = useState(null);
  const [zones, setZones] = useState([]);
  const [dest, setDest] = useState(null);
  const [vehicle, setVehicle] = useState('car');
  const [hour, setHour] = useState(new Date().getHours());
  const [radius, setRadius] = useState(800);
  const [result, setResult] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const seq = useRef(0); // ignore out-of-order responses

  useEffect(() => { fetchZones().then((d) => { setMeta(d.meta); setZones(d.zones); }).catch((e) => setError(e.message)); }, []);

  const search = useCallback(async () => {
    if (!dest) return;
    const id = ++seq.current;
    setLoading(true); setError(null);
    try {
      const r = await fetchRecommendations({ lat: dest.lat, lng: dest.lng, vehicleType: vehicle, arrivalHour: hour, radiusM: radius, limit: 3 });
      if (id === seq.current) setResult(r);
    } catch (e) { if (id === seq.current) setError(e.message); }
    finally { if (id === seq.current) setLoading(false); }
  }, [dest, vehicle, hour, radius]);

  useEffect(() => { search(); }, [search]); // re-run whenever destination or options change

  const guard = async (fn) => { setBusy(true); setError(null); try { await fn(); await search(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const onClaim = (zoneId) => guard(async () => { const d = await createClaim({ zoneId, clientId: CLIENT_ID, vehicleType: vehicle }); setClaim(d.claim); });
  const onArrive = () => guard(async () => { const d = await arriveClaim(claim.id); setClaim(d.claim); });
  const onCancel = () => guard(async () => { const d = await cancelClaim(claim.id); setClaim(d.claim); });

  const zone = zones.find((z) => z.id === selectedId) || null;
  const rec = result?.recommendations.find((r) => r.zone.id === selectedId) || null;
  const excl = result?.excluded.find((e) => e.id === selectedId) || null;
  const center = meta?.pilotCenter ?? { lat: 21.1458, lng: 79.0882 };

  return (
    <div className="driver-page">
      <header>
        <h1>ParkFlow</h1><span className="tag">Don't just find parking. Distribute it.</span>
      </header>
      {meta?.status === 'DEMO_SEED' && (
        <div className="banner"><AlertTriangle size={16} /> <strong>Demo data.</strong> Zones, legality, capacity and availability are illustrative placeholders — not surveyed and not live. Do not use to decide where to park.</div>
      )}
      {error && <div className="banner err">{error}</div>}
      <main>
        <aside>
          <Controls vehicle={vehicle} setVehicle={setVehicle} hour={hour} setHour={setHour} radius={radius} setRadius={setRadius}
            onCenter={() => setDest(center)} hasDest={!!dest} />
          <Recommendations result={result} loading={loading} selectedId={selectedId} onSelect={setSelectedId} />
          <ZoneDetails zone={zone} rec={rec} excludedReason={excl?.reason} claim={claim} onClaim={onClaim} onArrive={onArrive} onCancel={onCancel} busy={busy} />
          {meta && <p className="foot">Dataset: {meta.datasetId} · updated {new Date(meta.lastUpdated).toLocaleDateString()}</p>}
        </aside>
        <MapView center={center} zones={zones} dest={dest} radius={radius} result={result} selectedId={selectedId}
          onSelect={setSelectedId} onPick={(lat, lng) => setDest({ lat, lng })} />
      </main>
    </div>
  );
}

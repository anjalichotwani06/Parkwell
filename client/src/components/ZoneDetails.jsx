import { Navigation, Clock, ShieldAlert } from 'lucide-react';
import { LEGALITY, PROVENANCE, typeLabel, fmtTime, navUrl } from '../labels.js';

export default function ZoneDetails({ zone, rec, excludedReason, claim, onClaim, onArrive, onCancel, busy }) {
  if (!zone) return <section className="card"><h2>3. Zone details</h2><p className="hint">Select a marker or a suggestion.</p></section>;
  const leg = LEGALITY[zone.legality.status];
  const myClaimHere = claim && claim.zoneId === zone.id && claim.status === 'pending';
  return (
    <section className="card">
      <h2>3. Zone details</h2>
      <h3>{zone.name}</h3>
      <span className={`badge ${leg.cls}`}>{leg.text}</span>
      <p className="muted">Evidence: {zone.legality.evidence}</p>
      {excludedReason && <p className="warnbox"><ShieldAlert size={14} /> Not recommended: {excludedReason}</p>}
      <table className="kv"><tbody>
        <tr><td>Type</td><td>{typeLabel(zone.type)}</td></tr>
        <tr><td>Vehicles</td><td>{zone.vehicleTypes.join(', ').replace(/_/g, ' ')}</td></tr>
        <tr><td>Capacity</td><td>{zone.capacity.value ?? 'Unknown'} <em>({PROVENANCE[zone.provenance.capacity]})</em></td></tr>
        <tr><td>Availability</td><td>{rec && rec.estimatedFree !== null ? `~${rec.estimatedFree} free` : 'Not available'} <em>({PROVENANCE[zone.provenance.occupancy]} — not live)</em></td></tr>
        <tr><td>Data source</td><td>{zone.dataSource}</td></tr>
        <tr><td><Clock size={13} /> Last updated</td><td>{fmtTime(zone.lastUpdated)}</td></tr>
      </tbody></table>
      {rec && <><h4>Why this rank</h4><ul>{rec.explanation.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
      {rec && (
        <div className="actions">
          <a className="btn" href={navUrl(zone)} target="_blank" rel="noreferrer"><Navigation size={16} /> Navigate</a>
          {!myClaimHere && <button className="btn primary" disabled={busy} onClick={() => onClaim(zone.id)}>I'm heading here</button>}
          {myClaimHere && <><button className="btn" disabled={busy} onClick={onArrive}>I've parked</button><button className="btn" disabled={busy} onClick={onCancel}>Cancel</button></>}
        </div>
      )}
      {myClaimHere && <p className="hint">Soft claim only — nothing is reserved. Expires {fmtTime(claim.expiresAt)}.</p>}
    </section>
  );
}

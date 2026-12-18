import { Crosshair, Car, Bike } from 'lucide-react';

export default function Controls({ vehicle, setVehicle, hour, setHour, radius, setRadius, onCenter, hasDest }) {
  return (
    <section className="card">
      <h2>1. Where are you going?</h2>
      <p className="hint">Click the map to drop a destination pin, or:</p>
      <button className="btn" onClick={onCenter}><Crosshair size={16} /> Use pilot-area centre</button>
      <div className="row">
        <label>Vehicle</label>
        <div className="seg">
          <button className={vehicle === 'car' ? 'on' : ''} onClick={() => setVehicle('car')}><Car size={15} /> Car</button>
          <button className={vehicle === 'two_wheeler' ? 'on' : ''} onClick={() => setVehicle('two_wheeler')}><Bike size={15} /> Two-wheeler</button>
        </div>
      </div>
      <div className="row">
        <label htmlFor="hour">Arrival time</label>
        <select id="hour" value={hour} onChange={(e) => setHour(Number(e.target.value))}>
          {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
        </select>
      </div>
      <div className="row">
        <label htmlFor="radius">Max walk radius: {radius} m</label>
        <input id="radius" type="range" min="200" max="1500" step="100" value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
      </div>
      {!hasDest && <p className="hint">No destination yet.</p>}
    </section>
  );
}

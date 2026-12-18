import { useEffect, useState } from 'react';
import { getSummary } from '../api';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () =>
      getSummary().then(setData).catch((e) => setError(e.message));
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  if (error) return <p style={{ padding: 16 }}>{error}</p>;
  if (!data) return <p style={{ padding: 16 }}>Loading...</p>;

  return (
    <div style={{ padding: 16 }}>
      <h2>Dashboard</h2>
      <p>Updated {new Date(data.generatedAt).toLocaleTimeString()}</p>
      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Zone</th><th>Capacity</th><th>Active claims</th><th>Data source</th>
            </tr>
          </thead>
          <tbody>
            {data.zones.map((z) => (
              <tr key={z.id}>
                <td>{z.name}</td>
                <td>{z.capacity}</td>
                <td>{z.activeClaims}</td>
                <td>{z.dataSource}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
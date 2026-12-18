// The only file that talks to the backend. Components call these functions, never fetch() directly.
// URLs are relative (/api/...) - in dev, Vite's proxy forwards them to http://localhost:5000.
async function request(path, options) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error('Cannot reach the ParkFlow server. Is the backend running on port 5000?');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Server error (${res.status})`);
  return body;
}
const post = (path, data) => request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

export const fetchZones = () => request('/api/parking');
export const fetchRecommendations = (q) => post('/api/parking/recommend', q);
export const createClaim = (data) => post('/api/claims', data);
export const arriveClaim = (id) => post(`/api/claims/${id}/arrive`, {});
export const cancelClaim = (id) => post(`/api/claims/${id}/cancel`, {});
export async function getSummary() {
  const res = await fetch('/api/analytics/summary');
  if (!res.ok) throw new Error('Failed to load summary');
  return res.json();
}
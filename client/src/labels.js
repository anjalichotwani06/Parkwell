// Human-readable labels for the data-status values the backend sends.
export const LEGALITY = {
  verified_allowed: { text: 'Legal status: marked allowed', cls: 'ok' },
  unverified: { text: 'Legality NOT verified', cls: 'warn' },
  verified_prohibited: { text: 'Parking prohibited', cls: 'bad' }
};
export const PROVENANCE = { simulated: 'Simulated', mapped: 'Mapped (OSM)', curated: 'Curated', reported: 'User-reported', unknown: 'Unknown' };
export const typeLabel = (t) => t.replace(/_/g, ' ');
export const fmtTime = (iso) => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
export const navUrl = (z) => `https://www.google.com/maps/dir/?api=1&destination=${z.location.lat},${z.location.lng}`;

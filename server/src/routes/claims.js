import { Router } from 'express';
import { getZoneById } from '../services/parkingService.js';
import { hardFilterReason } from '../services/recommendationService.js';
import { createClaim, markArrived, cancelClaim, listClaims, pendingCounts, DEFAULT_TTL_MS } from '../services/ledgerService.js';

const router = Router();
const NOTE = 'Simulated soft claim: nothing is reserved or held for the driver.';

router.get('/', (_req, res) => res.json({ note: NOTE, pendingByZone: pendingCounts(), claims: listClaims() }));

router.post('/', (req, res) => {
  const { zoneId, clientId, vehicleType = 'car', ttlSeconds } = req.body ?? {};
  if (typeof clientId !== 'string' || !clientId.trim() || clientId.length > 64) return res.status(400).json({ error: 'clientId must be a non-empty string (max 64 chars)' });
  const zone = typeof zoneId === 'string' ? getZoneById(zoneId) : null;
  if (!zone) return res.status(404).json({ error: 'Unknown zoneId' });
  const why = hardFilterReason(zone, vehicleType);       // same safety rules as recommendations
  if (why) return res.status(409).json({ error: `Zone cannot be claimed: ${why}` });
  if (ttlSeconds !== undefined && !(ttlSeconds >= 10 && ttlSeconds <= 3600)) return res.status(400).json({ error: 'ttlSeconds must be 10-3600' });
  const out = createClaim({ zoneId, clientId: clientId.trim(), ttlMs: ttlSeconds ? ttlSeconds * 1000 : DEFAULT_TTL_MS });
  res.status(out.duplicate ? 200 : 201).json({ note: NOTE, ...out });
});

const act = (fn) => (req, res) => {
  const out = fn(req.params.id);
  out.error ? res.status(out.code).json({ error: out.error }) : res.json({ note: NOTE, ...out });
};
router.post('/:id/arrive', act(markArrived));
router.post('/:id/cancel', act(cancelClaim));
export default router;

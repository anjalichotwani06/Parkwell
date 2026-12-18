import { Router } from 'express';
import { getAllZones } from '../services/parkingService.js';
import { pendingCounts } from '../services/ledgerService.js';

const router = Router();

router.get('/summary', (_req, res) => {
  const pending = pendingCounts();
  const zones = getAllZones().map((z) => ({
    id: z.id,
    name: z.name,
    capacity: z.capacity?.value ?? z.capacity,
    activeClaims: pending[z.id] ?? 0,
    dataSource: z.dataSource ?? 'demo',
  }));
  res.json({ generatedAt: new Date().toISOString(), zones });
});

export default router;
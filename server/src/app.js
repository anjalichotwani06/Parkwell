import express from 'express';
import cors from 'cors';
import parkingRoutes from './routes/parking.js';
import claimRoutes from './routes/claims.js';

export const app = express();
app.use(cors());           // lets the Vite dev server (another port) call this API
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'parkflow-api' }));
app.use('/api/parking', parkingRoutes);
app.use('/api/claims', claimRoutes);
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Internal server error' }); });

import express from 'express';
import cors from 'cors';
import parkingRoutes from './routes/parking.js';
import claimRoutes from './routes/claims.js';
import analyticsRouter from './routes/analytics.js';   // 1. import at the top

export const app = express();
app.use(cors());
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'parkflow-api' }));
app.use('/api/parking', parkingRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/analytics', analyticsRouter);             // 2. above the 404

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));   // 404 stays after all routes
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Internal server error' }); });
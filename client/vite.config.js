import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy forwards any request starting with /api to the Express server,
// so the browser only talks to one origin (localhost:5173) and CORS is never an issue in dev.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } }
});

import express from 'express';
import cors from 'cors';
import path from 'path';
import { initDatabase } from './services/database';
import devicesRouter from './routes/devices';
import deployRouter from './routes/deploy';

const PORT = parseInt(process.env.PORT || '3000', 10);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/devices', devicesRouter);
app.use('/api/deploy', deployRouter);

// Serve static files from frontend build (production)
const frontendPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendPath));

// Catch-all route for SPA
app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Initialize database and start server
initDatabase();

app.listen(PORT, () => {
  console.log(`
  ⛩️  Uzume - Wake-on-LAN Web Application
  ========================================
  Server running on http://localhost:${PORT}

  API Endpoints:
  - GET    /api/devices          - List all devices
  - GET    /api/devices/:id      - Get device details
  - POST   /api/devices          - Create new device
  - PUT    /api/devices/:id      - Update device
  - DELETE /api/devices/:id      - Delete device
  - POST   /api/devices/:id/wake - Send WOL packet
  - GET    /api/deploy/status    - Get git status
  - POST   /api/deploy/update    - Trigger deploy
  `);
});

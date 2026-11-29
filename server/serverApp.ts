import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db } from './db/store';

// Routes
import authRoutes from './routes/authRoutes';
import profileRoutes from './routes/profileRoutes';
import careerRoutes from './routes/careerRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import resourceRoutes from './routes/resourceRoutes';
import assessmentRoutes from './routes/assessmentRoutes';
import roadmapRoutes from './routes/roadmapRoutes';
import progressRoutes from './routes/progressRoutes';
import savedRoutes from './routes/savedRoutes';
import notificationRoutes from './routes/notificationRoutes';
import searchRoutes from './routes/searchRoutes';
import adminRoutes from './routes/adminRoutes';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

export async function startServer() {
  const app = express();

  // Basic security & parsing middlewares
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Initialize persistent store
  await db.init();

  // API Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'PathPilot API',
      database: db.getDatabaseInfo(),
      timestamp: new Date().toISOString()
    });
  });

  // Mount API Endpoints FIRST
  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/careers', careerRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/resources', resourceRoutes);
  app.use('/api/assessment', assessmentRoutes);
  app.use('/api/roadmap', roadmapRoutes);
  app.use('/api/progress', progressRoutes);
  app.use('/api/saved', savedRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/search', searchRoutes);
  app.use('/api/admin', adminRoutes);

  // Global Error Handler for API routes
  app.use('/api/*', (err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[API Error]', err);
    res.status(err.status || 500).json({
      error: err.message || 'An unexpected server error occurred. Please try again.'
    });
  });

  // Vite middleware in development vs static serving in production
  const distPath = path.join(process.cwd(), 'dist');
  const isDev = process.env.NODE_ENV === 'development' || (!process.env.NODE_ENV && process.execArgv.some(a => a.includes('tsx')));

  if (isDev) {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa'
      });
      app.use(vite.middlewares);
      console.log('[PathPilot] Vite middleware mounted for development.');
    } catch (viteErr) {
      console.warn('[PathPilot] Vite dev middleware failed, serving dist instead:', viteErr);
      if (fs.existsSync(distPath)) {
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });
      }
    }
  } else {
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
      console.log('[PathPilot] Serving production build from /dist.');
    } else {
      console.warn('[PathPilot] /dist directory not found in production mode!');
    }
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`🚀 PathPilot Server running at http://${HOST}:${PORT}`);
  });

  return server;
}

if (process.env.RUN_DIRECT === 'true') {
  startServer().catch(err => {
    console.error('Failed to launch server:', err);
    process.exit(1);
  });
}

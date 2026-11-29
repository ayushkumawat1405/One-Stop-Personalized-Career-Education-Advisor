import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/saved
router.get('/', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.json({
        savedCareers: [],
        savedResources: []
      });
      return;
    }

    const saved = await db.getSavedItems(req.user.id);
    const careers = await db.getCareers();
    const resources = await db.getResources();

    const savedCareers = saved
      .filter(s => s.type === 'career')
      .map(s => {
        const career = careers.find(c => c.id === s.targetId);
        return career ? { ...career, savedAt: s.savedAt } : null;
      })
      .filter(Boolean);

    const savedResources = saved
      .filter(s => s.type === 'resource')
      .map(s => {
        const resource = resources.find(r => r.id === s.targetId);
        return resource ? { ...resource, savedAt: s.savedAt } : null;
      })
      .filter(Boolean);

    res.json({
      savedCareers,
      savedResources
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve saved items.' });
  }
});

// Handler for saving/toggling items
const handleToggleSave = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const type = req.body.type || req.body.itemType;
    const targetId = req.body.targetId || req.body.itemId;
    if (!type || !targetId || !['career', 'resource'].includes(type)) {
      res.status(400).json({ error: 'Invalid save payload. Expected type ("career" | "resource") and targetId.' });
      return;
    }

    const result = await db.toggleSavedItem(req.user!.id, type, targetId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to toggle bookmark.' });
  }
};

// POST /api/saved & POST /api/saved/toggle
router.post('/toggle', requireAuth, handleToggleSave);
router.post('/', requireAuth, handleToggleSave);

export default router;

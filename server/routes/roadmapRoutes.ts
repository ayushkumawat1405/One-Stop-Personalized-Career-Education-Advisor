import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';
import { RecommendationService } from '../services/recommendationService';

const router = Router();

// GET /api/roadmap
router.get('/', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      // Return a sample roadmap for software-engineer
      const sampleRoadmap = await RecommendationService.generateRoadmapForCareer('sample-guest', 'software-engineer');
      res.json(sampleRoadmap);
      return;
    }

    let roadmap = await db.getRoadmap(req.user.id);
    
    // If user has no roadmap yet but has a targetCareerId in profile, auto-generate it!
    if (!roadmap) {
      const profile = await db.getProfile(req.user.id);
      if (profile?.targetCareerId) {
        roadmap = await RecommendationService.generateRoadmapForCareer(req.user.id, profile.targetCareerId);
      }
    }

    res.json(roadmap || null);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve roadmap.' });
  }
});

// POST /api/roadmap/generate
router.post('/generate', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const careerId = req.body.careerId || req.body.targetCareerId;
    if (!careerId) {
      res.status(400).json({ error: 'Career ID is required to generate a roadmap.' });
      return;
    }

    const roadmap = await RecommendationService.generateRoadmapForCareer(req.user!.id, careerId);
    res.json({
      message: `Roadmap generated for ${roadmap.careerTitle}!`,
      roadmap
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate roadmap.' });
  }
});

// POST /api/roadmap/items/:id/status
router.post('/items/:id/status', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body; // 'pending' | 'in-progress' | 'completed'
    if (!['pending', 'in-progress', 'completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }

    const roadmap = await db.getRoadmap(req.user!.id);
    if (!roadmap) {
      res.status(404).json({ error: 'No active roadmap found.' });
      return;
    }

    const item = roadmap.items.find(i => i.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Roadmap item not found.' });
      return;
    }

    item.status = status;
    if (status === 'completed') {
      item.completedAt = new Date().toISOString();
      await db.logActivity(req.user!.id, 'Completed Task', `Finished: ${item.title}`);

      // Also add skill to user's profile if not present
      const profile = await db.getProfile(req.user!.id);
      if (profile && !profile.skills.some(s => s.name.toLowerCase() === item.skill.toLowerCase())) {
        profile.skills.push({ name: item.skill, level: item.difficulty === 'Advanced' ? 'Intermediate' : 'Beginner' });
        await db.updateProfile(req.user!.id, { skills: profile.skills });
      }
    } else {
      item.completedAt = undefined;
    }

    // Recalculate progress percent
    const completedCount = roadmap.items.filter(i => i.status === 'completed').length;
    roadmap.progressPercent = Math.round((completedCount / roadmap.items.length) * 100);
    roadmap.updatedAt = new Date().toISOString();

    await db.saveRoadmap(roadmap);

    res.json({
      message: 'Task updated.',
      roadmap
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update roadmap item.' });
  }
});

// POST /api/roadmap/items/:id/note
router.post('/items/:id/note', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { notes } = req.body;
    const roadmap = await db.getRoadmap(req.user!.id);
    if (!roadmap) {
      res.status(404).json({ error: 'Roadmap not found.' });
      return;
    }

    const item = roadmap.items.find(i => i.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Roadmap item not found.' });
      return;
    }

    item.notes = notes;
    roadmap.updatedAt = new Date().toISOString();
    await db.saveRoadmap(roadmap);

    res.json({ message: 'Note saved.', item });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to save note.' });
  }
});

export default router;

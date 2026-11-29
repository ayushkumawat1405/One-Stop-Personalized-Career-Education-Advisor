import { Router, Response } from 'express';
import { RecommendationService } from '../services/recommendationService';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/recommendations
router.get('/', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id || 'guest-session';
    const recommendations = await RecommendationService.computeRecommendations(userId);
    res.json(recommendations);
  } catch (err: any) {
    console.error('Error generating recommendations:', err);
    res.status(500).json({ error: 'Failed to compute career recommendations.' });
  }
});

export default router;

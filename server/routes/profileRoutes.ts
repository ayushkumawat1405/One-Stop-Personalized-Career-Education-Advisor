import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/profile
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const profile = await db.getProfile(req.user!.id);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    res.json(profile);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve profile.' });
  }
});

// PUT /api/profile
router.put('/', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const updated = await db.updateProfile(req.user!.id, req.body);
    await db.logActivity(req.user!.id, 'Updated Profile', 'Saved changes to career and education profile');
    res.json({ message: 'Profile updated successfully.', profile: updated });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to save profile changes.' });
  }
});

// GET /api/profile/completeness
router.get('/completeness', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.json({ profileStrength: 25, missingItems: ['Sign in or complete profile to unlock tailored recommendations'] });
      return;
    }

    const profile = await db.getProfile(req.user.id);
    if (!profile) {
      res.json({ profileStrength: 0, missingItems: ['Complete initial onboarding'] });
      return;
    }

    const missingItems: string[] = [];
    if (!profile.education?.degree || !profile.education?.college) {
      missingItems.push('Add your college and degree details');
    }
    if (!profile.skills || profile.skills.length < 3) {
      const needed = 3 - (profile.skills?.length || 0);
      missingItems.push(`Add ${needed} more skill${needed > 1 ? 's' : ''}`);
    }
    if (!profile.interests || profile.interests.length < 2) {
      missingItems.push('Select at least 2 career interest areas');
    }
    if (!profile.careerPreferences?.preferredDomains?.length) {
      missingItems.push('Select your preferred work domain');
    }
    if (!profile.bio) {
      missingItems.push('Write a short bio describing your goals');
    }

    res.json({
      profileStrength: profile.profileStrength,
      missingItems
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to calculate profile completeness.' });
  }
});

export default router;

import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/progress
router.get('/', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.json({
        targetCareerTitle: 'Software Engineer',
        roadmapProgress: 0,
        completedTasksCount: 0,
        totalTasksCount: 15,
        skillsCount: 0,
        hasCompletedAssessment: false,
        savedCount: 0,
        profileStrength: 25,
        recentActivity: [],
        skills: []
      });
      return;
    }

    const userId = req.user.id;
    const profile = await db.getProfile(userId);
    const roadmap = await db.getRoadmap(userId);
    const assessment = await db.getAssessmentSubmission(userId);
    const saved = await db.getSavedItems(userId);
    const recentActivity = await db.getActivityLogs(userId);

    const completedRoadmapTasks = roadmap?.items.filter(i => i.status === 'completed') || [];
    const totalRoadmapTasks = roadmap?.items.length || 0;
    const totalSkills = profile?.skills.length || 0;

    res.json({
      targetCareerTitle: roadmap?.careerTitle || profile?.targetCareerId || 'Not Selected',
      roadmapProgress: roadmap?.progressPercent || 0,
      completedTasksCount: completedRoadmapTasks.length,
      totalTasksCount: totalRoadmapTasks,
      skillsCount: totalSkills,
      hasCompletedAssessment: !!assessment,
      savedCount: saved.length,
      profileStrength: profile?.profileStrength || 0,
      recentActivity,
      skills: profile?.skills || []
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch progress metrics.' });
  }
});

export default router;

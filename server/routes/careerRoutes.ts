import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/careers (with category, search, difficulty filters)
router.get('/', async (req, res): Promise<void> => {
  try {
    const { category, search, difficulty } = req.query;
    let careers = await db.getCareers();

    if (category && category !== 'All') {
      careers = careers.filter(c => c.category.toLowerCase() === (category as string).toLowerCase());
    }

    if (difficulty && difficulty !== 'All') {
      careers = careers.filter(c => c.difficulty.toLowerCase() === (difficulty as string).toLowerCase());
    }

    if (search) {
      const q = (search as string).toLowerCase();
      careers = careers.filter(
        c =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.requiredSkills.some(s => s.name.toLowerCase().includes(q))
      );
    }

    res.json(careers);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch careers.' });
  }
});

// GET /api/careers/:id
router.get('/:id', async (req, res): Promise<void> => {
  try {
    const career = await db.getCareerById(req.params.id);
    if (!career) {
      res.status(404).json({ error: 'Career not found.' });
      return;
    }

    // Related careers
    const allCareers = await db.getCareers();
    const relatedCareers = allCareers
      .filter(c => career.relatedCareerIds.includes(c.id) || (c.category === career.category && c.id !== career.id))
      .slice(0, 3);

    // Recommended resources
    const allResources = await db.getResources();
    const recommendedResources = allResources.filter(r =>
      career.recommendedResourceIds.includes(r.id) ||
      career.requiredSkills.some(rs => rs.name.toLowerCase() === r.skill.toLowerCase())
    ).slice(0, 5);

    res.json({
      career,
      relatedCareers,
      recommendedResources
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch career details.' });
  }
});

// GET /api/careers/:id/skill-gap (optional auth to compare against student profile or default baseline)
router.get('/:id/skill-gap', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const career = await db.getCareerById(req.params.id);
    if (!career) {
      res.status(404).json({ error: 'Career not found.' });
      return;
    }

    const profile = req.user ? await db.getProfile(req.user.id) : null;
    const userSkillsMap = new Map<string, 'Beginner' | 'Intermediate' | 'Advanced'>();
    (profile?.skills || []).forEach(s => {
      userSkillsMap.set(s.name.toLowerCase().trim(), s.level);
    });

    const strongSkills: { name: string; studentLevel: string; requiredLevel: string }[] = [];
    const developingSkills: { name: string; studentLevel: string; requiredLevel: string }[] = [];
    const toLearnSkills: { name: string; importance: string; requiredLevel: string }[] = [];

    career.requiredSkills.forEach(reqSkill => {
      const userLevel = userSkillsMap.get(reqSkill.name.toLowerCase().trim());
      if (userLevel === 'Advanced') {
        strongSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
      } else if (userLevel === 'Intermediate') {
        if (reqSkill.minimumLevel === 'Advanced') {
          developingSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        } else {
          strongSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        }
      } else if (userLevel === 'Beginner') {
        if (reqSkill.minimumLevel === 'Beginner') {
          strongSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        } else {
          developingSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        }
      } else {
        toLearnSkills.push({
          name: reqSkill.name,
          importance: reqSkill.importance,
          requiredLevel: reqSkill.minimumLevel
        });
      }
    });

    // Curated resources for skills needing development
    const allResources = await db.getResources();
    const skillsToLearnNames = [...developingSkills.map(s => s.name.toLowerCase()), ...toLearnSkills.map(s => s.name.toLowerCase())];
    const targetedResources = allResources.filter(r =>
      skillsToLearnNames.includes(r.skill.toLowerCase())
    );

    const totalRequired = career.requiredSkills.length;
    const readinessPercent = totalRequired > 0 ? Math.round((strongSkills.length / totalRequired) * 100) : 0;

    res.json({
      careerTitle: career.title,
      careerId: career.id,
      readinessPercent,
      strongSkills,
      developingSkills,
      toLearnSkills,
      targetedResources
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to compute skill gap.' });
  }
});

export default router;

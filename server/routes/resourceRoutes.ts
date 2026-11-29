import { Router } from 'express';
import { db } from '../db/store';

const router = Router();

// GET /api/resources
router.get('/', async (req, res): Promise<void> => {
  try {
    const { skill, level, type, freeOnly, search } = req.query;
    let resources = await db.getResources();

    if (skill && skill !== 'All') {
      resources = resources.filter(r => r.skill.toLowerCase() === (skill as string).toLowerCase());
    }

    if (level && level !== 'All') {
      resources = resources.filter(r => r.level.toLowerCase() === (level as string).toLowerCase());
    }

    if (type && type !== 'All') {
      resources = resources.filter(r => r.type.toLowerCase() === (type as string).toLowerCase());
    }

    if (freeOnly === 'true') {
      resources = resources.filter(r => r.isFree);
    }

    if (search) {
      const q = (search as string).toLowerCase();
      resources = resources.filter(
        r =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.skill.toLowerCase().includes(q) ||
          r.provider.toLowerCase().includes(q)
      );
    }

    res.json(resources);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch learning resources.' });
  }
});

// GET /api/resources/skills-list
router.get('/skills-list', async (req, res): Promise<void> => {
  try {
    const skills = await db.getSkills();
    res.json(skills);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch skills list.' });
  }
});

export default router;

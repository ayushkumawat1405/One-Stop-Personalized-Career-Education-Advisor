import { Router } from 'express';
import { db } from '../db/store';

const router = Router();

// GET /api/search?q=...
router.get('/', async (req, res): Promise<void> => {
  try {
    const q = ((req.query.q as string) || '').trim().toLowerCase();
    if (!q) {
      res.json({
        careers: [],
        skills: [],
        resources: []
      });
      return;
    }

    const [allCareers, allSkills, allResources] = await Promise.all([
      db.getCareers(),
      db.getSkills(),
      db.getResources()
    ]);

    const matchingCareers = allCareers
      .filter(
        c =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.requiredSkills.some(s => s.name.toLowerCase().includes(q))
      )
      .slice(0, 6);

    const matchingSkills = allSkills
      .filter(s => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingResources = allResources
      .filter(
        r =>
          r.title.toLowerCase().includes(q) ||
          r.skill.toLowerCase().includes(q) ||
          r.provider.toLowerCase().includes(q)
      )
      .slice(0, 6);

    res.json({
      careers: matchingCareers,
      skills: matchingSkills,
      resources: matchingResources,
      totalResults: matchingCareers.length + matchingSkills.length + matchingResources.length
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to perform search query.' });
  }
});

export default router;

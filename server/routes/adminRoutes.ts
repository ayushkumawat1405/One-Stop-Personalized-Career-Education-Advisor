import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, requireAdmin, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Apply auth and admin check to all admin routes
router.use(requireAuth);
router.use(requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const stats = await db.getAdminStats();
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve admin analytics.' });
  }
});

// GET /api/admin/students
router.get('/students', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const students = await db.getAllStudents();
    res.json(students);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch student registry.' });
  }
});

// POST /api/admin/careers
router.post('/careers', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const career = await db.saveCareer(req.body);
    res.status(201).json({ message: 'Career created successfully.', career });
  } catch (err: any) {
    res.status(400).json({ error: 'Failed to save career.' });
  }
});

// PUT /api/admin/careers/:id
router.put('/careers/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const career = await db.saveCareer({ ...req.body, id: req.params.id });
    res.json({ message: 'Career updated successfully.', career });
  } catch (err: any) {
    res.status(400).json({ error: 'Failed to update career.' });
  }
});

// DELETE /api/admin/careers/:id
router.delete('/careers/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await db.deleteCareer(req.params.id);
    res.json({ message: 'Career removed from catalog.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete career.' });
  }
});

// POST /api/admin/skills
router.post('/skills', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, category } = req.body;
    if (!name || !category) {
      res.status(400).json({ error: 'Skill name and category are required.' });
      return;
    }
    await db.addSkill({ name: name.trim(), category: category.trim() });
    res.status(201).json({ message: 'Skill added to registry.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to add skill.' });
  }
});

// DELETE /api/admin/skills/:name
router.delete('/skills/:name', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await db.deleteSkill(req.params.name);
    res.json({ message: 'Skill removed.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete skill.' });
  }
});

// POST /api/admin/resources
router.post('/resources', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const resource = await db.saveResource(req.body);
    res.status(201).json({ message: 'Resource published.', resource });
  } catch (err: any) {
    res.status(400).json({ error: 'Failed to save resource.' });
  }
});

// PUT /api/admin/resources/:id
router.put('/resources/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const resource = await db.saveResource({ ...req.body, id: req.params.id });
    res.json({ message: 'Resource updated.', resource });
  } catch (err: any) {
    res.status(400).json({ error: 'Failed to update resource.' });
  }
});

// DELETE /api/admin/resources/:id
router.delete('/resources/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await db.deleteResource(req.params.id);
    res.json({ message: 'Resource deleted.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete resource.' });
  }
});

// POST /api/admin/questions
router.post('/questions', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const question = await db.saveAssessmentQuestion(req.body);
    res.status(201).json({ message: 'Assessment question saved.', question });
  } catch (err: any) {
    res.status(400).json({ error: 'Failed to save assessment question.' });
  }
});

// PUT /api/admin/questions/:id
router.put('/questions/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const question = await db.saveAssessmentQuestion({ ...req.body, id: req.params.id });
    res.json({ message: 'Assessment question updated.', question });
  } catch (err: any) {
    res.status(400).json({ error: 'Failed to update assessment question.' });
  }
});

// DELETE /api/admin/questions/:id
router.delete('/questions/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await db.deleteAssessmentQuestion(req.params.id);
    res.json({ message: 'Assessment question deleted.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete assessment question.' });
  }
});

// POST /api/admin/sync - Trigger synchronization with MongoDB manually
router.post('/sync', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const result = await db.synchronizeNow();
    res.json({ message: 'Synchronization process executed.', result, database: db.getDatabaseInfo() });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Synchronization failed.' });
  }
});

// GET /api/admin/sync/status - Inspect sync journal and engine state
router.get('/sync/status', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    res.json({ database: db.getDatabaseInfo(), journal: db.getSyncStatus() });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve synchronization status.' });
  }
});

export default router;

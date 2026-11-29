import { Router, Response } from 'express';
import { db } from '../db/store';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';
import { AssessmentSubmission } from '../../src/types';

const router = Router();

// GET /api/assessment/questions
router.get('/questions', async (req, res): Promise<void> => {
  try {
    const questions = await db.getAssessmentQuestions();
    res.json(questions.sort((a, b) => a.order - b.order));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch assessment questions.' });
  }
});

// GET /api/assessment/submission
router.get('/submission', optionalAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.json(null);
      return;
    }
    const submission = await db.getAssessmentSubmission(req.user.id);
    res.json(submission || null);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch assessment submission.' });
  }
});

// POST /api/assessment/submit
router.post('/submit', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const rawAnswers = req.body.answers || req.body.responses || (Array.isArray(req.body) ? req.body : null);
    if (!rawAnswers || !Array.isArray(rawAnswers)) {
      res.status(400).json({ error: 'Valid answer submissions are required.' });
      return;
    }

    const answers = rawAnswers;

    const submission: AssessmentSubmission = {
      userId: req.user!.id,
      completedAt: new Date().toISOString(),
      answers
    };

    await db.submitAssessment(submission);

    // Also auto-add notification
    await db.addNotification({
      userId: req.user!.id,
      title: 'Assessment Complete! 🎯',
      message: 'Your career profile analysis has updated based on your recent aptitude responses.',
      link: '/matches',
      type: 'assessment'
    });

    res.json({
      message: 'Assessment submitted successfully! Analyzing your career profile...',
      submission
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to submit assessment.' });
  }
});

export default router;

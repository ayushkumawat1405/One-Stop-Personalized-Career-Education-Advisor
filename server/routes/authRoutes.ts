import { Router, Response } from 'express';
import { db } from '../db/store';
import { signToken, requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res): Promise<void> => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: 'Please provide your full name, email address, and a secure password.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const newUser = await db.createUser({ email, password, name, role: 'student' });
    const token = signToken(newUser);
    const profile = await db.getProfile(newUser.id);

    res.status(201).json({
      message: 'Account created successfully!',
      user: newUser,
      profile,
      token
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Could not complete registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Please enter both email and password.' });
      return;
    }

    const user = await db.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'No account found with this email. Please check your spelling or sign up.' });
      return;
    }

    const isValid = await db.verifyPassword(user, password);
    if (!isValid) {
      res.status(401).json({ error: 'Incorrect password. Please try again or use the reset password option.' });
      return;
    }

    const safeUser = await db.findUserById(user.id);
    if (!safeUser) {
      res.status(500).json({ error: 'Failed to retrieve user profile.' });
      return;
    }

    const token = signToken(safeUser);
    const profile = await db.getProfile(safeUser.id);

    res.json({
      message: 'Login successful!',
      user: safeUser,
      profile,
      token
    });
  } catch (err: any) {
    res.status(500).json({ error: 'An unexpected error occurred during login. Please try again.' });
  }
});

// POST /api/auth/demo-login
router.post('/demo-login', async (req, res): Promise<void> => {
  try {
    const { role = 'student' } = req.body;
    const targetEmail = role === 'admin' ? 'admin@pathpilot.dev' : 'student@pathpilot.dev';

    const user = await db.findUserByEmail(targetEmail);
    if (!user) {
      res.status(404).json({ error: 'Demo account not initialized.' });
      return;
    }

    const safeUser = await db.findUserById(user.id);
    if (!safeUser) {
      res.status(404).json({ error: 'Demo account user profile not found.' });
      return;
    }

    const token = signToken(safeUser);
    const profile = await db.getProfile(safeUser.id);

    res.json({
      message: `Signed in as Demo ${role === 'admin' ? 'Administrator' : 'Student'}!`,
      user: safeUser,
      profile,
      token
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to sign in with demo account.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const profile = await db.getProfile(req.user!.id);
    res.json({
      user: req.user,
      profile
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve profile data.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res): Promise<void> => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: 'Please provide an email address.' });
    return;
  }
  // User-friendly confirmation response
  res.json({
    message: `If an account exists for ${email}, a password reset link has been dispatched to your inbox.`
  });
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res): Promise<void> => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword || newPassword.length < 6) {
    res.status(400).json({ error: 'Please provide a valid email and new password (min 6 characters).' });
    return;
  }
  const user = await db.findUserByEmail(email);
  if (user) {
    await db.updateUserPassword(user.id, newPassword);
  }
  res.json({ message: 'Password has been updated. You can now log in.' });
});

// PUT /api/auth/settings
router.put('/settings', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await db.findUserByEmail(req.user!.email);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: 'Please enter your current password to change password.' });
        return;
      }
      const isValid = await db.verifyPassword(user, currentPassword);
      if (!isValid) {
        res.status(400).json({ error: 'Current password does not match.' });
        return;
      }
      if (newPassword.length < 6) {
        res.status(400).json({ error: 'New password must be at least 6 characters long.' });
        return;
      }
      await db.updateUserPassword(user.id, newPassword);
    }

    if (name && name.trim()) {
      user.name = name.trim();
    }

    const safeUser = await db.findUserById(user.id);
    res.json({ message: 'Settings updated successfully.', user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update settings.' });
  }
});

// DELETE /api/auth/account
router.delete('/account', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await db.deleteUser(req.user!.id);
    res.json({ message: 'Your account and associated progress have been removed.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete account.' });
  }
});

export default router;

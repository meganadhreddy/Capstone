import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db } from '../config/db.ts';
import {
  AuthenticatedRequest,
  authLimiter,
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signToken,
} from '../middleware/auth.ts';

const router = Router();

function sanitizeUser(user: any) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    authProvider: user.authProvider,
    createdAt: user.createdAt,
  };
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

router.post('/register', authLimiter, async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Please enter your full name (at least 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const existing = await db.findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    // Security: Never allow self-assigning admin role during registration
    const user = await db.createUser({
      name: name.trim(),
      email: cleanEmail,
      phone: typeof phone === 'string' ? phone.trim() : '',
      password: hashedPassword,
      role: 'customer',
      authProvider: 'local',
    });

    res.status(201).json({
      message: 'Account created successfully. Please sign in.',
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

router.post('/login', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe = true } = req.body || {};
    if (!isValidEmail(email) || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await db.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken({ userId: user._id, role: user.role }, Boolean(rememberMe));
    setAuthCookie(res, req, token, Boolean(rememberMe));
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Sign in failed. Please try again.' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  clearAuthCookie(res, req);
  res.json({ message: 'Signed out successfully.' });
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated.' });
  res.json({ user: sanitizeUser(req.user) });
});

router.put('/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated.' });
    const { name, phone } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    const updated = await db.updateUser(req.user._id, {
      name: name.trim(),
      phone: typeof phone === 'string' ? phone.trim() : req.user.phone,
    });
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: sanitizeUser(updated), message: 'Profile updated.' });
  } catch {
    res.status(500).json({ message: 'Could not update profile.' });
  }
});

router.put('/password', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated.' });
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' });
    }
    const valid = await bcrypt.compare(currentPassword, req.user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await db.updateUser(req.user._id, { password: hashedPassword });
    res.json({ message: 'Password changed successfully.' });
  } catch {
    res.status(500).json({ message: 'Could not change password.' });
  }
});

router.post('/forgot-password', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email } = req.body || {};
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    const user = await db.findUserByEmail(email);
    if (user) {
      const rawCode = crypto.randomInt(100000, 999999).toString();
      const hashedCode = await bcrypt.hash(rawCode, 10);
      const expiry = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      await db.updateUser(user._id, { resetToken: hashedCode, resetTokenExpiry: expiry });
      // Do not expose raw code in production response; provide standard confirmation
    }
    res.json({
      message: 'If an account matches that email, password reset instructions have been prepared.',
    });
  } catch {
    res.status(500).json({ message: 'Could not process password reset request.' });
  }
});

router.post('/reset-password', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, code, newPassword } = req.body || {};
    if (!isValidEmail(email) || typeof code !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ message: 'Valid email, reset code, and 8+ character password are required.' });
    }
    const user = await db.findUserByEmail(email);
    if (!user || !user.resetToken || !user.resetTokenExpiry) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }
    if (new Date(user.resetTokenExpiry).getTime() < Date.now()) {
      return res.status(400).json({ message: 'Reset code has expired.' });
    }
    const valid = await bcrypt.compare(code.trim(), user.resetToken);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid reset code.' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await db.updateUser(user._id, {
      password: hashedPassword,
      resetToken: undefined,
      resetTokenExpiry: undefined,
    });
    res.json({ message: 'Password reset complete. You may now sign in.' });
  } catch {
    res.status(500).json({ message: 'Could not reset password.' });
  }
});

/* ---------- Admin First-Run Setup / Claim & Login ---------- */

router.get('/admin-status', async (_req: Request, res: Response) => {
  const hasAdmin = await db.hasAnyAdmin();
  res.json({
    adminClaimed: hasAdmin,
  });
});

router.post('/claim-admin', authLimiter, async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body || {};

    const alreadyClaimed = await db.hasAnyAdmin();
    if (alreadyClaimed) {
      return res.status(403).json({ message: 'Admin account is already claimed. Please sign in.' });
    }
    if (typeof name !== 'string' || name.trim().length < 2 || !isValidEmail(email) || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Please provide a valid name, email, and password (min 8 chars).' });
    }
    const existing = await db.findUserByEmail(email);
    const hashedPassword = await bcrypt.hash(password, 12);
    const admin = existing
      ? await db.updateUser(existing._id, { name: name.trim(), role: 'admin', password: hashedPassword })
      : await db.createUser({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: '',
          password: hashedPassword,
          role: 'admin',
          authProvider: 'local',
        });

    const token = signToken({ userId: admin!._id, role: 'admin' }, true);
    setAuthCookie(res, req, token, true);
    res.status(201).json({
      message: 'Primary administrator account claimed successfully.',
      token,
      user: sanitizeUser(admin),
    });
  } catch (err) {
    console.error('Claim admin error:', err);
    res.status(500).json({ message: 'Could not configure admin account.' });
  }
});

export default router;

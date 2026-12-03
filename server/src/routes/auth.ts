import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const credentials = z.object({
  email: z.string().email().max(254).transform(v => v.toLowerCase()),
  password: z.string().min(10).max(128),
  name: z.string().trim().min(2).max(80).optional()
});

function setSession(res: any, userId: string) {
  const token = jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: '7d' });
  res.cookie(env.COOKIE_NAME, token, {
    httpOnly: true, secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, path: '/'
  });
}

router.post('/register', async (req, res, next) => {
  try {
    const data = credentials.extend({ name: z.string().trim().min(2).max(80) }).parse(req.body);
    const exists = await User.exists({ email: data.email });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists.' });
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({ email: data.email, name: data.name, passwordHash });
    setSession(res, String(user._id));
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const data = credentials.pick({ email: true, password: true }).parse(req.body);
    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash)))
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    setSession(res, String(user._id));
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(env.COOKIE_NAME, { path: '/', sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax', secure: env.NODE_ENV === 'production' });
  res.status(204).end();
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('name email');
    if (!user) return res.status(401).json({ message: 'Account not found.' });
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
});
export default router;

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');
const { sendEmail } = require('../utils/email');

const router = express.Router();
const prisma = new PrismaClient();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, departmentId: user.departmentId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

function sanitizeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { department: true },
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.role === 'INTERN' && user.status !== 'APPROVED') {
    return res.status(403).json({
      error: user.status === 'PENDING'
        ? 'Your account is pending admin approval'
        : 'Your registration was rejected',
    });
  }

  const token = signToken(user);
  await logAudit(user.id, 'LOGIN', `User logged in`, req.ip);

  res.json({ token, user: sanitizeUser(user) });
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      password: hashed,
      role: 'INTERN',
      status: 'PENDING',
    },
  });

  await logAudit(user.id, 'REGISTER', `Intern registered: ${email}`, req.ip);

  res.status(201).json({
    message: 'Registration successful. Please wait for admin approval.',
    user: sanitizeUser(user),
  });
});

router.post('/accept-invite', async (req, res) => {
  const { token, name, password } = req.body;
  if (!token || !name || !password) {
    return res.status(400).json({ error: 'Token, name, and password are required' });
  }

  const invite = await prisma.adminInvite.findUnique({ where: { token } });
  if (!invite || invite.used || invite.expiresAt < new Date()) {
    return res.status(400).json({ error: 'Invalid or expired invitation' });
  }

  const existing = await prisma.user.findUnique({ where: { email: invite.email } });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      name,
      email: invite.email,
      password: hashed,
      role: 'ADMIN',
      status: 'APPROVED',
    },
  });

  await prisma.adminInvite.update({ where: { id: invite.id }, data: { used: true } });
  await logAudit(user.id, 'ADMIN_INVITE_ACCEPTED', `Admin account created via invite`, req.ip);

  const jwtToken = signToken(user);
  res.status(201).json({ token: jwtToken, user: sanitizeUser(user) });
});

router.get('/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { department: true },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(sanitizeUser(user));
});

module.exports = router;

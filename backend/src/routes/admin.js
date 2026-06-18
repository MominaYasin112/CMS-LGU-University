const express = require('express');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');
const { sendEmail } = require('../utils/email');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate, requireRole('ADMIN'));

router.get('/interns', async (req, res) => {
  const { status } = req.query;
  const where = { role: 'INTERN' };
  if (status) where.status = status;

  const interns = await prisma.user.findMany({
    where,
    include: { department: true, _count: { select: { callLogs: true } } },
    orderBy: { createdAt: 'desc' },
  });

  const sanitized = interns.map(({ password, ...rest }) => rest);
  res.json(sanitized);
});

router.patch('/interns/:id/approve', async (req, res) => {
  const { departmentId } = req.body;
  const intern = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!intern || intern.role !== 'INTERN') {
    return res.status(404).json({ error: 'Intern not found' });
  }

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: {
      status: 'APPROVED',
      ...(departmentId && { departmentId }),
    },
    include: { department: true },
  });

  await sendEmail(
    updated.email,
    'UniCallManager - Account Approved',
    `<p>Hello ${updated.name},</p><p>Your UniCallManager intern account has been approved. You can now log in and start making calls.</p>`
  );

  await logAudit(req.user.id, 'APPROVE_INTERN', `Approved intern: ${updated.email}`, req.ip);

  const { password, ...rest } = updated;
  res.json(rest);
});

router.patch('/interns/:id/reject', async (req, res) => {
  const intern = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!intern || intern.role !== 'INTERN') {
    return res.status(404).json({ error: 'Intern not found' });
  }

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: { status: 'REJECTED' },
  });

  await logAudit(req.user.id, 'REJECT_INTERN', `Rejected intern: ${intern.email}`, req.ip);
  const { password, ...rest } = updated;
  res.json(rest);
});

router.patch('/interns/:id/assign', async (req, res) => {
  const { departmentId } = req.body;
  if (!departmentId) return res.status(400).json({ error: 'Department ID is required' });

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: { departmentId },
    include: { department: true },
  });

  await logAudit(req.user.id, 'ASSIGN_INTERN', `Assigned ${updated.email} to ${updated.department?.name}`, req.ip);
  const { password, ...rest } = updated;
  res.json(rest);
});

router.post('/invite', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return res.status(409).json({ error: 'User already exists' });

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

  const invite = await prisma.adminInvite.create({
    data: {
      email: email.toLowerCase(),
      token,
      invitedById: req.user.id,
      expiresAt,
    },
  });

  const inviteUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/accept-invite?token=${token}`;
  await sendEmail(
    email,
    'UniCallManager - Admin Invitation',
    `<p>You have been invited to join UniCallManager as an admin.</p><p><a href="${inviteUrl}">Accept Invitation</a></p><p>This link expires in 48 hours.</p>`
  );

  await logAudit(req.user.id, 'INVITE_ADMIN', `Invited admin: ${email}`, req.ip);
  res.status(201).json({ message: 'Invitation sent', inviteId: invite.id, inviteUrl });
});

module.exports = router;

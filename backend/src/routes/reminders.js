const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireApprovedIntern } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate, requireApprovedIntern);

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

router.get('/today', async (req, res) => {
  const { start, end } = todayRange();

  const where = {
    completed: false,
    followUpDate: { gte: start, lte: end },
  };

  if (req.user.role === 'INTERN') {
    where.internId = req.user.id;
  }

  const reminders = await prisma.followUp.findMany({
    where,
    include: {
      student: { include: { department: true } },
      intern: { select: { id: true, name: true } },
    },
    orderBy: { followUpDate: 'asc' },
  });

  res.json(reminders);
});

router.patch('/:id/complete', async (req, res) => {
  const followUp = await prisma.followUp.findUnique({ where: { id: req.params.id } });
  if (!followUp) return res.status(404).json({ error: 'Reminder not found' });
  if (followUp.internId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied' });
  }

  const updated = await prisma.followUp.update({
    where: { id: req.params.id },
    data: { completed: true },
    include: { student: true },
  });

  res.json(updated);
});

module.exports = router;

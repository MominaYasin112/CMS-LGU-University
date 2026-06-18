const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireApprovedIntern } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');
const { analyzeSentiment } = require('../utils/ai');

const router = express.Router();
const prisma = new PrismaClient();

const VALID_OUTCOMES = ['INTERESTED', 'NOT_INTERESTED', 'NO_ANSWER', 'CALL_BACK_LATER', 'WRONG_NUMBER'];

router.use(authenticate, requireApprovedIntern);

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

router.get('/', async (req, res) => {
  const { page = '1', limit = '30', search } = req.query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const where = {};
  if (req.user.role === 'INTERN') {
    where.internId = req.user.id;
  }

  if (search) {
    where.OR = [
      { notes: { contains: search, mode: 'insensitive' } },
      { student: { name: { contains: search, mode: 'insensitive' } } },
      { student: { phone: { contains: search } } },
    ];
  }

  const [callLogs, total] = await Promise.all([
    prisma.callLog.findMany({
      where,
      include: {
        student: { include: { department: true } },
        intern: { select: { id: true, name: true, email: true } },
      },
      orderBy: { calledAt: 'desc' },
      skip,
      take: parseInt(limit, 10),
    }),
    prisma.callLog.count({ where }),
  ]);

  res.json({
    callLogs,
    total,
    page: parseInt(page, 10),
    totalPages: Math.ceil(total / parseInt(limit, 10)),
  });
});

router.post('/', async (req, res) => {
  const { studentId, duration, outcome, notes, followUpDate, status, markApplied } = req.body;

  if (!studentId || !outcome) {
    return res.status(400).json({ error: 'Student ID and outcome are required' });
  }
  if (!VALID_OUTCOMES.includes(outcome)) {
    return res.status(400).json({ error: 'Invalid call outcome' });
  }

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  if (req.user.role === 'INTERN' && student.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const sentiment = notes ? analyzeSentiment(notes) : null;

  const callLog = await prisma.callLog.create({
    data: {
      studentId,
      internId: req.user.id,
      duration: duration ? parseInt(duration, 10) : null,
      outcome,
      notes,
      sentiment,
    },
    include: {
      student: { include: { department: true } },
      intern: { select: { id: true, name: true } },
    },
  });

  let newStatus = status;
  if (!newStatus) {
    if (markApplied || outcome === 'INTERESTED') {
      newStatus = markApplied ? 'APPLIED' : 'IN_PROGRESS';
    } else if (outcome === 'NOT_INTERESTED' || outcome === 'WRONG_NUMBER') {
      newStatus = 'UNINTERESTED';
    } else if (student.status === 'NOT_CONTACTED') {
      newStatus = 'IN_PROGRESS';
    }
  }

  const updateData = {};
  if (newStatus) updateData.status = newStatus;
  if (newStatus === 'APPLIED') updateData.applicationStage = 'APPLIED';

  if (Object.keys(updateData).length) {
    await prisma.student.update({ where: { id: studentId }, data: updateData });
  }

  if (followUpDate) {
    await prisma.followUp.create({
      data: {
        studentId,
        internId: req.user.id,
        callLogId: callLog.id,
        followUpDate: new Date(followUpDate),
      },
    });
  }

  await logAudit(req.user.id, 'CREATE_CALL_LOG', `Called ${student.name}: ${outcome}`, req.ip);
  res.status(201).json(callLog);
});

router.get('/stats/today', async (req, res) => {
  const { start, end } = todayRange();
  const where = { calledAt: { gte: start, lte: end } };
  if (req.user.role === 'INTERN') where.internId = req.user.id;

  const [total, interested, notInterested, noAnswer] = await Promise.all([
    prisma.callLog.count({ where }),
    prisma.callLog.count({ where: { ...where, outcome: 'INTERESTED' } }),
    prisma.callLog.count({ where: { ...where, outcome: 'NOT_INTERESTED' } }),
    prisma.callLog.count({ where: { ...where, outcome: 'NO_ANSWER' } }),
  ]);

  res.json({ total, interested, notInterested, noAnswer });
});

module.exports = router;

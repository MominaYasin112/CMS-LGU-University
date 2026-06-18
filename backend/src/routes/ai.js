const express = require('express');
const { authenticate, requireApprovedIntern } = require('../middleware/auth');
const { polishNotes, analyzeSentiment, draftMessage } = require('../utils/ai');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate, requireApprovedIntern);

router.post('/polish', async (req, res) => {
  const { notes } = req.body;
  if (!notes) return res.status(400).json({ error: 'Notes are required' });

  const polished = await polishNotes(notes);
  const sentiment = analyzeSentiment(polished);
  res.json({ polished, sentiment });
});

router.post('/draft-message', async (req, res) => {
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ error: 'Student ID is required' });

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const latestLog = await prisma.callLog.findFirst({
    where: { studentId },
    orderBy: { calledAt: 'desc' },
  });

  const message = await draftMessage(student.name, student.program, latestLog?.notes);
  res.json({ message });
});

module.exports = router;

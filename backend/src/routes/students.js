const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole, requireApprovedIntern } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();
const prisma = new PrismaClient();

const VALID_STATUSES = ['NOT_CONTACTED', 'IN_PROGRESS', 'APPLIED', 'UNINTERESTED'];
const ACTIVE_STATUSES = ['NOT_CONTACTED', 'IN_PROGRESS'];
const VALID_STAGES = ['APPLIED', 'PROCESSING_FEE_PAID', 'FORMS_SUBMITTED', 'UNIVERSITY_FEE_PAID', 'ADMITTED'];

router.use(authenticate, requireApprovedIntern);

function parseStatusFilter(status) {
  if (!status) return null;
  const statuses = status.split(',').map((s) => s.trim()).filter(Boolean);
  const invalid = statuses.filter((s) => !VALID_STATUSES.includes(s));
  if (invalid.length) return { error: `Invalid status: ${invalid.join(', ')}` };
  return statuses.length === 1 ? statuses[0] : statuses;
}

router.get('/', async (req, res) => {
  const { search, status, departmentId, page = '1', limit = '50', list } = req.query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const where = {};

  if (req.user.role === 'INTERN') {
    if (!req.user.departmentId) {
      return res.json({ students: [], total: 0, page: 1, totalPages: 0 });
    }
    where.departmentId = req.user.departmentId;
  } else if (departmentId) {
    where.departmentId = departmentId;
  }

  const parsedStatus = parseStatusFilter(status);
  if (parsedStatus?.error) {
    return res.status(400).json({ error: parsedStatus.error });
  }

  if (parsedStatus) {
    where.status = Array.isArray(parsedStatus) ? { in: parsedStatus } : parsedStatus;
  } else if (list === 'active' || !status) {
    where.status = { in: ACTIVE_STATUSES };
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { email: { contains: search, mode: 'insensitive' } },
      { program: { contains: search, mode: 'insensitive' } },
      { university: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      include: { department: true, _count: { select: { callLogs: true } } },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: parseInt(limit, 10),
    }),
    prisma.student.count({ where }),
  ]);

  res.json({
    students,
    total,
    page: parseInt(page, 10),
    totalPages: Math.ceil(total / parseInt(limit, 10)),
  });
});

router.get('/:id', async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { id: req.params.id },
    include: {
      department: true,
      callLogs: {
        include: { intern: { select: { id: true, name: true } } },
        orderBy: { calledAt: 'desc' },
      },
      followUps: {
        where: { completed: false },
        orderBy: { followUpDate: 'asc' },
      },
    },
  });

  if (!student) return res.status(404).json({ error: 'Student not found' });

  if (req.user.role === 'INTERN' && student.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json(student);
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const student = await prisma.student.findUnique({ where: { id: req.params.id } });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  if (req.user.role === 'INTERN' && student.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const data = { status };
  if (status === 'APPLIED' && !student.applicationStage) {
    data.applicationStage = 'APPLIED';
  }

  const updated = await prisma.student.update({
    where: { id: req.params.id },
    data,
    include: { department: true },
  });

  await logAudit(req.user.id, 'UPDATE_STUDENT_STATUS', `${student.name}: ${status}`, req.ip);
  res.json(updated);
});

router.patch('/:id/stage', async (req, res) => {
  const { applicationStage } = req.body;
  if (!VALID_STAGES.includes(applicationStage)) {
    return res.status(400).json({ error: 'Invalid application stage' });
  }

  const student = await prisma.student.findUnique({ where: { id: req.params.id } });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  if (student.status !== 'APPLIED') {
    return res.status(400).json({ error: 'Only applied students can have application stages' });
  }

  if (req.user.role === 'INTERN' && student.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const updated = await prisma.student.update({
    where: { id: req.params.id },
    data: { applicationStage },
    include: { department: true },
  });

  await logAudit(req.user.id, 'UPDATE_APPLICATION_STAGE', `${student.name}: ${applicationStage}`, req.ip);
  res.json(updated);
});

router.patch('/:id', async (req, res) => {
  const { name, phone, email, program, university, departmentId, status, applicationStage } = req.body;

  const student = await prisma.student.findUnique({ where: { id: req.params.id } });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  if (req.user.role === 'INTERN' && student.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  if (applicationStage !== undefined && !VALID_STAGES.includes(applicationStage)) {
    return res.status(400).json({ error: 'Invalid application stage' });
  }

  const updated = await prisma.student.update({
    where: { id: req.params.id },
    data: {
      name: name !== undefined ? (name.trim() || 'Unnamed Student') : undefined,
      phone: phone !== undefined ? phone : undefined,
      email: email !== undefined ? (email || null) : undefined,
      program: program !== undefined ? program : undefined,
      university: university !== undefined ? (university || null) : undefined,
      departmentId: departmentId !== undefined ? departmentId : undefined,
      status: status !== undefined ? status : undefined,
      applicationStage: applicationStage !== undefined ? applicationStage : undefined,
    },
    include: { department: true },
  });

  await logAudit(req.user.id, 'UPDATE_STUDENT_DETAILS', `${updated.name} details updated`, req.ip);
  res.json(updated);
});

module.exports = router;

const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole, requireApprovedIntern } = require('../middleware/auth');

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

router.get('/admin', requireRole('ADMIN'), async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const { start: todayStart, end: todayEnd } = todayRange();

  const [
    totalStudents,
    totalInterns,
    callsToday,
    pendingInterns,
    pipelineStats,
    internPerformance,
    recentUploads,
    followUpToday,
    appliedCount,
    stageStats,
  ] = await Promise.all([
    prisma.student.count({ where: { status: { in: ['NOT_CONTACTED', 'IN_PROGRESS'] } } }),
    prisma.user.count({ where: { role: 'INTERN', status: 'APPROVED' } }),
    prisma.callLog.count({ where: { calledAt: { gte: today, lt: tomorrow } } }),
    prisma.user.count({ where: { role: 'INTERN', status: 'PENDING' } }),
    prisma.student.groupBy({ by: ['status'], _count: { status: true } }),
    prisma.user.findMany({
      where: { role: 'INTERN', status: 'APPROVED' },
      include: {
        department: true,
        _count: { select: { callLogs: true } },
        callLogs: { select: { outcome: true } },
      },
    }),
    prisma.uploadBatch.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { uploadedBy: { select: { name: true } } },
    }),
    prisma.followUp.count({
      where: {
        completed: false,
        followUpDate: { gte: todayStart, lte: todayEnd },
      },
    }),
    prisma.student.count({ where: { status: 'APPLIED' } }),
    prisma.student.groupBy({
      by: ['applicationStage'],
      where: { status: 'APPLIED' },
      _count: { applicationStage: true },
    }),
  ]);

  const getCount = (status) => pipelineStats.find((p) => p.status === status)?._count.status || 0;
  const appliedFromPipeline = getCount('APPLIED');
  const uninterestedCount = getCount('UNINTERESTED');
  const nonConfirmedCount = getCount('NOT_CONTACTED') + getCount('IN_PROGRESS');

  const performance = internPerformance.map((intern) => {
    const totalCalls = intern._count.callLogs;
    const interested = intern.callLogs.filter((c) => c.outcome === 'INTERESTED').length;
    const notInterested = intern.callLogs.filter((c) => c.outcome === 'NOT_INTERESTED').length;
    return {
      id: intern.id,
      name: intern.name,
      email: intern.email,
      department: intern.department?.name || 'Unassigned',
      totalCalls,
      interested,
      notInterested,
      conversionRate: totalCalls > 0 ? Math.round((interested / totalCalls) * 100) : 0,
    };
  });

  res.json({
    summary: {
      totalStudents: totalStudents + appliedFromPipeline + uninterestedCount,
      activeStudents: nonConfirmedCount,
      activeInterns: totalInterns,
      callsToday,
      pendingInterns,
      followUpToday,
      appliedCount: appliedFromPipeline || appliedCount,
      uninterestedCount,
      nonConfirmedCount,
    },
    pipeline: pipelineStats.map((p) => ({ status: p.status, count: p._count.status })),
    applicationStages: stageStats.map((s) => ({
      stage: s.applicationStage || 'APPLIED',
      count: s._count.applicationStage,
    })),
    internPerformance: performance,
    recentUploads,
  });
});

router.get('/intern', async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const { start: todayStart, end: todayEnd } = todayRange();

  const where = { internId: req.user.id };
  const studentWhere = req.user.departmentId
    ? { departmentId: req.user.departmentId, status: { in: ['NOT_CONTACTED', 'IN_PROGRESS'] } }
    : { id: 'none' };

  const [totalCalls, callsToday, interested, assignedStudents, pendingFollowUps, pipelineStats, appliedStudents] =
    await Promise.all([
      prisma.callLog.count({ where }),
      prisma.callLog.count({ where: { ...where, calledAt: { gte: today, lt: tomorrow } } }),
      prisma.callLog.count({ where: { ...where, outcome: 'INTERESTED' } }),
      prisma.student.count({ where: studentWhere }),
      prisma.followUp.count({
        where: {
          internId: req.user.id,
          completed: false,
          followUpDate: { gte: todayStart, lte: todayEnd },
        },
      }),
      prisma.student.groupBy({
        by: ['status'],
        where: req.user.departmentId ? { departmentId: req.user.departmentId } : { id: 'none' },
        _count: { status: true },
      }),
      prisma.student.count({
        where: req.user.departmentId
          ? { departmentId: req.user.departmentId, status: 'APPLIED' }
          : { id: 'none' },
      }),
    ]);

  res.json({
    summary: {
      totalCalls,
      callsToday,
      interested,
      assignedStudents,
      pendingFollowUps,
      appliedStudents,
      conversionRate: totalCalls > 0 ? Math.round((interested / totalCalls) * 100) : 0,
    },
    pipeline: pipelineStats.map((p) => ({ status: p.status, count: p._count.status })),
  });
});

router.get('/export', requireRole('ADMIN'), async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const callLogs = await prisma.callLog.findMany({
    where: { calledAt: { gte: today } },
    include: {
      student: { include: { department: true } },
      intern: { select: { name: true, email: true } },
    },
    orderBy: { calledAt: 'desc' },
  });

  const header = 'Date,Student,Phone,Department,Intern,Outcome,Duration (min),Notes\n';
  const rows = callLogs.map((log) => {
    const date = log.calledAt.toISOString();
    const notes = (log.notes || '').replace(/"/g, '""');
    return `"${date}","${log.student.name}","${log.student.phone}","${log.student.department.name}","${log.intern.name}","${log.outcome}",${log.duration || ''},"${notes}"`;
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=daily_report_${today.toISOString().split('T')[0]}.csv`);
  res.send(header + rows.join('\n'));
});

module.exports = router;
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/', async (_req, res) => {
  const departments = await prisma.department.findMany({
    include: { _count: { select: { students: true, users: true } } },
    orderBy: { name: 'asc' },
  });
  res.json(departments);
});

module.exports = router;

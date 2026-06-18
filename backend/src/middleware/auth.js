const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

async function requireApprovedIntern(req, res, next) {
  if (req.user.role !== 'INTERN') return next();

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user || user.status !== 'APPROVED') {
    return res.status(403).json({ error: 'Your account is pending admin approval' });
  }
  next();
}

module.exports = { authenticate, requireRole, requireApprovedIntern };

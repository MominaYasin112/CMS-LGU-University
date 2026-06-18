const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function logAudit(userId, action, details, ipAddress) {
  try {
    await prisma.auditLog.create({
      data: { userId, action, details, ipAddress },
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}

function auditMiddleware(action, getDetails) {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode < 400) {
        const details = typeof getDetails === 'function' ? getDetails(req, body) : getDetails;
        logAudit(req.user?.id, action, details, req.ip);
      }
      return originalJson(body);
    };
    next();
  };
}

module.exports = { logAudit, auditMiddleware };

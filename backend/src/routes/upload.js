const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();
const prisma = new PrismaClient();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authenticate, requireRole('ADMIN'));

const TEMPLATE_HEADERS = ['Name', 'Phone', 'Email', 'Program', 'Department', 'University'];

function programToDepartment(program) {
  const p = (program || '').toLowerCase();
  if (p.includes('computer') || p.includes('software') || p.includes('it') || p.includes('cs')) {
    return 'Computer Science';
  }
  if (p.includes('business') || p.includes('mba') || p.includes('commerce') || p.includes('finance')) {
    return 'Business';
  }
  if (p.includes('engineer') || p.includes('mechanical') || p.includes('electrical') || p.includes('civil')) {
    return 'Engineering';
  }
  if (p.includes('medic') || p.includes('nursing') || p.includes('health')) {
    return 'Health Sciences';
  }
  if (p.includes('art') || p.includes('design') || p.includes('media')) {
    return 'Arts & Design';
  }
  return 'General Studies';
}

async function getOrCreateDepartment(name) {
  const trimmed = (name || '').trim() || 'General Studies';
  return prisma.department.upsert({
    where: { name: trimmed },
    update: {},
    create: { name: trimmed },
  });
}

function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { defval: '' });
}

function normalizeRow(row) {
  const keys = Object.keys(row);
  const find = (...names) => {
    for (const n of names) {
      const key = keys.find((k) => k.toLowerCase().replace(/\s/g, '') === n.toLowerCase().replace(/\s/g, ''));
      if (key) return String(row[key] || '').trim();
    }
    return '';
  };

  return {
    name: find('name', 'studentname', 'fullname'),
    phone: find('phone', 'phonenumber', 'mobile', 'contact', 'contactnumber'),
    email: find('email', 'emailaddress'),
    program: find('program', 'course', 'degree'),
    department: find('department', 'dept'),
    university: find('university', 'college', 'institution'),
  };
}

router.get('/template', (_req, res) => {
  const ws = XLSX.utils.aoa_to_sheet([
    TEMPLATE_HEADERS,
    ['John Doe', '+1234567890', 'john@example.com', 'BSc Computer Science', 'Computer Science'],
    ['Jane Smith', '+0987654321', 'jane@example.com', 'MBA Business Administration', 'Business'],
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Students');
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=student_upload_template.xlsx');
  res.send(buffer);
});

router.post('/students/preview', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const rows = parseExcel(req.file.buffer);
  const parsed = [];
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const row = normalizeRow(rows[i]);
    if (!row.name && !row.phone && !row.program && !row.department && !row.email && !row.university) continue;

    const name = row.name || 'Unnamed Student';
    const phone = row.phone || '';
    const program = row.program || '';
    const deptName = row.department || programToDepartment(program) || 'General Studies';

    parsed.push({
      name,
      phone: phone || '—',
      email: row.email || '',
      program: program || '—',
      university: row.university || '',
      department: deptName,
      rowNumber: i + 2,
      errors: [],
    });
  }

  res.json({
    filename: req.file.originalname,
    totalRows: parsed.length,
    validRows: parsed.length,
    preview: parsed.slice(0, 20),
    errors: [],
  });
});

router.post('/students', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const rows = parseExcel(req.file.buffer);
  const toCreate = [];

  for (const raw of rows) {
    const row = normalizeRow(raw);
    if (!row.name && !row.phone && !row.program && !row.department && !row.email && !row.university) continue;

    const name = row.name || 'Unnamed Student';
    const phone = row.phone || '';
    const program = row.program || '';
    const deptName = row.department || programToDepartment(program) || 'General Studies';
    const dept = await getOrCreateDepartment(deptName);

    toCreate.push({
      name,
      phone,
      email: row.email || null,
      program,
      university: row.university || null,
      departmentId: dept.id,
    });
  }

  if (toCreate.length === 0) {
    return res.status(400).json({ error: 'No student records found in file' });
  }

  const batch = await prisma.uploadBatch.create({
    data: {
      filename: req.file.originalname,
      recordCount: toCreate.length,
      uploadedById: req.user.id,
    },
  });

  await prisma.student.createMany({
    data: toCreate.map((s) => ({ ...s, batchId: batch.id })),
  });

  await logAudit(req.user.id, 'UPLOAD_STUDENTS', `${req.file.originalname}: ${toCreate.length} records`, req.ip);

  res.status(201).json({
    message: `Successfully imported ${toCreate.length} students`,
    batchId: batch.id,
    recordCount: toCreate.length,
  });
});

module.exports = router;

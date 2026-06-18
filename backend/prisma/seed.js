const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const departments = [
    'Computer Science',
    'Business',
    'Engineering',
    'Health Sciences',
    'Arts & Design',
    'General Studies',
  ];

  for (const name of departments) {
    await prisma.department.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const adminEmail = 'admin@unicallmanager.local';
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: 'System Admin',
        email: adminEmail,
        password: await bcrypt.hash('admin123', 12),
        role: 'ADMIN',
        status: 'APPROVED',
      },
    });
    console.log('Default admin created: admin@unicallmanager.local / admin123');
  }

  console.log('Seed completed.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

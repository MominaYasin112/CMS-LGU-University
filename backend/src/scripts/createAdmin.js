require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const readline = require('readline');

const prisma = new PrismaClient();

function prompt(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  let name = args[0];
  let email = args[1];
  let password = args[2];

  console.log('\n=== UniCallManager - Create Admin Account ===\n');

  if (!name) name = await prompt('Admin name: ');
  if (!email) email = await prompt('Admin email: ');
  if (!password) password = await prompt('Admin password: ');

  if (!name || !email || !password) {
    console.error('Name, email, and password are required.');
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.error(`User with email ${email} already exists.`);
    process.exit(1);
  }

  const hashed = await bcrypt.hash(password, 12);
  const admin = await prisma.user.create({
    data: { name, email, password: hashed, role: 'ADMIN', status: 'APPROVED' },
  });

  console.log(`\nAdmin created successfully!`);
  console.log(`  ID:    ${admin.id}`);
  console.log(`  Name:  ${admin.name}`);
  console.log(`  Email: ${admin.email}\n`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting password migration...');
  
  // Find admin user
  const admin = await prisma.user.findUnique({
    where: { email: 'admin@gmail.com' }
  });

  if (!admin) {
    console.log('Admin user not found. Skipping migration.');
    return;
  }

  // Create a bcrypt hash for 'Admin123!'
  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  // Update admin user
  await prisma.user.update({
    where: { email: 'admin@gmail.com' },
    data: { passwordHash: hashedPassword }
  });

  console.log('Successfully updated admin@gmail.com password to bcrypt hash of "Admin123!"');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

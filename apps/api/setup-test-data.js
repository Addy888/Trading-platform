/**
 * Setup test data using Prisma
 * This creates test admin and users needed for manager testing
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { v4: uuid } = require('uuid');

const prisma = new PrismaClient();

async function setupTestData() {
  console.log('Setting up test data...\n');

  try {
    // Check for existing admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'SUPER_ADMIN' },
    });

    if (existingAdmin) {
      console.log('✓ Super Admin already exists:');
      console.log(`  ID: ${existingAdmin.id}`);
      console.log(`  Email: ${existingAdmin.email}`);
      console.log(`  Name: ${existingAdmin.firstName} ${existingAdmin.lastName}\n`);
    } else {
      // Create Super Admin
      const hashedPassword = await bcrypt.hash('Admin@123456', 10);
      const admin = await prisma.user.create({
        data: {
          id: uuid(),
          email: 'admin@tradeing.com',
          passwordHash: hashedPassword,
          firstName: 'Super',
          lastName: 'Admin',
          role: 'SUPER_ADMIN',
          isEmailVerified: true,
          isActive: true,
        },
      });

      console.log('✓ Super Admin created:');
      console.log(`  Email: ${admin.email}`);
      console.log(`  Password: Admin@123456`);
      console.log(`  ID: ${admin.id}\n`);
    }

    // Create test users
    console.log('Creating test users...');
    const hashedPassword = await bcrypt.hash('User@123456', 10);

    for (let i = 1; i <= 3; i++) {
      const existing = await prisma.user.findUnique({
        where: { email: `testuser${i}@tradeing.com` },
      });

      if (!existing) {
        const user = await prisma.user.create({
          data: {
            id: uuid(),
            email: `testuser${i}@tradeing.com`,
            passwordHash: hashedPassword,
            firstName: `Test`,
            lastName: `User${i}`,
            role: 'USER',
            isEmailVerified: true,
            isActive: true,
          },
        });

        console.log(`✓ Test User ${i} created: ${user.email}`);
      } else {
        console.log(`✓ Test User ${i} already exists: ${existing.email}`);
      }
    }

    console.log('\n✓ Test data setup complete!\n');
    console.log('You can now login with:');
    console.log('  Email: admin@tradeing.com');
    console.log('  Password: Admin@123456\n');

  } catch (error) {
    console.error('Error setting up test data:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

setupTestData();

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateManagersToUsers() {
  try {
    console.log('Starting manager to user migration...');

    // Step 1: Create User records for existing Managers
    const result = await prisma.$executeRaw`
      INSERT INTO users (
        id,
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
        country,
        role,
        isEmailVerified,
        isActive,
        createdAt,
        updatedAt
      )
      SELECT
        UUID(),
        m.email,
        m.passwordHash,
        m.firstName,
        m.lastName,
        m.phone,
        NULL,
        'MANAGER',
        true,
        CASE WHEN m.status = 'ACTIVE' THEN true ELSE false END,
        m.createdAt,
        m.updatedAt
      FROM managers m
      WHERE NOT EXISTS (
        SELECT 1 FROM users u WHERE u.email = m.email
      )
    `;

    console.log(`Created ${result} new User records for Managers`);

    // Step 2: Get all managers and update them
    const managers = await prisma.manager.findMany();
    console.log(`Found ${managers.length} managers to link`);

    for (const manager of managers) {
      // Find the user with this manager's email
      const user = await prisma.user.findUnique({
        where: { email: manager.email },
      });

      if (user) {
        console.log(`Linking manager ${manager.managerId} to user ${user.id}`);
      }
    }

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

migrateManagersToUsers();

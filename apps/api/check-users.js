const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    console.log('\n=== Checking Database State ===\n');
    
    // Check if connection works
    const admin = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      select: { id: true, email: true, role: true },
    });
    console.log('Admin user:', admin);
    
    const users = await prisma.user.findMany({
      select: { id: true, email: true, firstName: true, lastName: true, role: true },
    });
    console.log('\nAll users:', users);
    
    const managers = await prisma.manager.findMany({
      select: { id: true, managerId: true, userId: true, status: true },
    });
    console.log('\nManagers:', managers);
    
  } catch(e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
})();

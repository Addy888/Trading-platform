const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    console.log('=== Checking Database State ===\n');
    
    const managers = await prisma.manager.findMany();
    console.log(`Managers: ${managers.length}`);
    console.log(JSON.stringify(managers, null, 2));
    
    const managerUsers = await prisma.user.findMany({ where: { role: 'MANAGER' } });
    console.log(`\nManager Users: ${managerUsers.length}`);
    console.log(JSON.stringify(managerUsers, null, 2));
    
  } catch(e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
})();

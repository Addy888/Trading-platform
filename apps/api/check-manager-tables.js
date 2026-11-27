const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const { PrismaClient } = require('@prisma/client');

async function checkTables() {
  const adapter = new PrismaMariaDb({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'trading_app',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tradeing_db',
    connectionLimit: 1
  });

  const prisma = new PrismaClient({ adapter });

  try {
    // Check if managers table exists
    const tables = await prisma.$queryRaw`SHOW TABLES LIKE 'managers'`;
    console.log('✓ managers table exists:', tables.length > 0);

    // Check if manager_permissions table exists
    const permTables = await prisma.$queryRaw`SHOW TABLES LIKE 'manager_permissions'`;
    console.log('✓ manager_permissions table exists:', permTables.length > 0);

    // Check if user_manager_assignments table exists
    const assignTables = await prisma.$queryRaw`SHOW TABLES LIKE 'user_manager_assignments'`;
    console.log('✓ user_manager_assignments table exists:', assignTables.length > 0);

    // Check if manager_audit_logs table exists
    const auditTables = await prisma.$queryRaw`SHOW TABLES LIKE 'manager_audit_logs'`;
    console.log('✓ manager_audit_logs table exists:', auditTables.length > 0);

    // Check if manager_login_history table exists
    const loginTables = await prisma.$queryRaw`SHOW TABLES LIKE 'manager_login_history'`;
    console.log('✓ manager_login_history table exists:', loginTables.length > 0);

    // Count managers
    const managerCount = await prisma.manager.count();
    console.log('\nManager count:', managerCount);

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkTables();

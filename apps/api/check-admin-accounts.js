const mysql2 = require('mysql2/promise');

async function main() {
  let connection;
  try {
    connection = await mysql2.createConnection({
      host: '127.0.0.1',
      user: 'trading_app',
      password: 'TradingSecure2026!',
      database: 'tradeing_db'
    });
    
    console.log('=== Admin and Manager User Accounts ===\n');
    
    // Get all admins and managers
    const [rows] = await connection.query(
      'SELECT id, email, firstName, lastName, role, isActive FROM users WHERE role IN (?, ?)',
      ['SUPER_ADMIN', 'ADMIN']
    );
    
    console.log('Admin Accounts:');
    if (rows.length === 0) {
      console.log('No admin accounts found!\n');
    } else {
      rows.forEach(r => {
        console.log(`  - ${r.email}`);
        console.log(`    Name: ${r.firstName} ${r.lastName}`);
        console.log(`    Role: ${r.role}`);
        console.log(`    Active: ${r.isActive}`);
        console.log('');
      });
    }
    
    // Get manager users
    const [mgrs] = await connection.query(
      'SELECT u.id, u.email, u.firstName, u.lastName, u.isActive, m.managerId, m.status FROM users u JOIN managers m ON u.id = m.userId'
    );
    
    console.log('Manager Accounts:');
    if (mgrs.length === 0) {
      console.log('No manager accounts found!\n');
    } else {
      mgrs.forEach(m => {
        console.log(`  - ${m.email}`);
        console.log(`    Name: ${m.firstName} ${m.lastName}`);
        console.log(`    Manager ID: ${m.managerId}`);
        console.log(`    Manager Status: ${m.status}`);
        console.log(`    User Active: ${m.isActive}`);
        console.log('');
      });
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();

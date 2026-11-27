const mysql2 = require('mysql2/promise');

async function main() {
  let connection;
  try {
    console.log('=== Checking Manager Database State ===\n');
    
    connection = await mysql2.createConnection({
      host: '127.0.0.1',
      user: 'trading_app',
      password: 'TradingSecure2026!',
      database: 'tradeing_db'
    });
    
    // Check managers
    const [managers] = await connection.query('SELECT * FROM managers');
    console.log(`Total Manager records: ${managers.length}\n`);
    
    if (managers.length === 0) {
      console.log('No managers found in database.');
    } else {
      managers.forEach((m, i) => {
        console.log(`Manager ${i + 1}:`);
        console.log(`  - ID: ${m.id}`);
        console.log(`  - Manager ID: ${m.managerId}`);
        console.log(`  - User ID: ${m.userId}`);
        console.log(`  - Status: ${m.status}`);
        console.log(`  - Created: ${m.createdAt}`);
        console.log('');
      });
    }
    
    // Check if users exist for these managers
    if (managers.length > 0) {
      console.log('\n=== Checking User Links ===\n');
      
      for (const manager of managers) {
        const [users] = await connection.query(
          'SELECT id, email, firstName, lastName, phone FROM users WHERE id = ?',
          [manager.userId]
        );
        
        console.log(`Manager ${manager.managerId}:`);
        console.log(`  - User ID: ${manager.userId}`);
        console.log(`  - User exists: ${users.length > 0 ? 'YES' : 'NO'}`);
        if (users.length > 0) {
          console.log(`  - Email: ${users[0].email}`);
          console.log(`  - Name: ${users[0].firstName} ${users[0].lastName}`);
        }
        console.log('');
      }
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

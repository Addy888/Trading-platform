const mysql2 = require('mysql2/promise');
const bcrypt = require('bcrypt');
const { v4: uuid } = require('uuid');

async function main() {
  let connection;
  try {
    connection = await mysql2.createConnection({
      host: '127.0.0.1',
      user: 'trading_app',
      password: 'TradingSecure2026!',
      database: 'tradeing_db'
    });
    
    console.log('=== Creating Test Admin Account ===\n');
    
    const email = 'testadmin@tradeing.local';
    const password = 'TestAdmin123!';
    const firstName = 'Test';
    const lastName = 'Admin';
    
    // Check if already exists
    const [existing] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existing.length > 0) {
      console.log(`Admin account ${email} already exists.`);
      console.log(`Email: ${email}`);
      console.log(`Password: ${password}`);
      return;
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = uuid();
    
    // Create user
    await connection.query(
      'INSERT INTO users (id, email, passwordHash, firstName, lastName, role, isEmailVerified, isActive, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [userId, email, passwordHash, firstName, lastName, 'ADMIN', true, true]
    );
    
    console.log('✓ Test admin account created\n');
    console.log('Credentials:');
    console.log(`  Email: ${email}`);
    console.log(`  Password: ${password}`);
    console.log('\nUse these to login to the API');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();

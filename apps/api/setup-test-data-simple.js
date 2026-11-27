/**
 * Setup test data using mysql2
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const { v4: uuid } = require('uuid');

async function setupTestData() {
  console.log('Setting up test data...\n');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'trading_app',
    password: process.env.DB_PASSWORD || 'TradingSecure2026!',
    database: process.env.DB_NAME || 'tradeing_db',
  });

  try {
    // Check for existing admin
    const [existingAdmin] = await connection.query(
      'SELECT id, email, firstName, lastName FROM users WHERE role = ? LIMIT 1',
      ['SUPER_ADMIN']
    );

    if (existingAdmin.length > 0) {
      console.log('✓ Super Admin already exists:');
      console.log(`  Email: ${existingAdmin[0].email}`);
      console.log(`  Name: ${existingAdmin[0].firstName} ${existingAdmin[0].lastName}\n`);
    } else {
      // Create Super Admin
      const hashedPassword = await bcrypt.hash('Admin@123456', 10);
      const adminId = uuid();

      await connection.execute(
        `INSERT INTO users (id, email, passwordHash, firstName, lastName, role, isEmailVerified, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          adminId,
          'admin@tradeing.com',
          hashedPassword,
          'Super',
          'Admin',
          'SUPER_ADMIN',
          true,
          true,
        ]
      );

      console.log('✓ Super Admin created:');
      console.log(`  Email: admin@tradeing.com`);
      console.log(`  Password: Admin@123456`);
      console.log(`  ID: ${adminId}\n`);
    }

    // Create test users
    console.log('Creating test users...');
    const hashedPassword = await bcrypt.hash('User@123456', 10);

    for (let i = 1; i <= 3; i++) {
      const email = `testuser${i}@tradeing.com`;

      const [existing] = await connection.query(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [email]
      );

      if (existing.length === 0) {
        const userId = uuid();
        await connection.execute(
          `INSERT INTO users (id, email, passwordHash, firstName, lastName, role, isEmailVerified, isActive, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            userId,
            email,
            hashedPassword,
            'Test',
            `User${i}`,
            'USER',
            true,
            true,
          ]
        );

        console.log(`✓ Test User ${i} created: ${email}`);
      } else {
        console.log(`✓ Test User ${i} already exists: ${email}`);
      }
    }

    console.log('\n✓ Test data setup complete!\n');
    console.log('You can now login with:');
    console.log('  Email: admin@tradeing.com');
    console.log('  Password: Admin@123456\n');
    console.log('Test users (password: User@123456):');
    console.log('  - testuser1@tradeing.com');
    console.log('  - testuser2@tradeing.com');
    console.log('  - testuser3@tradeing.com\n');

  } catch (error) {
    console.error('Error setting up test data:', error.message);
  } finally {
    await connection.end();
  }
}

setupTestData();

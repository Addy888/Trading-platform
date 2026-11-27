const mysql2 = require('mysql2/promise');

async function main() {
  let connection;
  try {
    console.log('=== Cleaning Up Orphaned Managers ===\n');
    
    connection = await mysql2.createConnection({
      host: '127.0.0.1',
      user: 'trading_app',
      password: 'TradingSecure2026!',
      database: 'tradeing_db'
    });
    
    // Find orphaned managers (userId is null)
    const [orphaned] = await connection.query(
      'SELECT id, managerId FROM managers WHERE userId IS NULL'
    );
    
    console.log(`Found ${orphaned.length} orphaned managers:\n`);
    
    for (const mgr of orphaned) {
      console.log(`  - ${mgr.managerId} (ID: ${mgr.id})`);
    }
    
    if (orphaned.length === 0) {
      console.log('No orphaned managers to clean up.');
      return;
    }
    
    // Check if any are referenced
    for (const mgr of orphaned) {
      // Check permissions
      const [perms] = await connection.query(
        'SELECT COUNT(*) as count FROM manager_permissions WHERE managerId = ?',
        [mgr.id]
      );
      
      // Check assignments
      const [assigns] = await connection.query(
        'SELECT COUNT(*) as count FROM user_manager_assignments WHERE managerId = ?',
        [mgr.id]
      );
      
      // Check audit logs
      const [audits] = await connection.query(
        'SELECT COUNT(*) as count FROM manager_audit_logs WHERE managerId = ?',
        [mgr.id]
      );
      
      // Check login history
      const [logins] = await connection.query(
        'SELECT COUNT(*) as count FROM manager_login_history WHERE managerId = ?',
        [mgr.id]
      );
      
      console.log(`\n${mgr.managerId}:`);
      console.log(`  - Permissions: ${perms[0].count}`);
      console.log(`  - Assignments: ${assigns[0].count}`);
      console.log(`  - Audit logs: ${audits[0].count}`);
      console.log(`  - Login history: ${logins[0].count}`);
    }
    
    console.log('\n=== Action Required ===');
    console.log('These orphaned managers cannot authenticate or be used.');
    console.log('They should be deleted along with their associated records.');
    console.log('\nTo delete them, run:');
    console.log('DELETE FROM managers WHERE userId IS NULL;');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();

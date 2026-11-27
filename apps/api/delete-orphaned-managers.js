const mysql2 = require('mysql2/promise');

async function main() {
  let connection;
  try {
    console.log('=== Deleting Orphaned Managers (Safe Migration) ===\n');
    
    connection = await mysql2.createConnection({
      host: '127.0.0.1',
      user: 'trading_app',
      password: 'TradingSecure2026!',
      database: 'tradeing_db'
    });
    
    // Get orphaned manager IDs
    const [orphaned] = await connection.query(
      'SELECT id, managerId FROM managers WHERE userId IS NULL'
    );
    
    console.log(`Found ${orphaned.length} orphaned managers to delete.\n`);
    
    if (orphaned.length === 0) {
      console.log('No orphaned managers to delete.');
      return;
    }
    
    // Start transaction
    await connection.beginTransaction();
    
    try {
      for (const mgr of orphaned) {
        console.log(`Deleting ${mgr.managerId}...`);
        
        // Delete in order: child tables first, then parent
        await connection.query(
          'DELETE FROM manager_login_history WHERE managerId = ?',
          [mgr.id]
        );
        
        await connection.query(
          'DELETE FROM manager_audit_logs WHERE managerId = ?',
          [mgr.id]
        );
        
        await connection.query(
          'DELETE FROM manager_permissions WHERE managerId = ?',
          [mgr.id]
        );
        
        await connection.query(
          'DELETE FROM user_manager_assignments WHERE managerId = ?',
          [mgr.id]
        );
        
        await connection.query(
          'DELETE FROM managers WHERE id = ?',
          [mgr.id]
        );
        
        console.log(`  ✓ Deleted ${mgr.managerId}`);
      }
      
      await connection.commit();
      console.log(`\n✓ Successfully deleted ${orphaned.length} orphaned managers.`);
      
    } catch (error) {
      await connection.rollback();
      throw error;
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

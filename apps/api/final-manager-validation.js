const http = require('http');
const mysql2 = require('mysql2/promise');

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (token) options.headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          body: data ? JSON.parse(data) : null,
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║   MANAGER PANEL - FINAL VALIDATION TEST SUITE          ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  let dbConnection;
  let apiToken;
  let results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  try {
    // 1. Database Verification
    console.log('═══ PHASE 1: DATABASE STATE ═══\n');

    dbConnection = await mysql2.createConnection({
      host: '127.0.0.1',
      user: 'trading_app',
      password: 'TradingSecure2026!',
      database: 'tradeing_db'
    });

    const [managers] = await dbConnection.query('SELECT COUNT(*) as count FROM managers');
    const managerCount = managers[0].count;
    
    const [orphaned] = await dbConnection.query('SELECT COUNT(*) as count FROM managers WHERE userId IS NULL');
    const orphanedCount = orphaned[0].count;

    console.log(`✓ Manager records in DB: ${managerCount}`);
    console.log(`✓ Orphaned managers: ${orphanedCount}`);
    
    if (orphanedCount === 0) {
      console.log('✓ No orphaned managers (GOOD)\n');
      results.passed++;
      results.tests.push({ name: 'No orphaned managers', status: 'PASS' });
    } else {
      console.log(`✗ Found ${orphanedCount} orphaned managers (BAD)\n`);
      results.failed++;
      results.tests.push({ name: 'No orphaned managers', status: 'FAIL' });
    }

    // 2. API Authentication
    console.log('═══ PHASE 2: AUTHENTICATION ═══\n');

    console.log('Testing admin login...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'testadmin@tradeing.local',
      password: 'TestAdmin123!'
    });

    if (loginRes.status === 200 || loginRes.status === 201 && loginRes.body.accessToken) {
      console.log('✓ Admin login successful');
      apiToken = loginRes.body.accessToken;
      results.passed++;
      results.tests.push({ name: 'Admin login', status: 'PASS' });
    } else {
      console.log(`✗ Admin login failed (${loginRes.status})\n`);
      results.failed++;
      results.tests.push({ name: 'Admin login', status: 'FAIL' });
      throw new Error('Cannot continue without auth');
    }

    console.log(`✓ JWT Token: ${apiToken.substring(0, 30)}...\n`);

    // 3. Manager API Endpoints
    console.log('═══ PHASE 3: MANAGER API ENDPOINTS ═══\n');

    // 3.1 GET /api/managers
    console.log('Test 1: GET /api/managers');
    const listRes = await request('GET', '/api/managers', null, apiToken);
    
    if (listRes.status === 200 && listRes.body.data && Array.isArray(listRes.body.data)) {
      console.log(`✓ Status: ${listRes.status}`);
      console.log(`✓ Manager count: ${listRes.body.data.length}`);
      console.log(`✓ Pagination: page ${listRes.body.pagination.page}, total ${listRes.body.pagination.total}\n`);
      results.passed++;
      results.tests.push({ name: 'GET /api/managers', status: 'PASS' });
    } else {
      console.log(`✗ Failed: ${listRes.status}`);
      console.log(`Response: ${JSON.stringify(listRes.body)}\n`);
      results.failed++;
      results.tests.push({ name: 'GET /api/managers', status: 'FAIL' });
    }

    // 3.2 Check if manager data is correct
    if (listRes.body.data && listRes.body.data.length > 0) {
      console.log('Test 2: Manager Data Structure');
      const mgr = listRes.body.data[0];
      const hasRequiredFields = mgr.id && mgr.managerId && mgr.email && mgr.firstName && mgr.lastName && mgr.status;
      
      if (hasRequiredFields) {
        console.log(`✓ Manager ID: ${mgr.managerId}`);
        console.log(`✓ Email: ${mgr.email}`);
        console.log(`✓ Name: ${mgr.firstName} ${mgr.lastName}`);
        console.log(`✓ Status: ${mgr.status}`);
        console.log(`✓ Has all required fields\n`);
        results.passed++;
        results.tests.push({ name: 'Manager data structure', status: 'PASS' });
      } else {
        console.log('✗ Missing required fields\n');
        results.failed++;
        results.tests.push({ name: 'Manager data structure', status: 'FAIL' });
      }

      // 3.3 GET specific manager
      console.log('Test 3: GET /api/managers/:id');
      const detailRes = await request('GET', `/api/managers/${mgr.id}`, null, apiToken);
      
      if (detailRes.status === 200 && detailRes.body.email) {
        console.log(`✓ Status: ${detailRes.status}`);
        console.log(`✓ Manager: ${detailRes.body.managerId}\n`);
        results.passed++;
        results.tests.push({ name: 'GET /api/managers/:id', status: 'PASS' });
      } else {
        console.log(`✗ Failed: ${detailRes.status}\n`);
        results.failed++;
        results.tests.push({ name: 'GET /api/managers/:id', status: 'FAIL' });
      }
    }

    // 3.4 Test pagination
    console.log('Test 4: Pagination');
    const pageRes = await request('GET', '/api/managers?page=1&limit=5', null, apiToken);
    
    if (pageRes.status === 200 && pageRes.body.pagination) {
      console.log(`✓ Status: ${pageRes.status}`);
      console.log(`✓ Records: ${pageRes.body.data.length}`);
      console.log(`✓ Pagination valid: page=${pageRes.body.pagination.page}, limit=${pageRes.body.pagination.limit}\n`);
      results.passed++;
      results.tests.push({ name: 'Pagination', status: 'PASS' });
    } else {
      console.log(`✗ Failed: ${pageRes.status}\n`);
      results.failed++;
      results.tests.push({ name: 'Pagination', status: 'FAIL' });
    }

    // 3.5 Test search
    console.log('Test 5: Search');
    const searchRes = await request('GET', '/api/managers?search=MGR', null, apiToken);
    
    if (searchRes.status === 200) {
      console.log(`✓ Status: ${searchRes.status}`);
      console.log(`✓ Search results: ${searchRes.body.data.length}\n`);
      results.passed++;
      results.tests.push({ name: 'Search', status: 'PASS' });
    } else {
      console.log(`✗ Failed: ${searchRes.status}\n`);
      results.failed++;
      results.tests.push({ name: 'Search', status: 'FAIL' });
    }

    // 4. Authorization
    console.log('═══ PHASE 4: AUTHORIZATION ═══\n');

    console.log('Test 6: Unauthenticated request rejection');
    const noAuthRes = await request('GET', '/api/managers');
    
    if (noAuthRes.status === 401) {
      console.log(`✓ Status: ${noAuthRes.status} (Unauthorized)\n`);
      results.passed++;
      results.tests.push({ name: 'Unauthenticated rejection', status: 'PASS' });
    } else {
      console.log(`✗ Expected 401, got ${noAuthRes.status}\n`);
      results.failed++;
      results.tests.push({ name: 'Unauthenticated rejection', status: 'FAIL' });
    }

    // 5. No null errors
    console.log('═══ PHASE 5: ERROR HANDLING ═══\n');

    console.log('Test 7: No null reference errors in list');
    if (listRes.status === 200 && listRes.body.data) {
      const hasNullEmail = listRes.body.data.some(m => m.email === null);
      
      if (!hasNullEmail) {
        console.log('✓ All managers have email\n');
        results.passed++;
        results.tests.push({ name: 'No null emails', status: 'PASS' });
      } else {
        console.log('✗ Found null emails\n');
        results.failed++;
        results.tests.push({ name: 'No null emails', status: 'FAIL' });
      }
    }

    // 6. Summary
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                        ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    results.tests.forEach(test => {
      const icon = test.status === 'PASS' ? '✓' : '✗';
      const color = test.status === 'PASS' ? '\x1b[32m' : '\x1b[31m';
      const reset = '\x1b[0m';
      console.log(`${color}${icon} ${test.name}: ${test.status}${reset}`);
    });

    console.log(`\n${results.passed} PASSED, ${results.failed} FAILED\n`);

    if (results.failed === 0) {
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log('║           ✓ ALL TESTS PASSED - READY FOR PROD         ║');
      console.log('╚════════════════════════════════════════════════════════╝\n');
    } else {
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log('║          ✗ SOME TESTS FAILED - REVIEW ABOVE           ║');
      console.log('╚════════════════════════════════════════════════════════╝\n');
      process.exit(1);
    }

  } catch (error) {
    console.error(`\n✗ Test error: ${error.message}`);
    if (error.code === 'ECONNREFUSED') {
      console.error('API not running. Start with: npm run start:dev');
    }
    process.exit(1);
  } finally {
    if (dbConnection) {
      await dbConnection.end();
    }
  }
}

main();

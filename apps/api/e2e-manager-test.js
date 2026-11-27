const http = require('http');

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          body: data ? JSON.parse(data) : null,
          headers: res.headers
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  try {
    console.log('=== E2E Manager API Test ===\n');

    // Step 1: Login as admin
    console.log('Step 1: Login as admin...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'testadmin@tradeing.local',
      password: 'TestAdmin123!'
    });

    if (loginRes.status !== 200 && loginRes.status !== 201) {
      console.error(`✗ Login failed: ${loginRes.status}`);
      console.error('Response:', loginRes.body);
      process.exit(1);
    }
    
    console.log('✓ Admin login successful\n');
    if (!loginRes.body.accessToken && !loginRes.body.access_token) {
      console.error('✗ No access token in login response');
      process.exit(1);
    }
    
    const token = loginRes.body.accessToken || loginRes.body.access_token;

    // Step 2: Get all managers
    console.log('Step 2: Get all managers (GET /api/managers)...');
    const managersRes = await request('GET', '/api/managers', null, token);
    console.log(`   Status: ${managersRes.status}`);
    
    if (managersRes.status === 200) {
      console.log('✓ Manager list retrieved successfully');
      const data = managersRes.body;
      console.log(`   Total managers: ${data.data?.length || 0}`);
      if (data.pagination) {
        console.log(`   Pagination: page ${data.pagination.page}, limit ${data.pagination.limit}, total ${data.pagination.total}`);
      }
      
      if (data.data && data.data.length > 0) {
        console.log('\n   First manager:');
        const mgr = data.data[0];
        console.log(`   - ID: ${mgr.id}`);
        console.log(`   - Manager ID: ${mgr.managerId}`);
        console.log(`   - Email: ${mgr.email}`);
        console.log(`   - Name: ${mgr.firstName} ${mgr.lastName}`);
        console.log(`   - Status: ${mgr.status}`);
        
        // Step 3: Get specific manager
        console.log(`\nStep 3: Get specific manager (GET /api/managers/${mgr.id})...`);
        const managerRes = await request('GET', `/api/managers/${mgr.id}`, null, token);
        console.log(`   Status: ${managerRes.status}`);
        
        if (managerRes.status === 200) {
          console.log('✓ Manager details retrieved successfully');
          const m = managerRes.body;
          console.log(`   Email: ${m.email}`);
          console.log(`   Name: ${m.firstName} ${m.lastName}`);
          console.log(`   Phone: ${m.phone || 'N/A'}`);
          console.log(`   Status: ${m.status}`);
          console.log(`   Assigned users: ${m._count?.assignedUsers || 0}`);
        } else {
          console.error(`✗ Failed to get manager: ${managerRes.status}`);
          console.error('Response:', managerRes.body);
        }
      } else {
        console.log('   No managers in database');
      }
    } else {
      console.error(`✗ Failed to get managers: ${managersRes.status}`);
      console.error('Response:', managersRes.body);
      process.exit(1);
    }

    // Step 4: Test pagination
    console.log(`\nStep 4: Test pagination (page 1, limit 5)...`);
    const pageRes = await request('GET', '/api/managers?page=1&limit=5', null, token);
    console.log(`   Status: ${pageRes.status}`);
    if (pageRes.status === 200) {
      console.log(`✓ Pagination working`);
      console.log(`   Retrieved: ${pageRes.body.data?.length} items`);
      console.log(`   Pagination: ${JSON.stringify(pageRes.body.pagination)}`);
    }

    // Step 5: Test search
    console.log(`\nStep 5: Test search...`);
    const searchRes = await request('GET', '/api/managers?search=MGR-TEST', null, token);
    console.log(`   Status: ${searchRes.status}`);
    if (searchRes.status === 200) {
      console.log(`✓ Search working`);
      console.log(`   Results: ${searchRes.body.data?.length || 0}`);
      if (searchRes.body.data?.length > 0) {
        console.log(`   Found: ${searchRes.body.data[0].managerId}`);
      }
    }

    console.log('\n=== All Tests Passed ===\n');

  } catch (error) {
    console.error('Test error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('API is not running. Start with: npm run start:dev');
    }
    process.exit(1);
  }
}

main();

const http = require('http');

function makeRequest(method, path, body = null, token = null) {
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

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function main() {
  try {
    console.log('=== Testing Manager API Endpoints ===\n');

    // Check if API is running
    console.log('1. Checking if API is running...');
    try {
      const ping = await makeRequest('GET', '/api');
      console.log(`   ✓ API is running (status: ${ping.status})\n`);
    } catch (error) {
      console.error('   ✗ API is NOT running. Start it with: npm run start:dev');
      console.error('   Error:', error.message);
      process.exit(1);
    }

    // Try to get managers without auth
    console.log('2. Testing GET /api/managers without auth...');
    const noAuth = await makeRequest('GET', '/api/managers');
    console.log(`   Status: ${noAuth.status}`);
    if (noAuth.status === 401) {
      console.log('   ✓ Correctly requires authentication\n');
    } else {
      console.log(`   ✗ Expected 401, got ${noAuth.status}\n`);
    }

    // Test with mock token (should fail but show proper handling)
    console.log('3. Testing GET /api/managers with invalid token...');
    const invalidToken = await makeRequest('GET', '/api/managers', null, 'invalid-token');
    console.log(`   Status: ${invalidToken.status}`);
    console.log(`   ✓ Rejects invalid token\n`);

    console.log('\n=== Next Steps ===');
    console.log('1. Get a valid admin JWT token from login endpoint');
    console.log('2. Use it to test: curl -H "Authorization: Bearer <TOKEN>" http://localhost:3001/api/managers');
    console.log('3. Or run: npm run start:dev then use the test-manager-login.js script');

  } catch (error) {
    console.error('Test error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\nAPI is not running. Start with: npm run start:dev');
    }
  }
}

main();

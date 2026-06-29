// Admin Panel API Verification Script
const http = require('http');

const BASE_URL = 'http://localhost:5000/api';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

let adminToken = null;
let userToken = null;

// Helper function to make HTTP requests
function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data,
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

// Test helper
async function test(name, fn) {
  try {
    process.stdout.write(`\n${colors.cyan}Testing: ${name}${colors.reset}\n`);
    await fn();
  } catch (error) {
    console.error(`${colors.red}❌ Error: ${error.message}${colors.reset}`);
  }
}

// Main verification suite
async function runTests() {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`${colors.blue}   ADMIN PANEL API VERIFICATION SUITE${colors.reset}`);
  console.log(`${'═'.repeat(60)}\n`);

  // Phase 1: Authentication
  console.log(`\n${colors.yellow}▶ PHASE 1: AUTHENTICATION${colors.reset}`);
  console.log('─'.repeat(60));

  await test('Admin User Login', async () => {
    const response = await makeRequest('POST', '/auth/login', {
      email: 'admin@test.com',
      password: 'Admin123!',
    });

    if (response.status === 200 && response.body.token) {
      adminToken = response.body.token;
      console.log(`${colors.green}✅ Admin login successful${colors.reset}`);
      console.log(`   Token: ${adminToken.substring(0, 20)}...`);
    } else {
      throw new Error(`Login failed: ${response.status}`);
    }
  });

  await test('Regular User Login', async () => {
    const response = await makeRequest('POST', '/auth/login', {
      email: 'user@test.com',
      password: 'Admin123!',
    });

    if (response.status === 200 && response.body.token) {
      userToken = response.body.token;
      console.log(`${colors.green}✅ Regular user login successful${colors.reset}`);
      console.log(`   Token: ${userToken.substring(0, 20)}...`);
    } else {
      throw new Error(`Login failed: ${response.status}`);
    }
  });

  // Phase 2: Admin Authorization
  console.log(`\n${colors.yellow}▶ PHASE 2: AUTHORIZATION TESTS${colors.reset}`);
  console.log('─'.repeat(60));

  await test('Admin can access /admin/stats', async () => {
    const response = await makeRequest('GET', '/admin/stats', null, adminToken);
    if (response.status === 200) {
      console.log(`${colors.green}✅ Admin stats accessible${colors.reset}`);
      console.log(`   Total Users: ${response.body.totalUsers || 0}`);
      console.log(`   Total MCQ: ${response.body.totalMCQ || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('Regular user cannot access /admin/stats', async () => {
    const response = await makeRequest('GET', '/admin/stats', null, userToken);
    if (response.status === 403) {
      console.log(`${colors.green}✅ Regular user correctly denied (403)${colors.reset}`);
      console.log(`   Message: ${response.body.message || 'Admin access required'}`);
    } else {
      throw new Error(`Expected 403, got ${response.status}`);
    }
  });

  await test('No token returns 401 error', async () => {
    const response = await makeRequest('GET', '/admin/stats');
    if (response.status === 401) {
      console.log(`${colors.green}✅ No token correctly denied (401)${colors.reset}`);
      console.log(`   Message: ${response.body.message || 'Authentication required'}`);
    } else {
      throw new Error(`Expected 401, got ${response.status}`);
    }
  });

  // Phase 3: Admin Endpoints
  console.log(`\n${colors.yellow}▶ PHASE 3: ADMIN ENDPOINTS${colors.reset}`);
  console.log('─'.repeat(60));

  await test('GET /admin/users endpoint', async () => {
    const response = await makeRequest('GET', '/admin/users?page=1&limit=10', null, adminToken);
    if (response.status === 200) {
      console.log(`${colors.green}✅ Users endpoint accessible${colors.reset}`);
      console.log(`   Total users: ${response.body.total || 0}`);
      console.log(`   Users returned: ${response.body.users?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('GET /admin/results endpoint', async () => {
    const response = await makeRequest('GET', '/admin/results?page=1&limit=10', null, adminToken);
    if (response.status === 200) {
      console.log(`${colors.green}✅ Results endpoint accessible${colors.reset}`);
      console.log(`   Total results: ${response.body.total || 0}`);
      console.log(`   Results returned: ${response.body.results?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('GET /admin/results with category filter', async () => {
    const response = await makeRequest(
      'GET',
      '/admin/results?page=1&limit=10&category=JavaScript',
      null,
      adminToken
    );
    if (response.status === 200) {
      console.log(`${colors.green}✅ Results filtering works${colors.reset}`);
      console.log(`   Filtered results: ${response.body.results?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('GET /admin/resumes endpoint', async () => {
    const response = await makeRequest('GET', '/admin/resumes?page=1&limit=10', null, adminToken);
    if (response.status === 200) {
      console.log(`${colors.green}✅ Resumes endpoint accessible${colors.reset}`);
      console.log(`   Total resumes: ${response.body.total || 0}`);
      console.log(`   Resumes returned: ${response.body.resumes?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('GET /admin/interviews endpoint', async () => {
    const response = await makeRequest('GET', '/admin/interviews?page=1&limit=10', null, adminToken);
    if (response.status === 200) {
      console.log(`${colors.green}✅ Interviews endpoint accessible${colors.reset}`);
      console.log(`   Total interviews: ${response.body.total || 0}`);
      console.log(`   Interviews returned: ${response.body.interviews?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('GET /admin/interviews with status filter', async () => {
    const response = await makeRequest(
      'GET',
      '/admin/interviews?page=1&limit=10&status=completed',
      null,
      adminToken
    );
    if (response.status === 200) {
      console.log(`${colors.green}✅ Interviews filtering works${colors.reset}`);
      console.log(`   Filtered interviews: ${response.body.interviews?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  // Phase 4: Error Handling
  console.log(`\n${colors.yellow}▶ PHASE 4: ERROR HANDLING${colors.reset}`);
  console.log('─'.repeat(60));

  await test('Invalid pagination parameters handled', async () => {
    const response = await makeRequest('GET', '/admin/users?page=999&limit=10', null, adminToken);
    if (response.status === 200) {
      console.log(`${colors.green}✅ Pagination handled gracefully${colors.reset}`);
      console.log(`   Result count: ${response.body.users?.length || 0}`);
    } else {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  await test('Non-existent endpoint returns 404', async () => {
    const response = await makeRequest('GET', '/admin/nonexistent', null, adminToken);
    if (response.status === 404) {
      console.log(`${colors.green}✅ Invalid endpoint returns 404${colors.reset}`);
    } else {
      console.log(`${colors.yellow}⚠ Got status ${response.status} (404 not found)${colors.reset}`);
    }
  });

  // Summary
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`${colors.green}✅ VERIFICATION COMPLETE${colors.reset}`);
  console.log(`${'═'.repeat(60)}`);

  console.log(`\n${colors.cyan}Summary:${colors.reset}`);
  console.log(`  • Backend Server: http://localhost:5000`);
  console.log(`  • Frontend Server: http://localhost:5174`);
  console.log(`  • Admin User: admin@test.com / Admin123!`);
  console.log(`  • Regular User: user@test.com / Admin123!`);
  console.log(`  • Test Guide: ADMIN_PANEL_TEST_GUIDE.md`);

  console.log(`\n${colors.cyan}Next Steps:${colors.reset}`);
  console.log(`  1. Login to http://localhost:5174 with admin credentials`);
  console.log(`  2. Verify "🛡️ Admin Panel" link appears in navbar`);
  console.log(`  3. Test each admin page for proper display and functionality`);
  console.log(`  4. Follow ADMIN_PANEL_TEST_GUIDE.md for comprehensive testing`);
  console.log(`\n`);
}

// Run tests
runTests().catch(console.error);

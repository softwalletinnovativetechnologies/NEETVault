const http = require('http');

function testEndpoint(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:8004${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

async function run() {
  console.log('Testing public/student PYQ endpoint...');
  const res = await testEndpoint('/api/v1/questions/pyq?subject=Biology&examCode=NEET_UG&limit=10');
  console.log('API Status:', res.status);
  console.log('API Response body:', JSON.stringify(res.body, null, 2).substring(0, 500));
  process.exit(0);
}

run();

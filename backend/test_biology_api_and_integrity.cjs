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
  console.log('Testing backend API endpoints for Biology PYQs...');
  const res = await testEndpoint('/api/v1/questions/pyq?subject=Biology&examCode=NEET_UG&limit=10');
  console.log('API Status:', res.status);
  console.log('API Response success:', res.body.success);
  console.log('API Response totalCount / total:', res.body.data?.total || res.body.data?.totalCount || res.body.total);
  console.log('API Response questions count:', res.body.data?.questions?.length || res.body.data?.length);
  process.exit(0);
}

run();

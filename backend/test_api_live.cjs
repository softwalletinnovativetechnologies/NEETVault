const http = require('http');

function testEndpoint(path) {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:3000/api/v1/current-affairs${path}`, (res) => {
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

async function runTests() {
    console.log('=== 1. Testing GET /api/v1/current-affairs/categories ===');
    const catRes = await testEndpoint('/categories');
    console.log('Status:', catRes.status);
    console.log('Body:', JSON.stringify(catRes.body, null, 2));

    console.log('\n=== 2. Testing GET /api/v1/current-affairs?category=National%20Affairs ===');
    const natRes = await testEndpoint('?category=National%20Affairs');
    console.log('Status:', natRes.status);
    console.log('Articles count:', natRes.body.data && natRes.body.data.articles ? natRes.body.data.articles.length : 'N/A');
    console.log('Pagination total:', natRes.body.data && natRes.body.data.pagination ? natRes.body.data.pagination.total : 'N/A');
    if (natRes.body.data && natRes.body.data.articles && natRes.body.data.articles.length > 0) {
        console.log('Sample Article Title:', natRes.body.data.articles[0].title);
        console.log('Sample Article Category:', natRes.body.data.articles[0].category);
    }

    console.log('\n=== 3. Testing GET /api/v1/current-affairs?category=Economy ===');
    const ecoRes = await testEndpoint('?category=Economy');
    console.log('Status:', ecoRes.status);
    console.log('Articles count:', ecoRes.body.data && ecoRes.body.data.articles ? ecoRes.body.data.articles.length : 'N/A');
    console.log('Pagination total:', ecoRes.body.data && ecoRes.body.data.pagination ? ecoRes.body.data.pagination.total : 'N/A');
    if (ecoRes.body.data && ecoRes.body.data.articles && ecoRes.body.data.articles.length > 0) {
        console.log('Sample Article Title:', ecoRes.body.data.articles[0].title);
        console.log('Sample Article Category:', ecoRes.body.data.articles[0].category);
    }
}

runTests();

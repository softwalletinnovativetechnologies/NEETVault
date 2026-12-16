import http from 'http';

http.get('http://localhost:8004/api/v1/upsc/pyq?subject=Geography', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Status code:', res.statusCode);
    try {
      const json = JSON.parse(data);
      console.log('Response success:', json.success);
      console.log('Total questions returned:', json.data ? json.data.length : 'N/A');
    } catch (e) {
      console.log('Raw response:', data.substring(0, 200));
    }
  });
}).on('error', err => {
  console.error('Error hitting API:', err.message);
});

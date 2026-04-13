const http = require('http');
const fs = require('fs');
const log = (msg) => fs.appendFileSync('api_test.txt', msg + '\n');

function testEndpoint(message, label) {
  return new Promise((resolve) => {
    const body = JSON.stringify({ message });
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/chat',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        log(`\n=== TEST: ${label} ===`);
        log(`Status: ${res.statusCode}`);
        try {
          const parsed = JSON.parse(data);
          log(`Response: ${JSON.stringify(parsed, null, 2)}`);
        } catch (e) {
          log(`Response (Raw): ${data}`);
        }
        resolve();
      });
    });
    req.on('error', (e) => {
      log(`\n=== TEST: ${label} ===`);
      log(`ERROR: ${e.message}`);
      resolve();
    });
    req.setTimeout(30000, () => {
      log(`\n=== TEST: ${label} ===`);
      log('TIMEOUT after 30s');
      req.destroy();
      resolve();
    });
    req.write(body);
    req.end();
  });
}

(async () => {
  log('=== API TEST START ===');
  log(new Date().toISOString());
  await testEndpoint('tell me about aspirin', 'Drug Query');
  await testEndpoint('find research papers on antibiotics', 'Research Query');
  await testEndpoint('what is pharmacokinetics?', 'General Query');
  log('\n=== ALL TESTS DONE ===');
})();

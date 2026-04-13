const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

const server = spawn('node', ['server.js'], { stdio: 'pipe' });
const logFile = fs.createWriteStream('integration_test.log');

server.stdout.pipe(logFile);
server.stderr.pipe(logFile);

console.log('--- Starting Integration Test ---');

server.stdout.on('data', (data) => {
  const output = data.toString();
  console.log('SERVER:', output.trim());
  if (output.includes('Capsy backend running')) {
    console.log('✅ Server is UP. Running tests...');
    runTests();
  }
});

function runTests() {
  const testData = JSON.stringify({ message: "tell me about aspirin" });
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/chat',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': testData.length
    }
  };

  const req = http.request(options, (res) => {
    let responseBody = '';
    res.on('data', chunk => responseBody += chunk);
    res.on('end', () => {
      console.log('--- TEST RESULT ---');
      console.log('Status Code:', res.statusCode);
      console.log('Body:', responseBody);
      console.log('--- END TEST ---');
      server.kill();
      process.exit(res.statusCode === 200 ? 0 : 1);
    });
  });

  req.on('error', (e) => {
    console.error('❌ Test failed:', e.message);
    server.kill();
    process.exit(1);
  });

  req.write(testData);
  req.end();
}

setTimeout(() => {
  console.log('❌ Timeout reached. Server might not have started.');
  server.kill();
  process.exit(1);
}, 20000);

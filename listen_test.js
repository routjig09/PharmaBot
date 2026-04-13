const fs = require('fs');
const log = (msg) => fs.appendFileSync('listen_test.txt', msg + '\n');

log('--- Listen test start ---');

const express = require('express');
const app = express();
require('dotenv').config();

log('PORT env: ' + (process.env.PORT || '3000 (default)'));

const server = app.listen(3000, () => {
  log('✅ app.listen SUCCESS - server is running on 3000');
  log('Closing test server...');
  server.close(() => {
    log('Server closed.');
  });
});

server.on('error', (err) => {
  log('❌ app.listen ERROR: ' + err.message);
  log('Code: ' + err.code);
});

setTimeout(() => {
  log('Timeout reached - exiting');
  process.exit(0);
}, 5000);

const { spawn } = require('child_process');
const fs = require('fs');

const logStream = fs.createWriteStream('server_runtime.log', { flags: 'a' });

logStream.write(`\n--- STARTING SERVER AT ${new Date().toISOString()} ---\n`);

const server = spawn('node', ['server.js'], {
  stdio: 'pipe',
  env: process.env
});

server.stdout.on('data', (data) => {
  const msg = `[STDOUT] ${data.toString()}`;
  logStream.write(msg);
  process.stdout.write(msg);
});

server.stderr.on('data', (data) => {
  const msg = `[STDERR] ${data.toString()}`;
  logStream.write(msg);
  process.stderr.write(msg);
});

server.on('close', (code) => {
  logStream.write(`\n--- SERVER EXITED WITH CODE ${code} ---\n`);
});

// Keep this wrapper alive
setInterval(() => {}, 60000);

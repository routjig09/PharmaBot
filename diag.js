const fs = require('fs');
const log = (msg) => fs.appendFileSync('diag.txt', msg + '\n');

log('=== START ===');

try { require('express'); log('✅ express OK'); } catch(e) { log('❌ express: ' + e.message); }
try { require('cors'); log('✅ cors OK'); } catch(e) { log('❌ cors: ' + e.message); }
try { require('dotenv'); log('✅ dotenv OK'); } catch(e) { log('❌ dotenv: ' + e.message); }
try { require('@google/generative-ai'); log('✅ @google/generative-ai OK'); } catch(e) { log('❌ @google/generative-ai: ' + e.message); }
try { require('axios'); log('✅ axios OK'); } catch(e) { log('❌ axios: ' + e.message); }
try { require('./routes/drug'); log('✅ routes/drug OK'); } catch(e) { log('❌ routes/drug: ' + e.message); }
try { require('./routes/papers'); log('✅ routes/papers OK'); } catch(e) { log('❌ routes/papers: ' + e.message); }
try { require('./routes/books'); log('✅ routes/books OK'); } catch(e) { log('❌ routes/books: ' + e.message); }
try { require('./routes/jobs'); log('✅ routes/jobs OK'); } catch(e) { log('❌ routes/jobs: ' + e.message); }

log('--- Loading server.js ---');
try {
  require('./server.js');
  log('✅ server.js loaded OK');
} catch(e) {
  log('❌ server.js FAILED: ' + e.message);
  log(e.stack);
}

log('=== END ===');

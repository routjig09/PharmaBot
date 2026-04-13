require('dotenv').config();
const axios = require('axios');

async function checkKey() {
  const key = process.env.GEMINI_API_KEY;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    console.log(`Checking key: ${key.substring(0, 5)}...`);
    const res = await axios.get(url);
    console.log('--- AVAILABLE MODELS ---');
    res.data.models.forEach(m => console.log(m.name));
  } catch (err) {
    console.error('❌ KEY CHECK FAILED');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('Error:', err.message);
    }
  }
}

checkKey();

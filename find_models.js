require('dotenv').config();
const axios = require('axios');
const fs = require('fs');

async function findModels() {
  const key = process.env.GEMINI_API_KEY;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    const res = await axios.get(url);
    const models = res.data.models.map(m => m.name);
    fs.writeFileSync('models_list.json', JSON.stringify(models, null, 2), 'utf8');
    console.log('✅ Models written to models_list.json');
  } catch (err) {
    const errorMsg = err.response ? JSON.stringify(err.response.data) : err.message;
    fs.writeFileSync('models_list.json', JSON.stringify({ error: errorMsg }, null, 2), 'utf8');
    console.log('❌ Failed to write models');
  }
}

findModels();

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const result = await genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }).listModels();
    // Wait, listModels is not on the model object, it's usually on a different client or just a different way.
    // In @google/generative-ai, it's not directly exposed like that in the simple SDK usually.
    // Let's try to just test with 'gemini-1.5-flash' and see if it works with 'gemini-1.5-flash' or 'gemini-1.5-flash-latest'.
    console.log('Testing with gemini-2.0-flash-exp...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const res = await model.generateContent('hi');
    console.log(res.response.text());
  } catch (err) {
    console.error('Error:', err.message);
  }
}

listModels();

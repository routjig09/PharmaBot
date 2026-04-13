require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    console.log('Testing classification...');
    const classifyPrompt = 'Classify: tell me about aspirin. Categories: drug, other. Reply with only one word.';
    const result = await model.generateContent(classifyPrompt);
    console.log('Result text:', result.response.text());
  } catch (err) {
    console.error('Gemini Error:', err);
  }
}

testGemini();

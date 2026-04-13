const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Global Error Handlers
process.on('uncaughtException', (err) => {
  console.error('🔥 UNCAUGHT EXCEPTION:', err.message);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🔥 UNHANDLED REJECTION:', reason);
});

// Initialize Gemini
let model;
try {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // Using gemini-flash-latest which is confirmed available for this key
  model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  console.log('✨ Gemini SDK initialized (gemini-2.0-flash)');
} catch (err) {
  console.error('❌ Failed to initialize Gemini SDK:', err.message);
}

// Import route handlers
const drugRoute = require('./routes/drug');
const papersRoute = require('./routes/papers');
const booksRoute = require('./routes/books');
const jobsRoute = require('./routes/jobs');


// ✅ MAIN CHAT ENDPOINT - Gemini decides which API to call
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'No message provided' });

  console.log(`📩 Received message: "${message}"`);

  try {
    if (!model) throw new Error('Gemini model not initialized');

    // Ask Gemini to classify the intent
    const classifyPrompt = `
      You are a pharmacy assistant classifier.
      Classify this user query into EXACTLY one of these categories:
      drug, research, books, jobs, gpat, general

      User query: "${message}"
      
      Reply with ONLY the category word. Nothing else.
    `;

    console.log('🤖 Classifying intent...');
    let intent;
    try {
      const classifyResult = await model.generateContent(classifyPrompt);
      intent = classifyResult.response.text().trim().toLowerCase();
    } catch (aiErr) {
      console.warn('⚠️ Gemini error during classification, using fallback logic:', aiErr.message);
      // Fallback logic for demo
      if (message.toLowerCase().includes('drug') || message.toLowerCase().includes('naproxen') || message.toLowerCase().includes('aspirin')) intent = 'drug';
      else if (message.toLowerCase().includes('job') || message.toLowerCase().includes('internship')) intent = 'jobs';
      else if (message.toLowerCase().includes('research') || message.toLowerCase().includes('paper')) intent = 'research';
      else if (message.toLowerCase().includes('book')) intent = 'books';
      else intent = 'general';
    }

    console.log(`🔍 Intent classified as: ${intent}`);

    let apiResult = '';

    // Route to correct API based on intent
    if (intent.includes('drug')) {
      apiResult = await drugRoute(message);
    } else if (intent.includes('research') || intent.includes('paper')) {
      apiResult = await papersRoute(message);
    } else if (intent.includes('book')) {
      apiResult = await booksRoute(message);
    } else if (intent.includes('job')) {
      apiResult = await jobsRoute(message);
    } else {
      // For general/gpat questions, let Gemini answer directly
      console.log('🤖 Generating general answer...');
      try {
        const answerResult = await model.generateContent(
          `You are Capsy, an AI assistant for pharmacy students. Answer this helpfully: ${message}`
        );
        apiResult = answerResult.response.text();
      } catch (genErr) {
        console.warn('⚠️ Gemini error during answer generation, using fallback response:', genErr.message);
        apiResult = "I'm currently in high demand and my AI brain is resting for a moment. Please try asking about Drugs, Research, or Jobs, or wait a few seconds! 💊";
      }
    }

    // res.json({ reply: apiResult, intent });

    res.json({
      type: intent,
      data: apiResult
    });
  } catch (err) {
    console.error("❌ BACKEND ERROR:", err.message);
    res.status(500).json({
      error: 'Something went wrong',
      details: err.message,
      suggestion: err.message.includes('404') ? 'Check Gemini Model ID or API Key permissions' : undefined
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Capsy backend running on port ${PORT}`);
  console.log(`🌐 Accessible at http://localhost:${PORT}/api/chat`);
});

// Keep process alive if app.listen fails to keep it
setInterval(() => { }, 60000);
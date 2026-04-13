// ─── CHANGE THIS to your actual backend API endpoint ───────────────────────
const API_ENDPOINT = 'http://localhost:3000/api/chat'; // 👈 YOUR BACKEND URL HERE
// ───────────────────────────────────────────────────────────────────────────

function fillInput(text) {
  const input = document.getElementById('userInput');
  input.value = text;
  input.focus();
}

async function handleSend() {
  const input = document.getElementById('userInput');
  const sendBtn = document.querySelector('.send-btn');
  const responseBubble = document.getElementById('responseBubble');
  const message = input.value.trim();

  if (!message) return;

  // Disable button + clear input
  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending...';
  input.value = '';

  // Show loading state in bubble
  responseBubble.style.display = 'block';
  responseBubble.textContent = 'Capsy is thinking';
  responseBubble.classList.add('loading-dots');

  try {
    // ── BACKEND CALL ─────────────────────────────────────────────────────
    const res = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message })
      // If your backend expects a different key, e.g. { query: message }
      // change the line above accordingly
    });

    if (!res.ok) throw new Error(`Server error: ${res.status}`);

    const data = await res.json();
    // ── CHANGE THIS LINE based on what your backend returns ──────────────
    const reply = data.reply || data.response || data.answer || data.message || 'No response received.';
    // ─────────────────────────────────────────────────────────────────────

    responseBubble.classList.remove('loading-dots');
    responseBubble.innerHTML = formatAIResponse(reply);

  } catch (err) {
    responseBubble.classList.remove('loading-dots');
    responseBubble.innerHTML = '⚠️ Something went wrong. Please try again.';
    console.error('Backend error:', err);
  }

  // Re-enable button
  sendBtn.disabled = false;
  sendBtn.textContent = 'Send';
}

function formatAIResponse(text) {
  if (!text) return '';
  
  // 1. Handle bold: *text* -> <strong>text</strong>
  let html = text.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
  
  // 2. Handle links: [text](url) -> <a href="url" target="_blank">text</a>
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');
  
  // 3. Handle raw URLs (that aren't already in a link) - for safety, although we aim to use [text](url)
  // This helps catch any raw URLs Gemini might still spit out
  const urlRegex = /(?<!href="|">)(https?:\/\/[^\s]+)/g;
  html = html.replace(urlRegex, '<a href="$1" target="_blank">Link</a>');

  // 4. Handle newlines: \n -> <br>
  html = html.replace(/\n/g, '<br>');

  return html;
}

// Enter key support
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('userInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') handleSend();
  });
});
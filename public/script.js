// ─── Backend URL ─────────────────────────────────────────────────────────────
// Relative path works whether running locally or deployed
const API_ENDPOINT = 'http://localhost:3000/api/chat';
// ─────────────────────────────────────────────────────────────────────────────

// ─── Fill input when a quick button is clicked ────────────────────────────────
function fillInput(text) {
  const input = document.getElementById('userInput');
  input.value = text;
  input.focus();
  // Does NOT auto-send — user can edit then press Send or Enter
}

// ─── Add a message bubble to the chat ────────────────────────────────────────
function addMessage(role, html) {
  const chat = document.getElementById('chatMessages');

  const wrapper = document.createElement('div');
  wrapper.className = 'message-wrapper ' + role;

  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + role + '-bubble';
  bubble.innerHTML = html;

  wrapper.appendChild(bubble);
  chat.appendChild(wrapper);

  // Scroll to latest message
  wrapper.scrollIntoView({ behavior: 'smooth', block: 'end' });

  return bubble;
}

// ─── Typing indicator ─────────────────────────────────────────────────────────
function showTyping() {
  const chat = document.getElementById('chatMessages');

  const wrapper = document.createElement('div');
  wrapper.className = 'message-wrapper bot';
  wrapper.id = 'typingIndicator';

  const bubble = document.createElement('div');
  bubble.className = 'bubble bot-bubble typing';
  bubble.innerHTML = '<span></span><span></span><span></span>';

  wrapper.appendChild(bubble);
  chat.appendChild(wrapper);
  wrapper.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function removeTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

// ─── Main send handler ────────────────────────────────────────────────────────
async function handleSend() {
  const input = document.getElementById('userInput');
  const sendBtn = document.getElementById('sendBtn');
  const message = input.value.trim();

  if (!message) return;

  // Show user message in chat
  addMessage('user', escapeHtml(message));
  input.value = '';

  // Disable send button while waiting
  sendBtn.disabled = true;
  sendBtn.textContent = '...';

  // Show typing animation
  showTyping();

  try {
    const res = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message })
    });

    removeTyping();

    if (!res.ok) throw new Error('Server error: ' + res.status);

    const data = await res.json();

    // Backend returns { reply: "...", intent: "..." }
    const reply = data.reply || data.response || data.answer || data.message || 'No response received.';

    addMessage('bot', formatAIResponse(reply));

  } catch (err) {
    removeTyping();
    addMessage('bot', '⚠️ Could not reach Capsy backend. Make sure your server is running on port 3000.');
    console.error('Backend error:', err);
  }

  // Re-enable send button
  sendBtn.disabled = false;
  sendBtn.textContent = 'Send';
}

// ─── Format bot reply (bold, links, lists) ───────────────────────────────────
function formatAIResponse(text) {
  if (!text) return '';

  let html = text;

  // Bold: **text** or *text*
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<strong>$1</strong>');

  // Markdown links: [label](url)
  html = html.replace(/\[(.*?)\]\((https?:\/\/[^\)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener">$1</a>');

  // Raw URLs not already in an <a> tag
  html = html.replace(/(?<!href=["'])(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener">$1</a>');

  // Numbered list: "1. item"
  html = html.replace(/^(\d+)\.\s(.+)$/gm,
    '<div class="list-item"><span class="list-num">$1</span><span>$2</span></div>');

  // Bullet list: "• item" or "- item"
  html = html.replace(/^[•\-]\s(.+)$/gm,
    '<div class="list-item"><span class="list-bullet">•</span><span>$1</span></div>');

  // Line breaks
  html = html.replace(/\n/g, '<br>');

  return html;
}

// ─── Escape user input to prevent XSS ────────────────────────────────────────
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Enter key to send ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('userInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  });
});
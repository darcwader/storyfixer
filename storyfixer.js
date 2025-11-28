// ============================================================================
// STORYFIXER - Simple AI Text Refinement Tool
// ============================================================================
// Usage: <script src="storyfixer.js"></script>

// ============================================================================
// CONFIGURATION (Edit these as needed)
// ============================================================================

const API_KEY = ""; // Add your Grok API key here

const SYSTEM_PROMPT = `You are a helpful writing assistant that refines and improves text based on user instructions.
Your goal is to enhance clarity, flow, and quality while maintaining the author's voice and intent.
Return ONLY the refined text without explanations or comments.`;

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";

const GROK_MODELS = [
  { id: "grok-4-1-fast-reasoning", name: "Grok 4.1 Fast (Reasoning)" },
  { id: "grok-4-1-fast-non-reasoning", name: "Grok 4.1 Fast" },
  { id: "grok-4-fast-reasoning", name: "Grok 4 Fast (Reasoning)" },
  { id: "grok-4-fast-non-reasoning", name: "Grok 4 Fast" },
  { id: "grok-4-0709", name: "Grok 4" },
  { id: "grok-3", name: "Grok 3" }
];

// ============================================================================
// STATE
// ============================================================================

let selectedText = "";
let selectionRange = null;
let conversationHistory = [];
let currentModel = GROK_MODELS[0].id;
let toolbarElement = null;
let dialogElement = null;
let contextMode = 'selected'; // 'selected', 'above', 'full'

// ============================================================================
// MAIN INITIALIZATION
// ============================================================================

(function() {
  injectStyles();
  createSaveButton();
  attachEventListeners();
})();

// ============================================================================
// STYLES
// ============================================================================

function injectStyles() {
  const styles = `
    /* Floating Toolbar */
    .sf-toolbar {
      position: absolute;
      background: #333;
      border-radius: 5px;
      padding: 5px;
      display: flex;
      gap: 5px;
      z-index: 1000;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      animation: sf-fade-in 0.2s ease-out;
    }

    .sf-toolbar::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      margin-left: -5px;
      border-width: 5px;
      border-style: solid;
      border-color: #333 transparent transparent transparent;
    }

    .sf-toolbar-btn {
      background: none;
      border: none;
      color: white;
      font-size: 14px;
      padding: 4px 8px;
      cursor: pointer;
      border-radius: 3px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-weight: 500;
    }

    .sf-toolbar-btn:hover {
      background: rgba(255,255,255,0.2);
    }

    .sf-toolbar-separator {
      width: 1px;
      background: rgba(255,255,255,0.3);
      margin: 0 2px;
    }

    /* Refine Dialog */
    .sf-dialog-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.2);
      z-index: 1001;
      display: none;
      justify-content: center;
      align-items: flex-start;
      padding-top: 10vh;
    }

    .sf-dialog-overlay.visible {
      display: flex;
    }

    .sf-dialog {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      padding: 20px;
      width: 500px;
      max-width: 90%;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      animation: sf-slide-up 0.3s ease-out;
      position: relative;
    }

    @keyframes sf-fade-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes sf-slide-up {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .sf-controls {
      display: flex;
      gap: 8px;
      margin-bottom: 15px;
      align-items: center;
    }

    .sf-context-options {
      display: flex;
      gap: 15px;
      font-size: 13px;
      color: #666;
      align-items: center;
      margin-bottom: 15px;
    }

    .sf-context-options label {
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
    }

    .sf-select {
      flex: 1;
      padding: 8px 10px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
    }

    .sf-input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      resize: vertical;
      min-height: 80px;
      font-family: inherit;
      margin-bottom: 15px;
      box-sizing: border-box;
    }

    .sf-buttons {
      display: flex;
      gap: 10px;
      align-items: center;
      justify-content: flex-end;
    }

    .sf-btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
      font-weight: 600;
      transition: background 0.2s;
    }

    .sf-btn-primary {
      background: #0066cc;
      color: white;
    }

    .sf-btn-primary:hover {
      background: #0052a3;
    }

    .sf-btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .sf-btn-secondary {
      background: #f0f0f0;
      color: #333;
    }

    .sf-btn-secondary:hover {
      background: #e0e0e0;
    }

    .sf-loading {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #666;
      margin-top: 10px;
    }

    .sf-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid #f3f3f3;
      border-top: 2px solid #0066cc;
      border-radius: 50%;
      animation: sf-spin 1s linear infinite;
    }

    @keyframes sf-spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .sf-error {
      color: #d32f2f;
      font-size: 13px;
      margin-top: 10px;
      display: none;
    }

    #sf-save-button {
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 12px 20px;
      background: #0066cc;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 999998;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }

    #sf-save-button:hover {
      background: #0052a3;
    }
  `;

  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

function createSaveButton() {
  const saveBtn = document.createElement('button');
  saveBtn.id = 'sf-save-button';
  saveBtn.textContent = '💾 Save Story';
  saveBtn.addEventListener('click', saveStory);
  document.body.appendChild(saveBtn);
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

function attachEventListeners() {
  // Text selection (document level)
  document.addEventListener('mouseup', (e) => {
    // Don't process selection if clicking inside our UI
    if (isInsideUI(e.target)) return;
    handleSelection();
  });
  
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Shift' || e.key.startsWith('Arrow')) {
       handleSelection();
    }
  });
  
  // Close toolbar when clicking outside
  document.addEventListener('mousedown', (e) => {
    if (toolbarElement && !toolbarElement.contains(e.target)) {
      // If clicking outside toolbar and not in dialog
      if (!isInsideUI(e.target)) {
         // We don't strictly hide here because mouseup/handleSelection will handle it
         // But if we click on blank space, selection clears, handleSelection hides it.
      }
    }
  });

  // Handle scrolling - update toolbar position or hide
  window.addEventListener('scroll', () => {
    if (toolbarElement && toolbarElement.style.display !== 'none') {
       updateToolbarPosition();
    }
  });
}

// ============================================================================
// SELECTION HANDLING
// ============================================================================

function handleSelection() {
  // If dialog is open, don't show toolbar
  if (document.querySelector('.sf-dialog-overlay.visible')) return;

  setTimeout(() => {
    // Re-check dialog state in case it opened in the meantime
    if (document.querySelector('.sf-dialog-overlay.visible')) return;

    const selection = window.getSelection();
    const text = selection.toString().trim();

    // Ignore if selection is inside our dialog or toolbar (extra check)
    if (selection.anchorNode && isInsideUI(selection.anchorNode)) return;

    if (text.length > 0) {
      selectedText = text;
      try {
        selectionRange = selection.getRangeAt(0).cloneRange();
        showToolbar();
      } catch (e) {
        console.error('Could not get selection range', e);
      }
    } else {
      hideToolbar();
    }
  }, 10);
}

function isInsideUI(node) {
  if (!node) return false;
  let current = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
  while (current) {
    if (current.classList && (current.classList.contains('sf-toolbar') || current.classList.contains('sf-dialog') || current.classList.contains('sf-dialog-overlay'))) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

// ============================================================================
// TOOLBAR UI
// ============================================================================

function showToolbar() {
  if (!toolbarElement) {
    createToolbar();
  }
  updateToolbarPosition();
  toolbarElement.style.display = 'flex';
}

function createToolbar() {
  toolbarElement = document.createElement('div');
  toolbarElement.className = 'sf-toolbar';
  
  const actions = [
    { label: 'B', command: 'bold' },
    { label: 'I', command: 'italic' },
    { separator: true },
    { label: 'H1', command: 'formatBlock', value: 'H1' },
    { label: 'H2', command: 'formatBlock', value: 'H2' },
    { label: 'H3', command: 'formatBlock', value: 'H3' },
    { separator: true },
    { label: 'Refine', action: 'refine' }
  ];

  actions.forEach(action => {
    if (action.separator) {
      const sep = document.createElement('div');
      sep.className = 'sf-toolbar-separator';
      toolbarElement.appendChild(sep);
      return;
    }

    const btn = document.createElement('button');
    btn.className = 'sf-toolbar-btn';
    btn.textContent = action.label;
    
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault(); // Prevent focus loss
    });

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (action.action === 'refine') {
        showRefineDialog();
      } else {
        document.execCommand(action.command, false, action.value || null);
        // Keep selection/toolbar active? Usually editing keeps focus.
      }
    });
    
    toolbarElement.appendChild(btn);
  });

  document.body.appendChild(toolbarElement);
}

function updateToolbarPosition() {
  if (!toolbarElement || !selectionRange) return;

  const rect = selectionRange.getBoundingClientRect();
  const toolbarRect = toolbarElement.getBoundingClientRect();
  
  // Calculate position: centered above selection
  let top = rect.top + window.scrollY - toolbarRect.height - 10;
  let left = rect.left + window.scrollX + (rect.width / 2) - (toolbarRect.width / 2);

  // Boundary checks
  if (top < window.scrollY + 10) {
    // If off top, show below
    top = rect.bottom + window.scrollY + 10;
    toolbarElement.classList.add('sf-toolbar-below');
  } else {
    toolbarElement.classList.remove('sf-toolbar-below');
  }

  if (left < 10) left = 10;
  if (left + toolbarRect.width > window.innerWidth - 10) {
    left = window.innerWidth - toolbarRect.width - 10;
  }

  toolbarElement.style.top = `${top}px`;
  toolbarElement.style.left = `${left}px`;
}

function hideToolbar() {
  if (toolbarElement) {
    toolbarElement.style.display = 'none';
  }
}

// ============================================================================
// REFINE DIALOG
// ============================================================================

function showRefineDialog() {
  if (!dialogElement) {
    createDialog();
  }
  
  // Reset state
  const overlay = document.querySelector('.sf-dialog-overlay');
  overlay.classList.add('visible');
  
  document.getElementById('sf-prompt').value = '';
  document.getElementById('sf-prompt').focus();
  
  // Hide toolbar while dialog is open
  hideToolbar();
}

function createDialog() {
  const overlay = document.createElement('div');
  overlay.className = 'sf-dialog-overlay';
  
  dialogElement = document.createElement('div');
  dialogElement.className = 'sf-dialog';
  
  dialogElement.innerHTML = `
    <div class="sf-controls">
      <select class="sf-select" id="sf-model-select">
        ${GROK_MODELS.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
      </select>
    </div>

    <div class="sf-context-options">
      <label><input type="radio" name="sf-context" value="selected" checked> Selected Text</label>
      <label><input type="radio" name="sf-context" value="above"> + Context Above</label>
      <label><input type="radio" name="sf-context" value="full"> Full Document</label>
    </div>

    <textarea class="sf-input" id="sf-prompt" placeholder="How should I refine this text? (e.g. 'Make it more punchy', 'Fix grammar')"></textarea>

    <div class="sf-buttons">
      <button class="sf-btn sf-btn-secondary" id="sf-dialog-cancel">Cancel</button>
      <button class="sf-btn sf-btn-primary" id="sf-dialog-submit">Refine</button>
    </div>

    <div class="sf-loading" id="sf-loading" style="display: none;">
      <div class="sf-spinner"></div>
      <span>Refining text...</span>
    </div>
    <div class="sf-error" id="sf-error"></div>
  `;
  
  overlay.appendChild(dialogElement);
  document.body.appendChild(overlay);
  
  // Event Listeners
  
  // Click outside to close
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) {
      hideDialog();
    }
  });
  
  // Model selection
  dialogElement.querySelector('#sf-model-select').addEventListener('change', (e) => {
    currentModel = e.target.value;
  });

  // Context selection
  dialogElement.querySelectorAll('input[name="sf-context"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      contextMode = e.target.value;
    });
  });
  
  // Cancel
  dialogElement.querySelector('#sf-dialog-cancel').addEventListener('click', hideDialog);
  
  // Submit
  dialogElement.querySelector('#sf-dialog-submit').addEventListener('click', handleRefineSubmit);
}

function hideDialog() {
  const overlay = document.querySelector('.sf-dialog-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
  }
  // Restore toolbar if selection still valid? Maybe not needed as user might want to see result.
}

// ============================================================================
// API & LOGIC
// ============================================================================

async function handleRefineSubmit() {
  const prompt = document.getElementById('sf-prompt').value.trim();
  if (!prompt) {
    showError('Please enter instructions');
    return;
  }

  const submitBtn = document.getElementById('sf-dialog-submit');
  const loading = document.getElementById('sf-loading');
  const errorDiv = document.getElementById('sf-error');
  const promptInput = document.getElementById('sf-prompt');

  submitBtn.disabled = true;
  promptInput.disabled = true;
  loading.style.display = 'flex';
  errorDiv.style.display = 'none';

  try {
    const messages = buildMessages(selectedText, prompt);
    
    // Prepare DOM for streaming
    hideDialog();
    if (selectionRange) {
      selectionRange.deleteContents();
      const textNode = document.createTextNode('');
      selectionRange.insertNode(textNode);
      
      // Stream response
      await streamGrokAPI(messages, (chunk) => {
        textNode.nodeValue += chunk;
      });

      // Cleanup selection
      selectionRange.setStartAfter(textNode);
      selectionRange.collapse(true);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(selectionRange);
      
      // Clear state
      selectedText = "";
      hideToolbar();
    }
  } catch (error) {
    showError(error.message);
    // If dialog was hidden, we might want to show error somewhere else or alert
    if (!document.querySelector('.sf-dialog-overlay.visible')) {
      alert('Error refining text: ' + error.message);
    }
  } finally {
    submitBtn.disabled = false;
    promptInput.disabled = false;
    loading.style.display = 'none';
  }
}

async function streamGrokAPI(messages, onChunk) {
  if (!API_KEY) {
    throw new Error('API key not set. Please add your Grok API key at the top of storyfixer.js');
  }

  const response = await fetch(GROK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: currentModel,
      messages: messages,
      temperature: 0.7,
      stream: true
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'API request failed');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop(); // Keep incomplete line

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "data: [DONE]") continue;
      if (trimmed.startsWith("data: ")) {
        try {
          const json = JSON.parse(trimmed.substring(6));
          const content = json.choices[0]?.delta?.content || "";
          if (content) {
            onChunk(content);
          }
        } catch (e) {
          console.error("Error parsing stream chunk", e);
        }
      }
    }
  }
}

function applyChanges(newText) {
  // Deprecated in favor of streaming logic within handleRefineSubmit
  // Kept for reference or fallback if needed
  if (selectionRange) {
    selectionRange.deleteContents();
    const textNode = document.createTextNode(newText);
    selectionRange.insertNode(textNode);
    selectionRange.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(selectionRange);
    selectedText = "";
    hideToolbar();
  }
}

function showError(message) {
  const errorDiv = document.getElementById('sf-error');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
  }
}

// Existing context/API helpers
function getTextAboveSelection() {
  if (!selectionRange) return '';
  const range = document.createRange();
  range.selectNodeContents(document.body);
  range.setEnd(selectionRange.startContainer, selectionRange.startOffset);
  return range.toString();
}

function getFullDocumentText() {
  return document.body.innerText;
}

function buildMessages(selectedText, userPrompt) {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT }
  ];
  // Note: We aren't using conversation history for single-shot refinement in this new UI flow
  // unless we want to support follow-ups. The user asked for "refine button launches dialog".
  // "remove the preview... its autoapproved".
  // So it seems like a single-shot replacement.

  let content = '';
  if (contextMode === 'full') {
    const fullText = getFullDocumentText();
    content = `Full document:\n${fullText}\n\n---\nSelected text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  } else if (contextMode === 'above') {
    const aboveText = getTextAboveSelection();
    content = `Context (text above):\n${aboveText}\n\n---\nSelected text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  } else {
    content = `Original text:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  }

  messages.push({ role: 'user', content: content });
  return messages;
}

async function callGrokAPI(messages) {
  if (!API_KEY) {
    throw new Error('API key not set. Please add your Grok API key at the top of storyfixer.js');
  }

  const response = await fetch(GROK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: currentModel,
      messages: messages,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'API request failed');
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function saveStory() {
  const storyElement = document.querySelector('.story');
  if (!storyElement) {
    alert('No story element found');
    return;
  }
  const storyContent = storyElement.innerHTML;
  const currentPath = window.location.pathname;
  const currentFilename = currentPath.split('/').pop() || 'story.html';
  
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Story Writer</title>
    <style>
        body {
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
            line-height: 1.6;
            font-size: 16px;
        }
        .story {
            outline: none;
            min-height: 80vh;
            white-space: pre-wrap;
        }
    </style>
</head>
<body>
    <div class="story" contenteditable="true">${storyContent}</div>
    <script src="storyfixer.js"></script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

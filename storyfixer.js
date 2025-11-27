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
let popupElement = null;
let contextMode = 'selected'; // 'selected', 'above', 'full'

// ============================================================================
// MAIN INITIALIZATION
// ============================================================================

(function() {
  injectStyles();
  createUI();
  createSaveButton();
  attachEventListeners();
})();

// ============================================================================
// STYLES
// ============================================================================

function injectStyles() {
  const styles = `
    .storyfixer-popup {
      background: white;
      border: 1px solid #ccc;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      padding: 12px;
      margin: 16px 0;
      min-width: 400px;
      max-width: 600px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      display: block;
    }

    .sf-controls {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
      align-items: center;
    }

    .sf-context-options {
      display: flex;
      gap: 12px;
      font-size: 12px;
      color: #666;
      align-items: center;
      margin-bottom: 8px;
    }

    .sf-context-options label {
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
    }

    .sf-context-options input[type="radio"] {
      cursor: pointer;
    }

    .sf-select {
      flex: 1;
      padding: 6px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 13px;
    }

    .sf-input {
      width: 100%;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 13px;
      resize: vertical;
      min-height: 60px;
      font-family: inherit;
    }

    .sf-buttons {
      display: flex;
      gap: 8px;
      margin-top: 8px;
      align-items: center;
    }

    .sf-thread-info {
      font-size: 11px;
      color: #666;
      margin-left: auto;
    }

    .sf-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      font-size: 13px;
      cursor: pointer;
      font-weight: 500;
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

    .sf-btn-small {
      padding: 4px 8px;
      font-size: 11px;
    }

    .sf-preview {
      margin-top: 8px;
      padding: 12px;
      background: #f9f9f9;
      border-radius: 4px;
      border: 1px solid #e0e0e0;
      display: none;
    }

    .sf-preview.visible {
      display: block;
    }

    .sf-preview-title {
      font-size: 12px;
      font-weight: 600;
      color: #666;
      margin-bottom: 8px;
    }

    .sf-preview-text {
      font-size: 13px;
      color: #333;
      white-space: pre-wrap;
      word-wrap: break-word;
      max-height: 200px;
      overflow-y: auto;
    }

    .sf-loading {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
    }

    .sf-error {
      font-size: 12px;
      color: #d32f2f;
      margin-top: 4px;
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

// ============================================================================
// UI CREATION
// ============================================================================

function createUI() {
  // UI will be created dynamically when needed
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
  document.addEventListener('mouseup', handleSelection);
  document.addEventListener('keyup', handleSelection);
}

function attachPopupEventListeners() {
  if (!popupElement) return;

  // Model selection
  popupElement.querySelector('#sf-model-select').addEventListener('change', (e) => {
    currentModel = e.target.value;
  });

  // Context mode radio buttons
  popupElement.querySelectorAll('input[name="sf-context"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      contextMode = e.target.value;
    });
  });

  // New thread
  popupElement.querySelector('#sf-new-thread').addEventListener('click', () => {
    conversationHistory = [];
    updateThreadInfo();
  });

  // Submit
  popupElement.querySelector('#sf-submit').addEventListener('click', handleSubmit);

  // Cancel
  popupElement.querySelector('#sf-cancel').addEventListener('click', hidePopup);

  // Accept/Reject
  popupElement.querySelector('#sf-accept').addEventListener('click', handleAccept);
  popupElement.querySelector('#sf-reject').addEventListener('click', handleReject);
}

// ============================================================================
// SELECTION HANDLING
// ============================================================================

function handleSelection() {
  setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    // Ignore if selection is inside our popup
    if (popupElement && selection.anchorNode && selection.anchorNode.parentElement) {
      let node = selection.anchorNode.parentElement;
      while (node) {
        if (node === popupElement) return;
        node = node.parentElement;
      }
    }

    if (text.length > 0) {
      selectedText = text;
      selectionRange = selection.getRangeAt(0);
      showPopup();
    }
  }, 10);
}

// ============================================================================
// UI CONTROLS
// ============================================================================

function showPopup() {
  // Remove any existing popup
  if (popupElement && popupElement.parentNode) {
    popupElement.parentNode.removeChild(popupElement);
  }

  // Create new popup
  popupElement = document.createElement('div');
  popupElement.className = 'storyfixer-popup';
  popupElement.innerHTML = `
    <div class="sf-controls">
      <select class="sf-select" id="sf-model-select">
        ${GROK_MODELS.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
      </select>
      <button class="sf-btn sf-btn-secondary sf-btn-small" id="sf-new-thread">New Thread</button>
    </div>

    <div class="sf-context-options">
      <label><input type="radio" name="sf-context" value="selected" checked> Selected</label>
      <label><input type="radio" name="sf-context" value="above"> + Above</label>
      <label><input type="radio" name="sf-context" value="full"> Full doc</label>
    </div>

    <textarea class="sf-input" id="sf-prompt" placeholder="Enter instructions (e.g., 'Make this more concise' or 'Fix grammar')"></textarea>

    <div class="sf-buttons">
      <button class="sf-btn sf-btn-primary" id="sf-submit">Refine</button>
      <button class="sf-btn sf-btn-secondary" id="sf-cancel">Cancel</button>
      <div class="sf-thread-info" id="sf-thread-info">New thread</div>
    </div>

    <div class="sf-loading" id="sf-loading" style="display: none;">Processing...</div>
    <div class="sf-error" id="sf-error" style="display: none;"></div>

    <div class="sf-preview" id="sf-preview">
      <div class="sf-preview-title">Refined Text:</div>
      <div class="sf-preview-text" id="sf-preview-text"></div>
      <div class="sf-buttons" style="margin-top: 8px;">
        <button class="sf-btn sf-btn-primary" id="sf-accept">Accept</button>
        <button class="sf-btn sf-btn-secondary" id="sf-reject">Reject</button>
      </div>
    </div>
  `;

  // Insert popup inline after the selection
  if (selectionRange) {
    const container = selectionRange.commonAncestorContainer;
    const parentElement = container.nodeType === Node.TEXT_NODE ? container.parentNode : container;

    // Insert after the parent element
    if (parentElement.nextSibling) {
      parentElement.parentNode.insertBefore(popupElement, parentElement.nextSibling);
    } else {
      parentElement.parentNode.appendChild(popupElement);
    }
  }

  // Attach event listeners to the new popup
  attachPopupEventListeners();

  // Set values
  popupElement.querySelector('#sf-model-select').value = currentModel;
  popupElement.querySelector(`input[name="sf-context"][value="${contextMode}"]`).checked = true;
  updateThreadInfo();

  // Focus prompt
  popupElement.querySelector('#sf-prompt').focus();

  // Scroll popup into view
  popupElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hidePopup() {
  if (popupElement && popupElement.parentNode) {
    popupElement.parentNode.removeChild(popupElement);
    popupElement = null;
  }
}

function updateThreadInfo() {
  if (!popupElement) return;
  const info = popupElement.querySelector('#sf-thread-info');
  if (info) {
    if (conversationHistory.length === 0) {
      info.textContent = 'New thread';
    } else {
      info.textContent = `Thread: ${conversationHistory.length / 2} exchanges`;
    }
  }
}

// ============================================================================
// CONTEXT BUILDING
// ============================================================================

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

  // Add conversation history if continuing thread
  messages.push(...conversationHistory);

  // Build content based on context mode
  let content = '';

  if (contextMode === 'full') {
    const fullText = getFullDocumentText();
    content = `Full document:\n${fullText}\n\n---\nSelected text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  } else if (contextMode === 'above') {
    const aboveText = getTextAboveSelection();
    content = `Context (text above):\n${aboveText}\n\n---\nSelected text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  } else {
    // selected only
    content = `Original text:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  }

  // Add current request
  messages.push({
    role: 'user',
    content: content
  });

  return messages;
}

// ============================================================================
// API INTERACTION
// ============================================================================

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

// ============================================================================
// SUBMIT HANDLER
// ============================================================================

async function handleSubmit() {
  if (!popupElement) return;

  const prompt = popupElement.querySelector('#sf-prompt').value.trim();

  if (!prompt) {
    showError('Please enter instructions');
    return;
  }

  const submitBtn = popupElement.querySelector('#sf-submit');
  const loading = popupElement.querySelector('#sf-loading');
  const errorDiv = popupElement.querySelector('#sf-error');

  submitBtn.disabled = true;
  loading.style.display = 'block';
  errorDiv.style.display = 'none';

  try {
    const messages = buildMessages(selectedText, prompt);
    const refinedText = await callGrokAPI(messages);

    // Store in conversation history
    conversationHistory.push(
      { role: 'user', content: `Original text:\n${selectedText}\n\nInstructions: ${prompt}` },
      { role: 'assistant', content: refinedText }
    );

    updateThreadInfo();
    showPreview(refinedText);

  } catch (error) {
    showError(error.message);
  } finally {
    submitBtn.disabled = false;
    loading.style.display = 'none';
  }
}

// ============================================================================
// PREVIEW & REPLACEMENT
// ============================================================================

function showPreview(text) {
  if (!popupElement) return;
  popupElement.querySelector('#sf-preview-text').textContent = text;
  popupElement.querySelector('#sf-preview').classList.add('visible');
}

function handleAccept() {
  if (!popupElement) return;
  const refinedText = popupElement.querySelector('#sf-preview-text').textContent;

  if (selectionRange) {
    selectionRange.deleteContents();
    selectionRange.insertNode(document.createTextNode(refinedText));
  }

  hidePopup();
}

function handleReject() {
  // Remove last exchange from history
  if (conversationHistory.length >= 2) {
    conversationHistory.pop();
    conversationHistory.pop();
  }

  updateThreadInfo();
  if (popupElement) {
    popupElement.querySelector('#sf-preview').classList.remove('visible');
  }
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

function showError(message) {
  if (!popupElement) return;
  const errorDiv = popupElement.querySelector('#sf-error');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
  }
}

// ============================================================================
// SAVE FUNCTIONALITY
// ============================================================================

function saveStory() {
  const storyElement = document.querySelector('.story');
  if (!storyElement) {
    alert('No story element found');
    return;
  }

  const storyContent = storyElement.innerHTML;

  // Get current filename or use default
  const currentPath = window.location.pathname;
  const currentFilename = currentPath.split('/').pop() || 'story.html';

  // Create HTML content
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

  // Create blob and download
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

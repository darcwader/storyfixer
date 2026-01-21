// ============================================================================
// STORYFIXER - Simple AI Text Refinement Tool
// ============================================================================
// Usage: <script src="storyfixer.js"></script>

// ============================================================================
// CONFIGURATION
// ============================================================================

const API_KEY = window.API_KEY || localStorage.getItem('storyfixer_api_key') || "";

const SYSTEM_PROMPT = `You are a helpful writing assistant that refines and improves text based on user instructions.
Your goal is to enhance clarity, flow, and quality while maintaining the author's voice and intent.
Return ONLY the refined text as markdown. Use ## for headings, **bold**, *italic*, - for bullet lists, 1. for numbered lists.`;

const API_URL = "https://openrouter.ai/api/v1/chat/completions";

// Prices per million tokens, context in thousands
const PROVIDERS = {
  anthropic: {
    name: "Anthropic",
    models: [
      { id: "anthropic/claude-opus-4.5", name: "Opus 4.5", inputPrice: 5, outputPrice: 25, context: 200 },
      { id: "anthropic/claude-sonnet-4.5", name: "Sonnet 4.5", inputPrice: 3, outputPrice: 15, context: 200 }
    ]
  },
  google: {
    name: "Google",
    models: [
      { id: "google/gemini-3-flash-preview", name: "Gemini 3 Flash", inputPrice: 0.5, outputPrice: 3, context: 1000 }
    ]
  },
  openai: {
    name: "OpenAI",
    models: [
      { id: "openai/gpt-4o", name: "GPT-4o", inputPrice: 2.5, outputPrice: 10, context: 128 }
    ]
  },
  xai: {
    name: "xAI",
    models: [
      { id: "x-ai/grok-4.1-fast", name: "Grok 4.1 Fast", inputPrice: 0.2, outputPrice: 0.5, context: 131 }
    ]
  },
  deepseek: {
    name: "DeepSeek",
    models: [
      { id: "deepseek/deepseek-v3.2", name: "V3.2", inputPrice: 0.25, outputPrice: 0.38, context: 128 }
    ]
  },
  moonshot: {
    name: "Moonshot",
    models: [
      { id: "moonshotai/kimi-k2", name: "Kimi K2", inputPrice: 0.5, outputPrice: 2.4, context: 128 }
    ]
  }
};

// ============================================================================
// STATE
// ============================================================================

let selectedText = "";
let selectionRange = null;
let conversationHistory = [];
let currentProvider = localStorage.getItem('storyfixer_provider') || 'anthropic';
let currentModel = localStorage.getItem('storyfixer_model') || PROVIDERS.anthropic.models[0].id;
let floatingToolbar = null;
let dialogElement = null;
let contextMode = 'selected'; // 'selected', 'above', 'full'
let threadTokens = 0;
let sessionCost = 0;

// ============================================================================
// MAIN INITIALIZATION
// ============================================================================

(function() {
  injectStyles();
  injectDocumentLayout();
  createTopToolbar();
  attachEventListeners();
})();

// ============================================================================
// STYLES
// ============================================================================

function injectStyles() {
  const styles = `
    /* Reset and base */
    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      background: #e8eaed;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Top Toolbar */
    #sf-top-toolbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 40px;
      background: #f1f3f4;
      border-bottom: 1px solid #dadce0;
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 8px;
      z-index: 1000;
    }

    .sf-top-btn {
      background: transparent;
      border: none;
      color: #444;
      font-size: 13px;
      padding: 6px 10px;
      border-radius: 4px;
      cursor: pointer;
      font-family: inherit;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .sf-top-btn:hover {
      background: #e0e0e0;
    }

    .sf-top-btn.primary {
      background: #1a73e8;
      color: white;
    }

    .sf-top-btn.primary:hover {
      background: #1557b0;
    }

    .sf-top-divider {
      width: 1px;
      height: 20px;
      background: #dadce0;
      margin: 0 4px;
    }

    .sf-top-select {
      background: white;
      border: 1px solid #dadce0;
      border-radius: 4px;
      padding: 4px 8px;
      font-size: 12px;
      cursor: pointer;
    }

    .sf-top-spacer {
      flex: 1;
    }

    .sf-top-stats {
      font-size: 11px;
      color: #666;
      padding: 4px 8px;
      background: #e8eaed;
      border-radius: 4px;
    }

    .sf-top-stats span {
      font-weight: 600;
      color: #333;
    }

    .sf-top-loader {
      display: flex;
      align-items: center;
      margin-right: 8px;
    }

    .sf-top-spinner {
      width: 14px;
      height: 14px;
      border: 2px solid #e0e0e0;
      border-top-color: #1a73e8;
      border-radius: 50%;
      animation: sf-spin 0.8s linear infinite;
    }

    /* Document Layout - Google Docs style */
    #sf-document-container {
      position: fixed;
      top: 40px;
      left: 0;
      right: 0;
      bottom: 0;
      overflow-y: auto;
      background: #e8eaed;
    }

    #sf-document-wrapper {
      width: 816px; /* Standard letter width at 96dpi */
      margin: 24px auto;
      min-height: calc(100vh - 88px);
    }

    .story {
      background: white;
      min-height: 1056px; /* Letter height */
      padding: 72px 72px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24);
      outline: none;
      font-size: 11pt;
      line-height: 1.5;
      font-family: Arial, sans-serif;
    }

    .story:focus {
      outline: none;
    }

    /* Floating Toolbar (appears on selection) */
    .sf-toolbar {
      position: absolute;
      background: #333;
      border-radius: 5px;
      padding: 5px;
      display: flex;
      gap: 5px;
      z-index: 1001;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      animation: sf-fade-in 0.15s ease-out;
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

    .sf-toolbar.sf-toolbar-below::after {
      top: auto;
      bottom: 100%;
      border-color: transparent transparent #333 transparent;
    }

    .sf-toolbar-btn {
      background: none;
      border: none;
      color: white;
      font-size: 13px;
      padding: 4px 8px;
      cursor: pointer;
      border-radius: 3px;
      font-family: inherit;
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
      background: transparent;
      z-index: 1002;
      display: none;
      justify-content: center;
      align-items: flex-start;
      padding-top: 12vh;
      pointer-events: none;
    }

    .sf-dialog-overlay.visible {
      display: flex;
    }

    .sf-dialog {
      background: white;
      border-radius: 10px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.1);
      padding: 10px;
      width: 360px;
      max-width: 90%;
      font-family: inherit;
      animation: sf-pop-in 0.15s ease-out;
      pointer-events: auto;
      border: 1px solid rgba(0,0,0,0.08);
    }

    @keyframes sf-fade-in {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes sf-pop-in {
      from { opacity: 0; transform: scale(0.95) translateY(-10px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .sf-dialog-row {
      display: flex;
      gap: 6px;
      align-items: center;
    }

    .sf-context-select {
      padding: 5px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 11px;
      background: #fafafa;
      color: #555;
      cursor: pointer;
    }

    .sf-context-select:focus {
      outline: none;
      border-color: #1a73e8;
    }

    .sf-input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 13px;
      resize: none;
      min-height: 70px;
      font-family: inherit;
      margin-bottom: 8px;
      transition: border-color 0.15s;
      box-sizing: border-box;
    }

    .sf-input:focus {
      outline: none;
      border-color: #1a73e8;
    }

    .sf-input::placeholder {
      color: #999;
    }

    .sf-buttons {
      display: flex;
      gap: 6px;
      justify-content: flex-end;
    }

    .sf-btn {
      padding: 7px 14px;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      font-weight: 500;
      transition: background 0.15s;
    }

    .sf-btn-primary {
      background: #1a73e8;
      color: white;
    }

    .sf-btn-primary:hover {
      background: #1557b0;
    }

    .sf-btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .sf-btn-secondary {
      background: transparent;
      color: #666;
    }

    .sf-btn-secondary:hover {
      background: #f0f0f0;
    }

    .sf-loading {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #666;
      margin-top: 6px;
    }

    .sf-spinner {
      width: 12px;
      height: 12px;
      border: 2px solid #e0e0e0;
      border-top-color: #1a73e8;
      border-radius: 50%;
      animation: sf-spin 0.8s linear infinite;
    }

    @keyframes sf-spin {
      to { transform: rotate(360deg); }
    }

    .sf-error {
      color: #d93025;
      font-size: 12px;
      margin-top: 6px;
      display: none;
    }

    /* Images in story */
    .story img {
      max-width: 100%;
      height: auto;
    }
  `;

  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

// ============================================================================
// DOCUMENT LAYOUT
// ============================================================================

function injectDocumentLayout() {
  // Find existing story element or create wrapper
  const existingStory = document.querySelector('.story');

  if (existingStory) {
    // Wrap existing story in our document structure
    const container = document.createElement('div');
    container.id = 'sf-document-container';

    const wrapper = document.createElement('div');
    wrapper.id = 'sf-document-wrapper';

    // Move story into wrapper
    existingStory.parentNode.insertBefore(container, existingStory);
    wrapper.appendChild(existingStory);
    container.appendChild(wrapper);
  }
}

// ============================================================================
// TOP TOOLBAR
// ============================================================================

function createTopToolbar() {
  const toolbar = document.createElement('div');
  toolbar.id = 'sf-top-toolbar';

  const hasApiKey = !!API_KEY;

  toolbar.innerHTML = `
    <button class="sf-top-btn" data-cmd="bold" title="Bold (Ctrl+B)"><strong>B</strong></button>
    <button class="sf-top-btn" data-cmd="italic" title="Italic (Ctrl+I)"><em>I</em></button>
    <button class="sf-top-btn" data-cmd="underline" title="Underline (Ctrl+U)"><u>U</u></button>
    <div class="sf-top-divider"></div>
    <button class="sf-top-btn" data-block="H1">H1</button>
    <button class="sf-top-btn" data-block="H2">H2</button>
    <button class="sf-top-btn" data-block="H3">H3</button>
    <button class="sf-top-btn" data-block="P">P</button>
    <div class="sf-top-divider"></div>
    <button class="sf-top-btn" data-action="image" title="Insert Image">IMG</button>

    <div class="sf-top-spacer"></div>

    <div class="sf-top-loader" id="sf-loader" style="display:none;">
      <div class="sf-top-spinner"></div>
    </div>

    <select class="sf-top-select" id="sf-provider-select" title="Provider">
      ${Object.entries(PROVIDERS).map(([key, p]) => `<option value="${key}">${p.name}</option>`).join('')}
    </select>
    <select class="sf-top-select" id="sf-model-select" title="Model"></select>

    <div class="sf-top-divider"></div>

    <span class="sf-top-stats" id="sf-tokens-display" title="Click to reset context" style="cursor:pointer;">
      <span id="sf-token-value">0 tok (0%)</span>
    </span>
    <span class="sf-top-stats" id="sf-cost-display" title="Click to reset cost" style="cursor:pointer;">
      $<span id="sf-cost-value">0.00</span>
    </span>

    <div class="sf-top-divider"></div>

    <button class="sf-top-btn" id="sf-save-btn" title="Save story">Save</button>
    <button class="sf-top-btn" id="sf-key-btn">${hasApiKey ? 'Key' : 'Set Key'}</button>
  `;

  document.body.insertBefore(toolbar, document.body.firstChild);

  // Set current provider and populate models
  document.getElementById('sf-provider-select').value = currentProvider;
  updateModelDropdown();

  // Attach listeners
  attachTopToolbarListeners();
}

function attachTopToolbarListeners() {
  // Formatting commands
  document.querySelectorAll('[data-cmd]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      document.execCommand(btn.dataset.cmd, false, null);
      document.querySelector('.story')?.focus();
    });
  });

  // Block formatting
  document.querySelectorAll('[data-block]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      document.execCommand('formatBlock', false, btn.dataset.block);
      document.querySelector('.story')?.focus();
    });
  });

  // Image button
  document.querySelector('[data-action="image"]')?.addEventListener('click', showImageDialog);

  // Provider selection
  document.getElementById('sf-provider-select')?.addEventListener('change', (e) => {
    currentProvider = e.target.value;
    localStorage.setItem('storyfixer_provider', currentProvider);
    updateModelDropdown();
  });

  // Model selection
  document.getElementById('sf-model-select')?.addEventListener('change', (e) => {
    currentModel = e.target.value;
    localStorage.setItem('storyfixer_model', currentModel);
  });

  // Tokens display - click to reset context
  document.getElementById('sf-tokens-display')?.addEventListener('click', resetContext);

  // Cost display - click to reset cost
  document.getElementById('sf-cost-display')?.addEventListener('click', resetCost);

  // Save button
  document.getElementById('sf-save-btn')?.addEventListener('click', saveStory);

  // API Key button
  document.getElementById('sf-key-btn')?.addEventListener('click', setApiKey);
}

function updateModelDropdown() {
  const modelSelect = document.getElementById('sf-model-select');
  if (!modelSelect) return;

  const models = PROVIDERS[currentProvider]?.models || [];
  modelSelect.innerHTML = models.map(m => `<option value="${m.id}">${m.name}</option>`).join('');

  // Set current model if it belongs to this provider, otherwise use first
  const modelExists = models.some(m => m.id === currentModel);
  if (!modelExists && models.length > 0) {
    currentModel = models[0].id;
    localStorage.setItem('storyfixer_model', currentModel);
  }
  modelSelect.value = currentModel;
}

function resetContext() {
  threadTokens = 0;
  conversationHistory = [];
  updateTokensDisplay();
}

function resetCost() {
  sessionCost = 0;
  updateCostDisplay();
}

function updateTokensDisplay() {
  const el = document.getElementById('sf-token-value');
  if (el) {
    const modelInfo = getCurrentModelPricing();
    const contextWindow = (modelInfo.context || 128) * 1000; // context is in K
    const percent = Math.min(100, (threadTokens / contextWindow) * 100).toFixed(0);
    el.textContent = `${threadTokens.toLocaleString()} tok (${percent}%)`;
  }
}

function updateCostDisplay() {
  const el = document.getElementById('sf-cost-value');
  if (el) {
    el.textContent = sessionCost.toFixed(4);
  }
}

function showLoader() {
  const el = document.getElementById('sf-loader');
  if (el) el.style.display = 'flex';
}

function hideLoader() {
  const el = document.getElementById('sf-loader');
  if (el) el.style.display = 'none';
}

function getCurrentModelPricing() {
  const provider = PROVIDERS[currentProvider];
  if (!provider) return { inputPrice: 0, outputPrice: 0, context: 128 };
  const model = provider.models.find(m => m.id === currentModel);
  return model || { inputPrice: 0, outputPrice: 0, context: 128 };
}

function setApiKey() {
  const currentKey = API_KEY ? `${API_KEY.substring(0, 10)}...` : 'Not set';
  const key = prompt(`Current: ${currentKey}\n\nEnter OpenRouter API key:\n(Get one at openrouter.ai)`);

  if (key && key.trim()) {
    localStorage.setItem('storyfixer_api_key', key.trim());
    alert('API key saved! Reloading...');
    location.reload();
  }
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

function attachEventListeners() {
  // Text selection
  document.addEventListener('mouseup', (e) => {
    if (isInsideUI(e.target)) return;
    handleSelection();
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'Shift' || e.key.startsWith('Arrow')) {
      handleSelection();
    }
  });

  // Close floating toolbar on click outside
  document.addEventListener('mousedown', (e) => {
    if (floatingToolbar && !floatingToolbar.contains(e.target) && !isInsideUI(e.target)) {
      // Selection will be re-evaluated on mouseup
    }
  });

  // Update toolbar position on scroll
  const container = document.getElementById('sf-document-container');
  if (container) {
    container.addEventListener('scroll', () => {
      if (floatingToolbar && floatingToolbar.style.display !== 'none') {
        updateFloatingToolbarPosition();
      }
    });
  }
}

// ============================================================================
// SELECTION HANDLING
// ============================================================================

function handleSelection() {
  if (document.querySelector('.sf-dialog-overlay.visible')) return;

  setTimeout(() => {
    if (document.querySelector('.sf-dialog-overlay.visible')) return;

    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (selection.anchorNode && isInsideUI(selection.anchorNode)) return;

    if (text.length > 0) {
      selectedText = text;
      try {
        selectionRange = selection.getRangeAt(0).cloneRange();
        showFloatingToolbar();
      } catch (e) {
        console.error('Could not get selection range', e);
      }
    } else {
      hideFloatingToolbar();
    }
  }, 10);
}

function isInsideUI(node) {
  if (!node) return false;
  let current = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
  while (current) {
    if (current.id === 'sf-top-toolbar' ||
        current.classList?.contains('sf-toolbar') ||
        current.classList?.contains('sf-dialog') ||
        current.classList?.contains('sf-dialog-overlay')) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

// ============================================================================
// FLOATING TOOLBAR
// ============================================================================

function showFloatingToolbar() {
  if (!floatingToolbar) {
    createFloatingToolbar();
  }
  floatingToolbar.style.display = 'flex';
  updateFloatingToolbarPosition();
}

function createFloatingToolbar() {
  floatingToolbar = document.createElement('div');
  floatingToolbar.className = 'sf-toolbar';

  const actions = [
    { label: 'B', cmd: 'bold' },
    { label: 'I', cmd: 'italic' },
    { separator: true },
    { label: 'H1', block: 'H1' },
    { label: 'H2', block: 'H2' },
    { separator: true },
    { label: 'Refine', action: 'refine' }
  ];

  actions.forEach(action => {
    if (action.separator) {
      const sep = document.createElement('div');
      sep.className = 'sf-toolbar-separator';
      floatingToolbar.appendChild(sep);
      return;
    }

    const btn = document.createElement('button');
    btn.className = 'sf-toolbar-btn';
    btn.textContent = action.label;

    btn.addEventListener('mousedown', (e) => e.preventDefault());

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (action.action === 'refine') {
        showRefineDialog();
      } else if (action.cmd) {
        document.execCommand(action.cmd, false, null);
      } else if (action.block) {
        document.execCommand('formatBlock', false, action.block);
      }
    });

    floatingToolbar.appendChild(btn);
  });

  document.body.appendChild(floatingToolbar);
}

function updateFloatingToolbarPosition() {
  if (!floatingToolbar || !selectionRange) return;

  const rect = selectionRange.getBoundingClientRect();
  const toolbarRect = floatingToolbar.getBoundingClientRect();
  const container = document.getElementById('sf-document-container');
  const containerRect = container?.getBoundingClientRect() || { top: 40 };

  // Position above selection
  let top = rect.top + window.scrollY - toolbarRect.height - 8;
  let left = rect.left + window.scrollX + (rect.width / 2) - (toolbarRect.width / 2);

  // If above viewport or toolbar, show below
  if (rect.top < containerRect.top + toolbarRect.height + 10) {
    top = rect.bottom + window.scrollY + 8;
    floatingToolbar.classList.add('sf-toolbar-below');
  } else {
    floatingToolbar.classList.remove('sf-toolbar-below');
  }

  // Keep in viewport horizontally
  if (left < 10) left = 10;
  if (left + toolbarRect.width > window.innerWidth - 10) {
    left = window.innerWidth - toolbarRect.width - 10;
  }

  floatingToolbar.style.top = `${top}px`;
  floatingToolbar.style.left = `${left}px`;
}

function hideFloatingToolbar() {
  if (floatingToolbar) {
    floatingToolbar.style.display = 'none';
  }
}

// ============================================================================
// IMAGE DIALOG
// ============================================================================

function showImageDialog() {
  if (!dialogElement) {
    createDialog();
  }

  const overlay = document.querySelector('.sf-dialog-overlay');
  const dialog = document.querySelector('.sf-dialog');

  dialog.innerHTML = `
    <h3>Insert Image</h3>
    <div style="display:flex; gap:8px; margin-bottom:12px;">
      <input type="text" class="sf-input" id="sf-img-path" placeholder="Image path (e.g., images/photo.jpg)" style="margin-bottom:0; min-height:auto; flex:1;">
      <button class="sf-btn sf-btn-secondary" id="sf-img-browse">Browse</button>
      <input type="file" id="sf-file-input" style="display:none;" accept="image/*">
    </div>
    <div class="sf-buttons">
      <button class="sf-btn sf-btn-secondary" id="sf-dialog-cancel">Cancel</button>
      <button class="sf-btn sf-btn-primary" id="sf-img-insert">Insert</button>
    </div>
  `;

  overlay.classList.add('visible');
  hideFloatingToolbar();

  const fileInput = dialog.querySelector('#sf-file-input');
  const pathInput = dialog.querySelector('#sf-img-path');

  dialog.querySelector('#sf-img-browse').addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) {
      pathInput.value = e.target.files[0].name;
    }
  });

  dialog.querySelector('#sf-img-insert').addEventListener('click', () => {
    const path = pathInput.value.trim();
    if (path) {
      insertImage(path);
      hideDialog();
    }
  });

  dialog.querySelector('#sf-dialog-cancel').addEventListener('click', hideDialog);
  pathInput.focus();
}

function insertImage(path) {
  const story = document.querySelector('.story');
  if (!story) return;

  const img = document.createElement('img');
  img.src = path;

  if (selectionRange) {
    selectionRange.deleteContents();
    selectionRange.insertNode(img);
    selectionRange.setStartAfter(img);
    selectionRange.collapse(true);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(selectionRange);
  } else {
    story.appendChild(img);
  }

  selectedText = "";
  hideFloatingToolbar();
}

// ============================================================================
// REFINE DIALOG
// ============================================================================

function showRefineDialog() {
  if (!dialogElement) {
    createDialog();
  } else {
    setupRefineDialogContent();
  }

  const overlay = document.querySelector('.sf-dialog-overlay');
  overlay.classList.add('visible');

  document.getElementById('sf-prompt').value = '';
  document.getElementById('sf-prompt').focus();
  hideFloatingToolbar();
}

function setupRefineDialogContent() {
  if (!dialogElement) return;

  dialogElement.innerHTML = `
    <textarea class="sf-input" id="sf-prompt" placeholder="How to refine..."></textarea>
    <div class="sf-dialog-row">
      <select class="sf-context-select" id="sf-context-select">
        <option value="selected">Selection</option>
        <option value="above">Above</option>
        <option value="full">Full</option>
      </select>
      <div style="flex:1"></div>
      <button class="sf-btn sf-btn-secondary" id="sf-dialog-cancel">Cancel</button>
      <button class="sf-btn sf-btn-primary" id="sf-dialog-submit">Refine</button>
    </div>
    <div class="sf-loading" id="sf-loading" style="display:none;">
      <div class="sf-spinner"></div>
      <span>Refining...</span>
    </div>
    <div class="sf-error" id="sf-error"></div>
  `;

  // Set current context mode
  dialogElement.querySelector('#sf-context-select').value = contextMode;

  // Context selection
  dialogElement.querySelector('#sf-context-select').addEventListener('change', (e) => {
    contextMode = e.target.value;
  });

  dialogElement.querySelector('#sf-dialog-cancel').addEventListener('click', hideDialog);
  dialogElement.querySelector('#sf-dialog-submit').addEventListener('click', handleRefineSubmit);
}

function createDialog() {
  const overlay = document.createElement('div');
  overlay.className = 'sf-dialog-overlay';

  dialogElement = document.createElement('div');
  dialogElement.className = 'sf-dialog';

  overlay.appendChild(dialogElement);
  document.body.appendChild(overlay);

  setupRefineDialogContent();

  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) hideDialog();
  });
}

function hideDialog() {
  const overlay = document.querySelector('.sf-dialog-overlay');
  if (overlay) overlay.classList.remove('visible');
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
    const { messages, userContent } = buildMessages(selectedText, prompt);

    hideDialog();
    showLoader();

    if (selectionRange) {
      selectionRange.deleteContents();

      // Create container for streaming content
      const container = document.createElement('span');
      container.className = 'sf-streaming';
      selectionRange.insertNode(container);

      let accumulated = '';
      const assistantResponse = await streamAPI(messages, (chunk) => {
        accumulated += chunk;
        container.innerHTML = marked.parse(accumulated);
      });

      // Store in conversation history
      conversationHistory.push({ role: 'user', content: userContent });
      conversationHistory.push({ role: 'assistant', content: assistantResponse });

      // Replace container with its children (remove wrapper span)
      const fragment = document.createDocumentFragment();
      while (container.firstChild) {
        fragment.appendChild(container.firstChild);
      }
      container.parentNode.replaceChild(fragment, container);

      selectedText = "";
      hideFloatingToolbar();
    }
  } catch (error) {
    showError(error.message);
    if (!document.querySelector('.sf-dialog-overlay.visible')) {
      alert('Error: ' + error.message);
    }
  } finally {
    hideLoader();
    submitBtn.disabled = false;
    promptInput.disabled = false;
    loading.style.display = 'none';
  }
}

async function streamAPI(messages, onChunk) {
  if (!API_KEY) {
    throw new Error('API key not set. Click "Set Key" in toolbar.');
  }

  const response = await fetch(API_URL, {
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
  let totalContent = "";
  let inputTokens = 0;
  let outputTokens = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "data: [DONE]") continue;
      if (trimmed.startsWith("data: ")) {
        try {
          const json = JSON.parse(trimmed.substring(6));
          const content = json.choices[0]?.delta?.content || "";
          if (content) {
            totalContent += content;
            onChunk(content);
          }
          // Track usage if provided
          if (json.usage) {
            inputTokens = json.usage.prompt_tokens || 0;
            outputTokens = json.usage.completion_tokens || 0;
          }
        } catch (e) {
          console.error("Parse error:", e);
        }
      }
    }
  }

  // Calculate cost
  const pricing = getCurrentModelPricing();
  // Estimate tokens if not provided (~4 chars per token)
  if (inputTokens === 0) inputTokens = Math.ceil(messages.reduce((acc, m) => acc + m.content.length, 0) / 4);
  if (outputTokens === 0) outputTokens = Math.ceil(totalContent.length / 4);

  // Update tokens
  threadTokens += inputTokens + outputTokens;
  updateTokensDisplay();

  // Update cost
  const cost = (inputTokens * pricing.inputPrice / 1000000) + (outputTokens * pricing.outputPrice / 1000000);
  sessionCost += cost;
  updateCostDisplay();

  return totalContent;
}

function showError(message) {
  const errorDiv = document.getElementById('sf-error');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
  }
}

function getTextAboveSelection() {
  if (!selectionRange) return '';
  const range = document.createRange();
  const story = document.querySelector('.story');
  if (!story) return '';
  range.selectNodeContents(story);
  range.setEnd(selectionRange.startContainer, selectionRange.startOffset);
  return range.toString();
}

function getFullDocumentText() {
  const story = document.querySelector('.story');
  return story ? story.innerText : '';
}

function buildMessages(selectedText, userPrompt) {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversationHistory  // include previous turns
  ];

  let content = '';
  if (contextMode === 'full') {
    const fullText = getFullDocumentText();
    content = `Full document:\n${fullText}\n\n---\nSelected text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  } else if (contextMode === 'above') {
    const aboveText = getTextAboveSelection();
    content = `Context (text above):\n${aboveText}\n\n---\nSelected text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  } else {
    content = `Text to refine:\n${selectedText}\n\nInstructions: ${userPrompt}`;
  }

  messages.push({ role: 'user', content: content });
  return { messages, userContent: content };
}

// ============================================================================
// SAVE
// ============================================================================

function saveStory() {
  const story = document.querySelector('.story');
  if (!story) {
    alert('No story element found');
    return;
  }

  const storyContent = story.innerHTML;
  const currentPath = window.location.pathname;
  const currentFilename = currentPath.split('/').pop() || 'story.html';

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Story</title>
  <style>
    body { margin: 0; padding: 40px; background: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .story { max-width: 800px; margin: 0 auto; background: white; padding: 60px; box-shadow: 0 1px 3px rgba(0,0,0,0.12); font-size: 11pt; line-height: 1.6; }
    .story h1 { font-size: 24pt; margin: 0 0 16px; }
    .story h2 { font-size: 18pt; margin: 24px 0 12px; }
    .story h3 { font-size: 14pt; margin: 20px 0 10px; }
    .story p { margin: 0 0 12px; }
    .story ul, .story ol { margin: 0 0 12px; padding-left: 24px; }
    .story li { margin: 4px 0; }
    .story b, .story strong { font-weight: 600; }
    .story img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <div class="story" contenteditable="true">${storyContent}</div>
  <script src="config.js"><\/script>
  <script src="marked.min.js"><\/script>
  <script src="storyfixer.js"><\/script>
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

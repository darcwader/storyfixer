// ============================================================================
// STORYFIXER - Simple AI Text Refinement Tool
// ============================================================================
// Usage: <script src="storyfixer.js"></script>

// ============================================================================
// CONFIGURATION
// ============================================================================

const SYSTEM_PROMPT = `You are a helpful writing assistant that refines and improves text based on user instructions.
Your goal is to enhance clarity, flow, and quality while maintaining the author's voice and intent.
Return ONLY the refined text as markdown. Use ## for headings, **bold**, *italic*, - for bullet lists, 1. for numbered lists.`;

// Prices per million tokens, context in thousands
// Each provider has its own API endpoint, key storage, and format
const PROVIDERS = {
  anthropic: {
    name: "Anthropic",
    apiUrl: "https://api.anthropic.com/v1/messages",
    keyName: "storyfixer_key_anthropic",
    signupUrl: "console.anthropic.com",
    apiFormat: "anthropic",
    models: [
      { id: "claude-opus-4-5-20250514", name: "Opus 4.5", inputPrice: 5, outputPrice: 25, context: 200 },
      { id: "claude-sonnet-4-5-20250514", name: "Sonnet 4.5", inputPrice: 3, outputPrice: 15, context: 200 }
    ]
  },
  google: {
    name: "Google",
    apiUrl: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    keyName: "storyfixer_key_google",
    signupUrl: "aistudio.google.com",
    apiFormat: "openai",
    models: [
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", inputPrice: 0.15, outputPrice: 0.6, context: 1000 }
    ]
  },
  openai: {
    name: "OpenAI",
    apiUrl: "https://api.openai.com/v1/chat/completions",
    keyName: "storyfixer_key_openai",
    signupUrl: "platform.openai.com",
    apiFormat: "openai",
    models: [
      { id: "gpt-5.2-chat", name: "GPT-5.2", inputPrice: 2.5, outputPrice: 10, context: 128 }
    ]
  },
  xai: {
    name: "xAI",
    apiUrl: "https://api.x.ai/v1/chat/completions",
    keyName: "storyfixer_key_xai",
    signupUrl: "console.x.ai",
    apiFormat: "openai",
    models: [
      { id: "grok-4-1-fast-non-reasoning", name: "Grok 4.1 Fast", inputPrice: 0.2, outputPrice: 0.5, context: 2000 },
      { id: "grok-4-1-fast-reasoning", name: "Grok 4.1 Fast Reasoning", inputPrice: 0.2, outputPrice: 0.5, context: 2000 },
      { id: "grok-4-fast-non-reasoning", name: "Grok 4 Fast", inputPrice: 0.2, outputPrice: 0.5, context: 2000 },
      { id: "grok-4-fast-reasoning", name: "Grok 4 Fast Reasoning", inputPrice: 0.2, outputPrice: 0.5, context: 2000 },
      { id: "grok-code-fast-1", name: "Grok Code Fast", inputPrice: 0.2, outputPrice: 1.5, context: 2000 },
      { id: "grok-4-0709", name: "Grok 4", inputPrice: 3, outputPrice: 15, context: 2000 }
    ]
  },
  deepseek: {
    name: "DeepSeek",
    apiUrl: "https://api.deepseek.com/chat/completions",
    keyName: "storyfixer_key_deepseek",
    signupUrl: "platform.deepseek.com",
    apiFormat: "openai",
    models: [
      { id: "deepseek-chat", name: "V3", inputPrice: 0.25, outputPrice: 0.38, context: 128 }
    ]
  },
  moonshot: {
    name: "Moonshot",
    apiUrl: "https://api.moonshot.cn/v1/chat/completions",
    keyName: "storyfixer_key_moonshot",
    signupUrl: "platform.moonshot.cn",
    apiFormat: "openai",
    models: [
      { id: "kimi-k2", name: "Kimi K2", inputPrice: 0.5, outputPrice: 2.4, context: 128 }
    ]
  },
  openrouter: {
    name: "OpenRouter",
    apiUrl: "https://openrouter.ai/api/v1/chat/completions",
    keyName: "storyfixer_key_openrouter",
    signupUrl: "openrouter.ai",
    apiFormat: "openai",
    models: [
      // Paid models
      { id: "anthropic/claude-sonnet-4.5", name: "Claude Sonnet 4.5", inputPrice: 3, outputPrice: 15, context: 200 },
      { id: "google/gemini-3-flash-preview", name: "Gemini 3 Flash", inputPrice: 0.5, outputPrice: 3, context: 1000 },
      { id: "x-ai/grok-4.1-fast", name: "Grok 4.1 Fast", inputPrice: 0.2, outputPrice: 0.5, context: 131 },
      { id: "deepseek/deepseek-v3.2", name: "DeepSeek V3.2", inputPrice: 0.25, outputPrice: 0.38, context: 128 },
      // Free models (marked with 🆓)
      { id: "meta-llama/llama-3.3-70b-instruct:free", name: "🆓 Llama 3.3 70B", inputPrice: 0, outputPrice: 0, context: 128 },
      { id: "mistralai/mistral-small-3.1-24b-instruct:free", name: "🆓 Mistral Small 3.1", inputPrice: 0, outputPrice: 0, context: 128 },
      { id: "qwen/qwen3-coder:free", name: "🆓 Qwen3 Coder", inputPrice: 0, outputPrice: 0, context: 262 },
      { id: "deepseek/deepseek-r1-0528:free", name: "🆓 DeepSeek R1", inputPrice: 0, outputPrice: 0, context: 164 },
      { id: "nousresearch/hermes-3-llama-3.1-405b:free", name: "🆓 Hermes 3 405B", inputPrice: 0, outputPrice: 0, context: 131 },
      { id: "openai/gpt-oss-120b:free", name: "🆓 GPT-OSS 120B", inputPrice: 0, outputPrice: 0, context: 131 },
      { id: "google/gemma-3-27b-it:free", name: "🆓 Gemma 3 27B", inputPrice: 0, outputPrice: 0, context: 131 },
      { id: "google/gemma-3-12b-it:free", name: "🆓 Gemma 3 12B", inputPrice: 0, outputPrice: 0, context: 33 },
      { id: "nvidia/nemotron-3-nano-30b-a3b:free", name: "🆓 Nemotron 3 Nano", inputPrice: 0, outputPrice: 0, context: 256 },
      { id: "stepfun/step-3.5-flash:free", name: "🆓 Step 3.5 Flash", inputPrice: 0, outputPrice: 0, context: 256 },
      { id: "z-ai/glm-4.5-air:free", name: "🆓 GLM 4.5 Air", inputPrice: 0, outputPrice: 0, context: 131 },
      { id: "arcee-ai/trinity-large-preview:free", name: "🆓 Trinity Large", inputPrice: 0, outputPrice: 0, context: 131 },
      { id: "upstage/solar-pro-3:free", name: "🆓 Solar Pro 3", inputPrice: 0, outputPrice: 0, context: 128 },
      { id: "qwen/qwen3-next-80b-a3b-instruct:free", name: "🆓 Qwen3 Next 80B", inputPrice: 0, outputPrice: 0, context: 262 },
      { id: "meta-llama/llama-3.2-3b-instruct:free", name: "🆓 Llama 3.2 3B", inputPrice: 0, outputPrice: 0, context: 131 },
      { id: "tngtech/tng-r1t-chimera:free", name: "🆓 TNG R1T Chimera", inputPrice: 0, outputPrice: 0, context: 164 }
    ]
  }
};

// Migrate old single API key to per-provider format
(function migrateKeys() {
  const oldKey = window.API_KEY || localStorage.getItem('storyfixer_api_key');
  if (oldKey && !localStorage.getItem('storyfixer_key_openrouter')) {
    localStorage.setItem('storyfixer_key_openrouter', oldKey);
  }
  if (window.STORYFIXER_KEYS) {
    for (const [provider, key] of Object.entries(window.STORYFIXER_KEYS)) {
      if (key && PROVIDERS[provider] && !localStorage.getItem(PROVIDERS[provider].keyName)) {
        localStorage.setItem(PROVIDERS[provider].keyName, key);
      }
    }
  }
})();

function getProviderApiKey() {
  const provider = PROVIDERS[currentProvider];
  if (!provider) return '';
  return localStorage.getItem(provider.keyName) || '';
}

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

// Code view state
let codeViewActive = false;

// Brainstorm panel state
let brainstormOpen = false;
let brainstormMessages = [];
let brainstormContextMode = 'selected';
let brainstormPanel = null;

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

    /* Code view textarea */
    #sf-code-editor {
      display: none;
      width: 100%;
      min-height: 1056px;
      padding: 24px;
      border: none;
      outline: none;
      font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
      font-size: 12px;
      line-height: 1.6;
      background: #1e1e1e;
      color: #d4d4d4;
      resize: none;
      tab-size: 2;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    /* Brainstorm Panel */
    #sf-brainstorm-panel {
      position: fixed;
      top: 40px;
      right: 0;
      width: 400px;
      bottom: 0;
      background: #fff;
      border-left: 1px solid #dadce0;
      box-shadow: -2px 0 8px rgba(0,0,0,0.08);
      display: none;
      flex-direction: column;
      z-index: 999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    #sf-brainstorm-panel.visible {
      display: flex;
    }

    #sf-brainstorm-panel.visible ~ #sf-document-container {
      right: 400px;
    }

    .sf-brainstorm-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid #dadce0;
      background: #f8f9fa;
    }

    .sf-brainstorm-header h3 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .sf-brainstorm-close {
      background: none;
      border: none;
      font-size: 20px;
      color: #666;
      cursor: pointer;
      padding: 0;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
    }

    .sf-brainstorm-close:hover {
      background: #e0e0e0;
    }

    .sf-brainstorm-context {
      padding: 10px 16px;
      border-bottom: 1px solid #e0e0e0;
      background: #fafafa;
    }

    .sf-brainstorm-context select {
      width: 100%;
      padding: 6px 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 12px;
      background: white;
      cursor: pointer;
    }

    .sf-brainstorm-context select:focus {
      outline: none;
      border-color: #1a73e8;
    }

    .sf-brainstorm-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .sf-brainstorm-message {
      max-width: 90%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.5;
      word-wrap: break-word;
    }

    .sf-brainstorm-message.user {
      align-self: flex-end;
      background: #1a73e8;
      color: white;
      border-bottom-right-radius: 4px;
    }

    .sf-brainstorm-message.assistant {
      align-self: flex-start;
      background: #f1f3f4;
      color: #333;
      border-bottom-left-radius: 4px;
    }

    .sf-brainstorm-message.assistant pre {
      background: #e8eaed;
      padding: 8px;
      border-radius: 4px;
      overflow-x: auto;
      margin: 8px 0;
    }

    .sf-brainstorm-message.assistant code {
      background: #e8eaed;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Monaco', 'Menlo', monospace;
      font-size: 12px;
    }

    .sf-brainstorm-input-area {
      padding: 12px 16px;
      border-top: 1px solid #dadce0;
      background: #f8f9fa;
    }

    .sf-brainstorm-input-row {
      display: flex;
      gap: 8px;
    }

    .sf-brainstorm-input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid #ddd;
      border-radius: 20px;
      font-size: 13px;
      font-family: inherit;
      resize: none;
      max-height: 120px;
      outline: none;
    }

    .sf-brainstorm-input:focus {
      border-color: #1a73e8;
    }

    .sf-brainstorm-send {
      background: #1a73e8;
      color: white;
      border: none;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .sf-brainstorm-send:hover:not(:disabled) {
      background: #1557b0;
    }

    .sf-brainstorm-send:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .sf-brainstorm-send svg {
      width: 20px;
      height: 20px;
    }

    .sf-brainstorm-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      gap: 8px;
    }

    .sf-brainstorm-loading .sf-spinner {
      width: 16px;
      height: 16px;
    }

    .sf-brainstorm-loading span {
      font-size: 12px;
      color: #666;
    }

    /* Adjust document layout when panel is open */
    #sf-document-container {
      transition: right 0.3s ease;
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

  const hasApiKey = !!getProviderApiKey();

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
    <div class="sf-top-divider"></div>
    <button class="sf-top-btn" id="sf-brainstorm-btn" title="Brainstorm">💡 Brainstorm</button>
    <div class="sf-top-divider"></div>
    <button class="sf-top-btn" id="sf-code-btn" title="Toggle HTML code view">&lt;/&gt; Code</button>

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
      <span id="sf-cost-prefix">$</span><span id="sf-cost-value">0.00</span>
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

  // Brainstorm button
  document.getElementById('sf-brainstorm-btn')?.addEventListener('click', toggleBrainstormPanel);

  // Code view button
  document.getElementById('sf-code-btn')?.addEventListener('click', toggleCodeView);

  // Provider selection
  document.getElementById('sf-provider-select')?.addEventListener('change', (e) => {
    currentProvider = e.target.value;
    localStorage.setItem('storyfixer_provider', currentProvider);
    updateModelDropdown();
    updateKeyButtonState();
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
  const prefixEl = document.getElementById('sf-cost-prefix');
  if (el) {
    const modelInfo = getCurrentModelPricing();
    const isFree = modelInfo.inputPrice === 0 && modelInfo.outputPrice === 0;
    if (isFree) {
      el.textContent = 'FREE';
      el.style.color = '#34a853';
      if (prefixEl) prefixEl.style.display = 'none';
    } else {
      el.textContent = sessionCost.toFixed(4);
      el.style.color = '';
      if (prefixEl) prefixEl.style.display = '';
    }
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
  const overlay = document.createElement('div');
  overlay.className = 'sf-dialog-overlay visible';
  overlay.style.pointerEvents = 'auto';
  overlay.style.background = 'rgba(0,0,0,0.3)';

  const dialog = document.createElement('div');
  dialog.className = 'sf-dialog';
  dialog.style.width = '440px';

  let fieldsHtml = '';
  for (const [key, provider] of Object.entries(PROVIDERS)) {
    const savedKey = localStorage.getItem(provider.keyName) || '';
    const masked = savedKey ? `${savedKey.substring(0, 8)}...${savedKey.slice(-4)}` : '';
    const isActive = key === currentProvider;
    fieldsHtml += `
      <div style="margin-bottom: 8px; padding: 6px 8px; border-radius: 6px; ${isActive ? 'background:#e8f0fe;' : ''}" id="sf-row-${key}">
        <label style="display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:600; color:#333; margin-bottom:3px;">
          <span>${provider.name} ${isActive ? '(active)' : ''} <span class="sf-has-key-badge" style="color:#34a853;font-weight:normal;${savedKey ? '' : 'display:none;'}">has key</span></span>
          <a href="https://${provider.signupUrl}" target="_blank" style="font-weight:normal; color:#1a73e8; text-decoration:none; font-size:11px;">${provider.signupUrl}</a>
        </label>
        <div style="display:flex; gap:4px; align-items:center;">
          <input type="password" class="sf-input" id="sf-key-${key}"
            placeholder="${masked || 'Enter API key'}"
            style="min-height:auto; margin-bottom:0; padding:7px 10px; font-size:12px; flex:1;">
          <button class="sf-key-delete" data-provider="${key}" title="Remove key"
            style="display:${savedKey ? 'flex' : 'none'}; align-items:center; justify-content:center; width:28px; height:28px; border:1px solid #ddd; border-radius:4px; background:#fff; color:#d93025; cursor:pointer; font-size:14px; flex-shrink:0;">&times;</button>
        </div>
      </div>
    `;
  }

  dialog.innerHTML = `
    <div style="font-size:14px; font-weight:600; margin-bottom:12px; color:#333;">API Keys</div>
    <div style="font-size:11px; color:#666; margin-bottom:10px;">Enter keys only for providers you want to use. Leave blank to keep existing key.</div>
    ${fieldsHtml}
    <div class="sf-buttons" style="margin-top: 12px;">
      <button class="sf-btn sf-btn-secondary" id="sf-keys-cancel">Cancel</button>
      <button class="sf-btn sf-btn-primary" id="sf-keys-save">Save</button>
    </div>
  `;

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  dialog.querySelector('#sf-keys-cancel').addEventListener('click', () => {
    document.body.removeChild(overlay);
  });

  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) document.body.removeChild(overlay);
  });

  dialog.querySelector('#sf-keys-save').addEventListener('click', () => {
    for (const [key, provider] of Object.entries(PROVIDERS)) {
      const input = dialog.querySelector(`#sf-key-${key}`);
      const value = input.value.trim();
      if (value) {
        localStorage.setItem(provider.keyName, value);
      }
    }
    document.body.removeChild(overlay);
    updateKeyButtonState();
  });

  dialog.querySelectorAll('.sf-key-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const providerKey = btn.dataset.provider;
      const provider = PROVIDERS[providerKey];
      localStorage.removeItem(provider.keyName);
      const row = dialog.querySelector(`#sf-row-${providerKey}`);
      row.querySelector('.sf-has-key-badge').style.display = 'none';
      row.querySelector(`#sf-key-${providerKey}`).placeholder = 'Enter API key';
      btn.style.display = 'none';
      updateKeyButtonState();
    });
  });

  // Focus the current provider's field
  const currentField = dialog.querySelector(`#sf-key-${currentProvider}`);
  if (currentField) currentField.focus();
}

function updateKeyButtonState() {
  const btn = document.getElementById('sf-key-btn');
  if (!btn) return;
  const hasKey = !!getProviderApiKey();
  btn.textContent = hasKey ? 'Keys' : 'Set Key';
  btn.style.color = hasKey ? '' : '#d93025';
}

// ============================================================================
// BRAINSTORM PANEL
// ============================================================================

function toggleBrainstormPanel() {
  if (brainstormOpen) {
    closeBrainstormPanel();
  } else {
    openBrainstormPanel();
  }
}

function openBrainstormPanel() {
  if (!brainstormPanel) {
    createBrainstormPanel();
  }
  brainstormOpen = true;
  brainstormPanel.classList.add('visible');
  updateBrainstormContext();
  scrollBrainstormToBottom();
}

function closeBrainstormPanel() {
  brainstormOpen = false;
  brainstormMessages = []; // Clear conversation when closing
  if (brainstormPanel) {
    brainstormPanel.classList.remove('visible');
    // Clear the DOM messages, leaving only the welcome message
    const container = document.getElementById('sf-brainstorm-messages');
    if (container) {
      container.innerHTML = `<div class="sf-brainstorm-message assistant" style="background:#e8f0fe; color:#1a73e8;">
        Hi! I can help you brainstorm about your document. Select text or choose a context mode, then ask me anything.
      </div>`;
    }
  }
}

function createBrainstormPanel() {
  brainstormPanel = document.createElement('div');
  brainstormPanel.id = 'sf-brainstorm-panel';
  
  brainstormPanel.innerHTML = `
    <div class="sf-brainstorm-header">
      <h3>Brainstorm</h3>
      <button class="sf-brainstorm-close" title="Close panel (clears conversation)">&times;</button>
    </div>
    <div class="sf-brainstorm-context">
      <select id="sf-brainstorm-context-select">
        <option value="selected">Selection</option>
        <option value="above">Above</option>
        <option value="full">Full</option>
      </select>
    </div>
    <div class="sf-brainstorm-messages" id="sf-brainstorm-messages">
      <div class="sf-brainstorm-message assistant" style="background:#e8f0fe; color:#1a73e8;">
        Hi! I can help you brainstorm about your document. Select text or choose a context mode, then ask me anything.
      </div>
    </div>
    <div class="sf-brainstorm-input-area">
      <div class="sf-brainstorm-input-row">
        <textarea class="sf-brainstorm-input" id="sf-brainstorm-input" placeholder="Ask me anything..." rows="1"></textarea>
        <button class="sf-brainstorm-send" id="sf-brainstorm-send" title="Send">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
          </svg>
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(brainstormPanel);
  
  // Attach event listeners
  brainstormPanel.querySelector('.sf-brainstorm-close').addEventListener('click', closeBrainstormPanel);
  
  const contextSelect = brainstormPanel.querySelector('#sf-brainstorm-context-select');
  contextSelect.value = brainstormContextMode;
  contextSelect.addEventListener('change', (e) => {
    brainstormContextMode = e.target.value;
    updateBrainstormContext();
  });
  
  const input = brainstormPanel.querySelector('#sf-brainstorm-input');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendBrainstormMessage();
    }
  });
  input.addEventListener('input', autoResizeBrainstormInput);
  
  brainstormPanel.querySelector('#sf-brainstorm-send').addEventListener('click', sendBrainstormMessage);
}

function autoResizeBrainstormInput(e) {
  const textarea = e.target;
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(120, textarea.scrollHeight) + 'px';
}

function updateBrainstormContext() {
  // This function can be used to show context info if needed
  // Currently just ensures we have fresh context when mode changes
}

function getBrainstormContextText() {
  const selection = window.getSelection();
  const selected = selection.toString().trim();
  
  if (brainstormContextMode === 'full') {
    return getFullDocumentText();
  } else if (brainstormContextMode === 'above') {
    return getTextAboveSelection();
  } else {
    return selected || getFullDocumentText();
  }
}

async function sendBrainstormMessage() {
  const input = document.getElementById('sf-brainstorm-input');
  const sendBtn = document.getElementById('sf-brainstorm-send');
  const message = input.value.trim();
  
  if (!message) return;
  
  // Check API key
  const apiKey = getProviderApiKey();
  if (!apiKey) {
    addBrainstormMessage('assistant', 'Please set an API key first. Click "Keys" in the toolbar.', true);
    return;
  }
  
  // Add user message
  addBrainstormMessage('user', message);
  input.value = '';
  input.style.height = 'auto';
  
  // Disable input while loading
  input.disabled = true;
  sendBtn.disabled = true;
  
  // Show loading
  showBrainstormLoading();
  
  try {
    const contextText = getBrainstormContextText();
    const contextPrefix = contextText ? `Context:\n${contextText}\n\n` : '';
    const userContent = `${contextPrefix}User: ${message}`;
    
    // Build messages with history
    const messages = [
      { 
        role: 'system', 
        content: `You are a helpful brainstorming assistant. Help the user think through ideas, provide suggestions, answer questions, and offer creative input about their writing. Be conversational and helpful. Context from their document is provided when available.` 
      },
      ...brainstormMessages.filter(m => m.role !== 'system').map(m => ({
        role: m.role,
        content: m.content
      })),
      { role: 'user', content: userContent }
    ];
    
    // Remove loading
    hideBrainstormLoading();
    
    // Stream response
    let accumulated = '';
    const assistantResponse = await streamBrainstormAPI(messages, (chunk) => {
      accumulated += chunk;
      updateLastBrainstormMessage(accumulated);
    });
    
    // Store in history
    brainstormMessages.push({ role: 'user', content: userContent });
    brainstormMessages.push({ role: 'assistant', content: assistantResponse });
    
  } catch (error) {
    hideBrainstormLoading();
    addBrainstormMessage('assistant', `Error: ${error.message}`, true);
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

async function streamBrainstormAPI(messages, onChunk) {
  const apiKey = getProviderApiKey();
  const provider = PROVIDERS[currentProvider];
  
  if (provider.apiFormat === 'anthropic') {
    return streamBrainstormAnthropic(messages, onChunk, apiKey, provider.apiUrl);
  } else {
    return streamBrainstormOpenAI(messages, onChunk, apiKey, provider.apiUrl);
  }
}

async function streamBrainstormOpenAI(messages, onChunk, apiKey, apiUrl) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: currentModel,
      messages: messages,
      temperature: 0.8,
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
        } catch (e) {
          console.error("Parse error:", e);
        }
      }
    }
  }
  
  return totalContent;
}

async function streamBrainstormAnthropic(messages, onChunk, apiKey, apiUrl) {
  const systemMsg = messages.find(m => m.role === 'system');
  const chatMessages = messages.filter(m => m.role !== 'system');
  
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: currentModel,
      max_tokens: 4096,
      system: systemMsg?.content || '',
      messages: chatMessages,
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
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('event:')) continue;
      if (trimmed.startsWith("data: ")) {
        try {
          const json = JSON.parse(trimmed.substring(6));
          if (json.type === 'content_block_delta' && json.delta?.text) {
            totalContent += json.delta.text;
            onChunk(json.delta.text);
          }
        } catch (e) {
          console.error("Parse error:", e);
        }
      }
    }
  }
  
  return totalContent;
}

function addBrainstormMessage(role, content, isError = false) {
  const messagesContainer = document.getElementById('sf-brainstorm-messages');
  if (!messagesContainer) return;
  
  const msgDiv = document.createElement('div');
  msgDiv.className = `sf-brainstorm-message ${role}`;
  if (isError) {
    msgDiv.style.background = '#fce8e8';
    msgDiv.style.color = '#d93025';
  }
  
  // Parse markdown for assistant messages
  if (role === 'assistant' && typeof marked !== 'undefined') {
    msgDiv.innerHTML = marked.parse(content);
  } else {
    msgDiv.textContent = content;
  }
  
  messagesContainer.appendChild(msgDiv);
  scrollBrainstormToBottom();
}

function updateLastBrainstormMessage(content) {
  const messagesContainer = document.getElementById('sf-brainstorm-messages');
  if (!messagesContainer) return;
  
  const lastMsg = messagesContainer.lastElementChild;
  if (lastMsg && lastMsg.classList.contains('assistant')) {
    if (typeof marked !== 'undefined') {
      lastMsg.innerHTML = marked.parse(content);
    } else {
      lastMsg.textContent = content;
    }
  } else {
    addBrainstormMessage('assistant', content);
  }
}

function showBrainstormLoading() {
  const messagesContainer = document.getElementById('sf-brainstorm-messages');
  if (!messagesContainer) return;
  
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'sf-brainstorm-loading';
  loadingDiv.id = 'sf-brainstorm-loading';
  loadingDiv.innerHTML = `
    <div class="sf-spinner"></div>
    <span>Thinking...</span>
  `;
  messagesContainer.appendChild(loadingDiv);
  scrollBrainstormToBottom();
}

function hideBrainstormLoading() {
  const loading = document.getElementById('sf-brainstorm-loading');
  if (loading) {
    loading.remove();
  }
}

function scrollBrainstormToBottom() {
  const messagesContainer = document.getElementById('sf-brainstorm-messages');
  if (messagesContainer) {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
}

// ============================================================================
// CODE VIEW
// ============================================================================

function toggleCodeView() {
  const story = document.querySelector('.story');
  const wrapper = document.getElementById('sf-document-wrapper');
  const btn = document.getElementById('sf-code-btn');
  if (!story || !wrapper) return;

  let editor = document.getElementById('sf-code-editor');

  if (!codeViewActive) {
    // Switch to code view
    if (!editor) {
      editor = document.createElement('textarea');
      editor.id = 'sf-code-editor';
      wrapper.appendChild(editor);
    }
    editor.value = story.innerHTML;
    story.style.display = 'none';
    editor.style.display = 'block';
    btn.style.background = '#1a73e8';
    btn.style.color = 'white';
    codeViewActive = true;
  } else {
    // Switch back to rich view — apply edits
    story.innerHTML = editor.value;
    editor.style.display = 'none';
    story.style.display = '';
    btn.style.background = '';
    btn.style.color = '';
    codeViewActive = false;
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
  const apiKey = getProviderApiKey();
  if (!apiKey) {
    const providerName = PROVIDERS[currentProvider]?.name || currentProvider;
    throw new Error(`API key not set for ${providerName}. Click "Keys" in toolbar.`);
  }

  const provider = PROVIDERS[currentProvider];
  if (provider.apiFormat === 'anthropic') {
    return streamAnthropic(messages, onChunk, apiKey, provider.apiUrl);
  } else {
    return streamOpenAI(messages, onChunk, apiKey, provider.apiUrl);
  }
}

async function streamOpenAI(messages, onChunk, apiKey, apiUrl) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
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
          if (json.usage) {
            console.log('[StoryFixer] OpenAI usage in chunk:', json.usage);
            inputTokens = json.usage.prompt_tokens || 0;
            outputTokens = json.usage.completion_tokens || 0;
          }
        } catch (e) {
          console.error("Parse error:", e);
        }
      }
    }
  }

  console.log('[StoryFixer] OpenAI stream done — inputTokens:', inputTokens, 'outputTokens:', outputTokens, '(0 means API did not return usage)');
  updateUsageStats(messages, totalContent, inputTokens, outputTokens);
  return totalContent;
}

async function streamAnthropic(messages, onChunk, apiKey, apiUrl) {
  // Anthropic Messages API: system is a separate field, not in messages array
  const systemMsg = messages.find(m => m.role === 'system');
  const chatMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: currentModel,
      max_tokens: 4096,
      system: systemMsg?.content || '',
      messages: chatMessages,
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
      if (!trimmed || trimmed.startsWith('event:')) continue;
      if (trimmed.startsWith("data: ")) {
        try {
          const json = JSON.parse(trimmed.substring(6));
          if (json.type === 'content_block_delta' && json.delta?.text) {
            totalContent += json.delta.text;
            onChunk(json.delta.text);
          } else if (json.type === 'message_start' && json.message?.usage) {
            inputTokens = json.message.usage.input_tokens || 0;
            console.log('[StoryFixer] Anthropic message_start usage:', json.message.usage);
          } else if (json.type === 'message_delta' && json.usage) {
            outputTokens = json.usage.output_tokens || 0;
            console.log('[StoryFixer] Anthropic message_delta usage:', json.usage);
          }
        } catch (e) {
          console.error("Parse error:", e);
        }
      }
    }
  }

  console.log('[StoryFixer] Anthropic stream done — inputTokens:', inputTokens, 'outputTokens:', outputTokens);
  updateUsageStats(messages, totalContent, inputTokens, outputTokens);
  return totalContent;
}

function updateUsageStats(messages, totalContent, inputTokens, outputTokens) {
  const pricing = getCurrentModelPricing();
  console.log('[StoryFixer] updateUsageStats called — raw inputTokens:', inputTokens, 'raw outputTokens:', outputTokens);
  if (inputTokens === 0) {
    inputTokens = Math.ceil(messages.reduce((acc, m) => acc + m.content.length, 0) / 4);
    console.log('[StoryFixer] inputTokens was 0, estimated from char count:', inputTokens, '(total chars:', messages.reduce((acc, m) => acc + m.content.length, 0), ')');
  }
  if (outputTokens === 0) {
    outputTokens = Math.ceil(totalContent.length / 4);
    console.log('[StoryFixer] outputTokens was 0, estimated from char count:', outputTokens, '(total chars:', totalContent.length, ')');
  }

  console.log('[StoryFixer] final inputTokens:', inputTokens, 'outputTokens:', outputTokens, 'threadTokens before:', threadTokens, 'after:', threadTokens + inputTokens + outputTokens);
  threadTokens += inputTokens + outputTokens;
  updateTokensDisplay();

  const cost = (inputTokens * pricing.inputPrice / 1000000) + (outputTokens * pricing.outputPrice / 1000000);
  console.log('[StoryFixer] pricing:', pricing, 'this request cost:', cost.toFixed(6), 'session total:', (sessionCost + cost).toFixed(6));
  sessionCost += cost;
  updateCostDisplay();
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

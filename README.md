# StoryFixer - AI-Powered Story Writing Tool

A simple, self-contained story writing tool with AI text refinement powered by OpenRouter (access to 200+ AI models).

## Setup

1. **Get an OpenRouter API key**
   - Sign up at [https://openrouter.ai](https://openrouter.ai)
   - Get your API key from the dashboard
   - Free models available, no credit card required to start

2. **Configure your API key** (choose one method)

   **Method A: Config file (Recommended)**
   - Copy the config template: `cp config.example.js config.js`
   - Open `config.js`
   - Add your key: `window.API_KEY = "sk-or-v1-your-key-here";`
   - Save the file
   - **Note**: `config.js` is gitignored and won't be committed

   **Method B: Browser storage (Alternative)**
   - Open any HTML file in your browser
   - Click "🔑 Set OpenRouter Key" in the control panel (bottom-right)
   - Enter your API key when prompted
   - Key is stored in browser's localStorage (persists across sessions)

3. **Start writing**
   - Open any `.html` file in your browser
   - Start typing in the editable area
   - Select text and use AI to refine it

## File Structure

```
/storyfixer/
  ├── config.js              # Your API key (gitignored, create from example)
  ├── config.example.js      # Config template (commit this)
  ├── storyfixer.js          # Main JavaScript
  ├── story-template.html    # Template for new stories
  ├── my-story.html          # Your story 1
  └── another-story.html     # Your story 2
```

**One config, multiple stories** - All HTML files load `config.js` then `storyfixer.js`

## Usage

### Writing
- Click anywhere and start typing
- Press Enter for new paragraphs
- Edit freely like a text editor

### AI Refinement
1. **Select** any text
2. A popup appears with options:
   - Choose AI model (see model list below)
   - Select context mode:
     - **Selected** - Only selected text (fast, focused)
     - **+ Above** - Includes text above for context
     - **Full doc** - Entire document for maximum context
3. **Type instructions**: "Make this more dramatic", "Fix grammar", etc.
4. Click **Refine**
5. **Accept** to replace or **Reject** to discard

### Threading
- **Continue conversation**: Refinements build on each other
- **New Thread** button: Start fresh conversation
- Thread info shows exchange count

### Control Panel
A floating control panel in the bottom-right shows:
- **Total Messages**: Number of AI requests sent
- **Total Tokens**: Cumulative tokens consumed (costs)
- **Current Thread**: Tokens used in active conversation
- **🔑 Set/Change Key**: Set or update your OpenRouter API key
- **💾 Save Story**: Download updated HTML file
- **New Thread**: Reset conversation and current thread tokens

**Features:**
- If no API key is set, shows a warning and "Set OpenRouter Key" button
- If key is set (from config.js or localStorage), shows "Change Key" to update it
- Displays key source (config.js or localStorage) when changing

**Keyboard shortcut**: Press `Ctrl+P` to show/hide the panel

### Saving
1. Click **💾 Save Story** in control panel (bottom-right)
2. Browser downloads updated HTML file
3. Replace old file with downloaded version
4. Your story + all edits are saved

## Tips

- Use **Selected** mode for quick fixes
- Use **+ Above** when refining later paragraphs (AI knows what happened before)
- Use **Full doc** when starting new thread for overall coherence
- Click **New Thread** to reset conversation and start fresh (resets current thread tokens)
- Save frequently (manual download)
- Try different models for different tasks (creative writing vs. editing)
- Monitor token usage in control panel to manage costs
- Use free models for experimentation, premium models for final polish
- Press `Ctrl+P` to hide control panel for distraction-free writing

## Features

- ✅ Self-contained HTML files
- ✅ One shared JS with embedded API key
- ✅ Multiple stories in same folder
- ✅ Access to 200+ AI models via OpenRouter
- ✅ Free models available
- ✅ Context-aware refinement
- ✅ Conversation threading
- ✅ **Token usage tracking** - Monitor costs in real-time
- ✅ **Control panel** - Quick stats and controls (Ctrl+P to toggle)
- ✅ No database, no server required
- ✅ Works offline (except AI calls)
- ✅ Portable and shareable

## Available Models

### Premium Models (Best Quality)
- **Claude 4.5 Sonnet** - Best overall for creative writing
- **Claude 4.5 Opus** - Most capable, best for complex narratives
- **Gemini 2.5 Pro** - 1M token context, great for long stories
- **Gemini 2.5 Flash** - Fast with 1M context
- **GPT-4o** - OpenAI's flagship
- **GPT-4o Mini** - Cheaper OpenAI option
- **Grok 4.1 Fast** - xAI's latest
- **Grok Code Fast** - Specialized for technical writing

### Free Models (No Cost)
- **Llama 4 Maverick** - 256K context, excellent free option
- **Mistral Small 3.1** - Good for general writing
- **Qwen3 235B** - Strong reasoning capabilities
- **Gemini 2.0 Flash Thinking** - Google's free thinking model
- **DeepSeek Chat** - Another solid free option

### Specialized
- **Claude 3.5 Sonnet** - Stable version for consistent results
- **MiniMax M2** - Creative and imaginative
- **Gemini 3 Pro Preview** - Latest Google preview

Default: Claude 4.5 Sonnet (best for creative writing)

## Cost

OpenRouter charges per token used. Many free models available, premium models typically:
- Input: $0.003-$0.015 per 1K tokens
- Output: $0.015-$0.075 per 1K tokens

Check [https://openrouter.ai/models](https://openrouter.ai/models) for current pricing.

## Creating New Stories

Copy `story-template.html` to create a new story:

```bash
cp story-template.html my-new-story.html
```

Your HTML files should include both scripts in this order:

```html
<script src="config.js"></script>
<script src="storyfixer.js"></script>
```

The `config.js` must load first to set the API key before `storyfixer.js` runs.

# StoryFixer - AI-Powered Story Writing Tool

A simple, self-contained story writing tool with AI text refinement powered by Grok.

## Setup

1. **Add your Grok API key**
   - Open `storyfixer.js`
   - Find line 10: `const API_KEY = "";`
   - Add your key: `const API_KEY = "xai-your-key-here";`
   - Save the file

2. **Start writing**
   - Open any `.html` file in your browser
   - Start typing in the editable area
   - Select text and use AI to refine it

## File Structure

```
/storyfixer/
  ├── storyfixer.js          # Shared JS (has your API key)
  ├── test.html             # Example story
  ├── my-story.html         # Your story 1
  └── another-story.html    # Your story 2
```

**One JS file, multiple stories** - Each HTML file references the same `storyfixer.js`

## Usage

### Writing
- Click anywhere and start typing
- Press Enter for new paragraphs
- Edit freely like a text editor

### AI Refinement
1. **Select** any text
2. A popup appears with options:
   - Choose AI model (Grok 4.1 Fast recommended)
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

### Saving
1. Click **💾 Save Story** button (bottom-right)
2. Browser downloads updated HTML file
3. Replace old file with downloaded version
4. Your story + all edits are saved

## Tips

- Use **Selected** mode for quick fixes
- Use **+ Above** when refining later paragraphs (AI knows what happened before)
- Use **Full doc** when starting new thread for overall coherence
- Click **New Thread** before using Full doc mode for best results
- Save frequently (manual download)

## Features

- ✅ Self-contained HTML files
- ✅ One shared JS with embedded API key
- ✅ Multiple stories in same folder
- ✅ Context-aware refinement
- ✅ Conversation threading
- ✅ No database, no server required
- ✅ Works offline (except AI calls)
- ✅ Portable and shareable

## Model Options

- **Grok 4.1 Fast (Reasoning)** - Best quality, slower
- **Grok 4.1 Fast** - Good quality, faster
- **Grok 4 Fast (Reasoning)** - Previous generation
- **Grok 4 Fast** - Previous generation, non-reasoning
- **Grok 4** - Original with 256K context
- **Grok 3** - Earlier generation, likely cheaper

Default: Grok 4.1 Fast (Reasoning)

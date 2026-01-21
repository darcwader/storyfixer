# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

StoryFixer is a browser-based AI writing tool that uses xAI Grok API to refine selected text. It's a self-contained client-side application with no build process or server requirements.

## Architecture

**Single-page app pattern**: Each story is a standalone HTML file that loads `storyfixer.js`.

**Key design decisions**:
- No toolbar - popup appears inline when text is selected
- API key stored in browser localStorage (entered via Settings in popup)
- Uses `contenteditable` for the writing area
- Preview with Accept/Reject before applying changes
- Conversation threading for iterative refinement

## Code Structure (storyfixer.js)

The file is organized into sections:
1. **Configuration** (lines 1-24) - System prompt, API URL, model list
2. **State** (lines 26-36) - Global variables for selection, conversation history, settings
3. **Initialization** (lines 38-45) - IIFE that injects styles and attaches listeners
4. **Styles** (lines 47-224) - CSS injected via JavaScript
5. **Event Listeners** (lines 226-277) - Selection handling, popup interactions
6. **Selection Handling** (lines 279-303) - Detects text selection, shows popup
7. **UI Controls** (lines 305-405) - `showPopup`, `hidePopup`, `updateThreadInfo`
8. **Context Building** (lines 407-454) - `getTextAboveSelection`, `buildMessages`
9. **API Interaction** (lines 456-485) - `callAPI` function
10. **Submit/Preview** (lines 487-576) - `handleSubmit`, `handleAccept`, `handleReject`

## Key Functions

- `showPopup()` - Creates and inserts popup inline after selected text
- `buildMessages(selectedText, userPrompt)` - Constructs prompt with optional context
- `callAPI(messages)` - Makes request to xAI Grok API
- `handleAccept()` - Replaces selected text with refined version
- `handleReject()` - Discards refinement, removes from conversation history

## Development

No build process. Open any HTML file directly in a browser:
1. Open `story-template.html` in browser
2. Select text to see the refinement popup
3. Click Settings to enter xAI API key
4. Make changes to `storyfixer.js` and refresh

## API Integration

Uses xAI Grok API (`https://api.x.ai/v1/chat/completions`). Available models: grok-3, grok-3-fast, grok-2, grok-2-vision.

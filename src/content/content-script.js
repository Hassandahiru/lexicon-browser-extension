// Lexicon Chrome Extension - Content Script

class LexiconContentScript {
    constructor() {
        this.selectedText = '';
        this.isEnabled = true;
        
        this.initializeContentScript();
        this.attachEventListeners();
    }

    initializeContentScript() {
        console.log('Lexicon content script loaded');
        this.createContextMenu();
    }

    createContextMenu() {
        // Context menu functionality will be handled by the service worker
        // This is just a placeholder for future text selection features
    }

    attachEventListeners() {
        // Listen for text selection
        document.addEventListener('mouseup', (e) => {
            this.handleTextSelection(e);
        });

        // Listen for messages from popup/background
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
        });
    }

    handleTextSelection(e) {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        if (selectedText && selectedText.length > 0 && selectedText.length < 100) {
            this.selectedText = selectedText;
            console.log('Text selected:', selectedText);
            // Future: Show floating action button or tooltip
        }
    }

    handleMessage(message, sender, sendResponse) {
        switch (message.action) {
            case 'getSelectedText':
                sendResponse({ text: this.selectedText });
                break;
            case 'addSelectedWord':
                this.addSelectedWordToVocabulary();
                sendResponse({ success: true });
                break;
            default:
                console.log('Unknown message:', message);
        }
    }

    addSelectedWordToVocabulary() {
        if (this.selectedText) {
            // Send message to popup/background to add the word
            chrome.runtime.sendMessage({
                action: 'addWord',
                word: this.selectedText.toLowerCase()
            });
        }
    }

    // Method to highlight added words on the page (future feature)
    highlightKnownWords() {
        // This would highlight words that are in the user's vocabulary
        console.log('Highlighting known words - feature coming soon');
    }
}

// Initialize content script
const lexiconContentScript = new LexiconContentScript();

export default LexiconContentScript;
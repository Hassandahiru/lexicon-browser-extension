// Lexicon Chrome Extension - Service Worker

class LexiconServiceWorker {
    constructor() {
        this.initializeServiceWorker();
        this.setupEventListeners();
    }

    initializeServiceWorker() {
        console.log('Lexicon service worker initialized');
        this.createContextMenus();
    }

    setupEventListeners() {
        // Extension installation/update
        chrome.runtime.onInstalled.addListener((details) => {
            this.handleInstallation(details);
        });

        // Context menu clicks
        chrome.contextMenus.onClicked.addListener((info, tab) => {
            this.handleContextMenuClick(info, tab);
        });

        // Messages from content script or popup
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true; // Keep message channel open for async response
        });

        // Tab updates (for future features)
        chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
            this.handleTabUpdate(tabId, changeInfo, tab);
        });
    }

    handleInstallation(details) {
        console.log('Extension installed/updated:', details.reason);
        
        if (details.reason === 'install') {
            // First time installation
            this.setupDefaultData();
        } else if (details.reason === 'update') {
            // Extension update
            console.log('Extension updated from version:', details.previousVersion);
        }
    }

    async setupDefaultData() {
        try {
            // Create default bucket if it doesn't exist
            // This would interact with the database service
            console.log('Setting up default data for new installation');
        } catch (error) {
            console.error('Error setting up default data:', error);
        }
    }

    createContextMenus() {
        // Remove existing context menus
        chrome.contextMenus.removeAll(() => {
            // Add word to vocabulary context menu
            chrome.contextMenus.create({
                id: 'addToVocabulary',
                title: 'Add "%s" to Lexicon',
                contexts: ['selection'],
                documentUrlPatterns: ['http://*/*', 'https://*/*']
            });

            // Look up word context menu
            chrome.contextMenus.create({
                id: 'lookupWord',
                title: 'Look up "%s" in Lexicon',
                contexts: ['selection'],
                documentUrlPatterns: ['http://*/*', 'https://*/*']
            });
        });
    }

    handleContextMenuClick(info, tab) {
        const selectedText = info.selectionText;
        
        if (!selectedText) return;

        switch (info.menuItemId) {
            case 'addToVocabulary':
                this.addWordFromContextMenu(selectedText, tab);
                break;
            case 'lookupWord':
                this.lookupWordFromContextMenu(selectedText, tab);
                break;
        }
    }

    async addWordFromContextMenu(word, tab) {
        try {
            // Send message to content script or popup
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'addWordFromContext',
                word: word.toLowerCase().trim()
            });

            // Show notification
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'src/assets/icons/icon48.png',
                title: 'Lexicon',
                message: `Added "${word}" to your vocabulary!`
            });

        } catch (error) {
            console.error('Error adding word from context menu:', error);
        }
    }

    async lookupWordFromContextMenu(word, tab) {
        try {
            // Open popup or send message to lookup word
            console.log(`Looking up word: ${word}`);
            
            // Future: Could open a small popup window with word definition
            
        } catch (error) {
            console.error('Error looking up word:', error);
        }
    }

    handleMessage(message, sender, sendResponse) {
        switch (message.action) {
            case 'addWord':
                this.handleAddWordRequest(message, sender, sendResponse);
                break;
            case 'getTabInfo':
                this.handleGetTabInfo(sender, sendResponse);
                break;
            default:
                console.log('Unknown message in service worker:', message);
                sendResponse({ error: 'Unknown action' });
        }
    }

    async handleAddWordRequest(message, sender, sendResponse) {
        try {
            const word = message.word;
            console.log('Service worker received add word request:', word);
            
            // Future: Could handle the word addition logic here
            // For now, just acknowledge the request
            sendResponse({ success: true, word });
            
        } catch (error) {
            console.error('Error handling add word request:', error);
            sendResponse({ error: error.message });
        }
    }

    handleGetTabInfo(sender, sendResponse) {
        if (sender.tab) {
            sendResponse({
                tabId: sender.tab.id,
                url: sender.tab.url,
                title: sender.tab.title
            });
        } else {
            sendResponse({ error: 'No tab information available' });
        }
    }

    handleTabUpdate(tabId, changeInfo, tab) {
        // Future: Could be used for features like:
        // - Highlighting known words when page loads
        // - Tracking reading progress
        // - Auto-detecting new vocabulary
        
        if (changeInfo.status === 'complete' && tab.url) {
            console.log('Tab loaded:', tab.url);
        }
    }

    // Future: Periodic background tasks
    setupPeriodicTasks() {
        // Could be used for:
        // - Vocabulary review reminders
        // - Data sync
        // - Cache cleanup
    }

    // Future: Handle alarms for scheduled tasks
    handleAlarm(alarm) {
        console.log('Alarm triggered:', alarm.name);
        
        switch (alarm.name) {
            case 'vocabularyReview':
                this.triggerVocabularyReview();
                break;
            case 'cacheCleanup':
                this.cleanupCache();
                break;
        }
    }

    triggerVocabularyReview() {
        // Future: Trigger vocabulary review notification
        console.log('Vocabulary review time');
    }

    cleanupCache() {
        // Future: Clean up cached data
        console.log('Cleaning up cache');
    }
}

// Initialize service worker
const lexiconServiceWorker = new LexiconServiceWorker();

// Handle alarms (if implemented)
chrome.alarms?.onAlarm.addListener((alarm) => {
    lexiconServiceWorker.handleAlarm(alarm);
});

export default LexiconServiceWorker;
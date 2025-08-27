// Lexicon Chrome Extension - Service Worker
import dbService from '../core/services/DatabaseService.js';
import dictionaryService from '../core/services/DictionaryService.js';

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

    async createContextMenus() {
        // Remove existing context menus
        chrome.contextMenus.removeAll(async () => {
            // Main parent menu for adding words
            chrome.contextMenus.create({
                id: 'addToLexicon',
                title: 'Add "%s" to Lexicon',
                contexts: ['selection'],
                documentUrlPatterns: ['http://*/*', 'https://*/*']
            });

            // Default bucket option
            chrome.contextMenus.create({
                id: 'addToDefault',
                parentId: 'addToLexicon',
                title: 'Add to Default',
                contexts: ['selection'],
                documentUrlPatterns: ['http://*/*', 'https://*/*']
            });

            // Separator
            chrome.contextMenus.create({
                id: 'separator1',
                parentId: 'addToLexicon',
                type: 'separator',
                contexts: ['selection'],
                documentUrlPatterns: ['http://*/*', 'https://*/*']
            });

            // Load buckets and create submenu items
            try {
                const buckets = await dbService.getAllBuckets();
                buckets.forEach(bucket => {
                    chrome.contextMenus.create({
                        id: `bucket_${bucket.id}`,
                        parentId: 'addToLexicon',
                        title: bucket.name,
                        contexts: ['selection'],
                        documentUrlPatterns: ['http://*/*', 'https://*/*']
                    });
                });

                // Add separator and options
                chrome.contextMenus.create({
                    id: 'separator2',
                    parentId: 'addToLexicon',
                    type: 'separator',
                    contexts: ['selection'],
                    documentUrlPatterns: ['http://*/*', 'https://*/*']
                });

                // Open full app option
                chrome.contextMenus.create({
                    id: 'openLexicon',
                    parentId: 'addToLexicon',
                    title: 'Open Lexicon',
                    contexts: ['selection'],
                    documentUrlPatterns: ['http://*/*', 'https://*/*']
                });

            } catch (error) {
                console.error('Error creating bucket context menus:', error);
            }

            // Look up word context menu (separate from add menu)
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

        const menuId = info.menuItemId;

        if (menuId === 'addToDefault') {
            this.addWordFromContextMenu(selectedText, tab, null);
        } else if (menuId.startsWith('bucket_')) {
            const bucketId = parseInt(menuId.replace('bucket_', ''));
            this.addWordFromContextMenu(selectedText, tab, bucketId);
        } else if (menuId === 'lookupWord') {
            this.lookupWordFromContextMenu(selectedText, tab);
        } else if (menuId === 'openLexicon') {
            this.openLexiconApp(selectedText);
        }
    }

    async addWordFromContextMenu(word, tab, bucketId = null) {
        try {
            console.log(`Adding word "${word}" to ${bucketId ? `bucket ${bucketId}` : 'default bucket'}`);
            
            const normalizedWord = word.toLowerCase().trim();
            
            // Check for existing word
            const existingWord = await dbService.getWordByTerm(normalizedWord);
            if (existingWord) {
                chrome.notifications.create({
                    type: 'basic',
                    iconUrl: 'src/assets/icons/icon48.png',
                    title: 'Lexicon',
                    message: `"${word}" is already in your vocabulary!`
                });
                return;
            }

            // Fetch definition from dictionary API
            const definition = await dictionaryService.fetchDefinition(normalizedWord);
            if (!definition) {
                chrome.notifications.create({
                    type: 'basic',
                    iconUrl: 'src/assets/icons/icon48.png',
                    title: 'Lexicon',
                    message: `Could not find definition for "${word}". Please check spelling.`
                });
                return;
            }

            // Convert to word model format
            const wordData = dictionaryService.toWordModelFormat(definition);
            wordData.term = normalizedWord;
            
            // Set bucket if specified
            if (bucketId) {
                wordData.bucket = bucketId;
            }

            // Add source information
            wordData.source = {
                url: tab.url,
                title: tab.title,
                addedVia: 'context_menu',
                timestamp: new Date().toISOString()
            };

            // Add word to database
            const newWord = await dbService.addWord(wordData);
            
            // Get bucket name for notification
            let bucketName = 'default';
            if (bucketId) {
                const bucket = await dbService.getBucket(bucketId);
                bucketName = bucket ? bucket.name : 'unknown bucket';
            }

            // Show success notification
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'src/assets/icons/icon48.png',
                title: 'Lexicon',
                message: `Added "${word}" to ${bucketName}!`
            });

            // Refresh context menus in case buckets have changed
            this.createContextMenus();

            // Notify all open extension pages about the word addition
            this.broadcastWordAddition(newWord);

        } catch (error) {
            console.error('Error adding word from context menu:', error);
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'src/assets/icons/icon48.png',
                title: 'Lexicon',
                message: `Failed to add "${word}". ${error.message}`
            });
        }
    }

    async lookupWordFromContextMenu(word, tab) {
        try {
            console.log(`Looking up word: ${word}`);
            
            // Check if word exists in vocabulary
            const normalizedWord = word.toLowerCase().trim();
            const existingWord = await dbService.getWordByTerm(normalizedWord);
            
            if (existingWord) {
                // Word exists - open Lexicon with search term
                this.openLexiconApp(word);
            } else {
                // Word doesn't exist - show notification
                chrome.notifications.create({
                    type: 'basic',
                    iconUrl: 'src/assets/icons/icon48.png',
                    title: 'Lexicon',
                    message: `"${word}" is not in your vocabulary yet. Add it first!`
                });
            }
            
        } catch (error) {
            console.error('Error looking up word:', error);
        }
    }

    async openLexiconApp(searchTerm = '') {
        try {
            // Open the options page
            chrome.runtime.openOptionsPage();
            
            // Store search term for the options page to use
            if (searchTerm) {
                await chrome.storage.local.set({ 
                    lexiconSearchTerm: searchTerm,
                    lexiconOpenTimestamp: Date.now()
                });
            }
        } catch (error) {
            console.error('Error opening Lexicon app:', error);
        }
    }

    async broadcastWordAddition(word) {
        try {
            // Use runtime messaging to notify all extension contexts
            chrome.runtime.sendMessage({
                action: 'wordAdded',
                word: word
            }).catch(() => {
                // Ignore if no receivers (normal if no extension pages are open)
            });

        } catch (error) {
            console.error('Error broadcasting word addition:', error);
        }
    }

    async broadcastBucketUpdate() {
        try {
            // Update context menus first
            this.createContextMenus();

            // Use runtime messaging to notify all extension contexts
            chrome.runtime.sendMessage({
                action: 'bucketsUpdated'
            }).catch(() => {
                // Ignore if no receivers (normal if no extension pages are open)
            });

        } catch (error) {
            console.error('Error broadcasting bucket update:', error);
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
            case 'refreshContextMenus':
                this.createContextMenus();
                this.broadcastBucketUpdate();
                sendResponse({ success: true });
                break;
            case 'addWordFromContext':
                this.handleAddWordFromContentScript(message, sender, sendResponse);
                break;
            default:
                console.log('Unknown message in service worker:', message);
                sendResponse({ error: 'Unknown action' });
        }
    }

    async handleAddWordFromContentScript(message, sender, sendResponse) {
        try {
            const { word, bucketId } = message;
            await this.addWordFromContextMenu(word, sender.tab, bucketId);
            sendResponse({ success: true });
        } catch (error) {
            console.error('Error handling add word from content script:', error);
            sendResponse({ error: error.message });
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
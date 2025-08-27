// Lexicon Chrome Extension - Popup Script
import dbService from '../core/services/DatabaseService.js';
import dictionaryService from '../core/services/DictionaryService.js';
import aiService from '../core/services/AIService.js';

class LexiconPopup {
    constructor() {
        this.initializeElements();
        this.attachEventListeners();
        this.setupMessageListeners();
        this.loadInitialData();
    }

    initializeElements() {
        // Form elements
        this.addWordForm = document.getElementById('addWordForm');
        this.wordInput = document.getElementById('wordInput');
        this.bucketSelect = document.getElementById('bucketSelect');
        this.addWordBtn = document.getElementById('addWordBtn');
        this.errorMessage = document.getElementById('errorMessage');

        // Stats elements
        this.totalWords = document.getElementById('totalWords');
        this.todayWords = document.getElementById('todayWords');
        this.thisWeek = document.getElementById('thisWeek');

        // Recent words
        this.recentList = document.getElementById('recentList');
        this.emptyRecent = document.getElementById('emptyRecent');
        this.recentSection = document.getElementById('recentSection');

        // Buttons
        this.openFullApp = document.getElementById('openFullApp');
        this.viewAllBtn = document.getElementById('viewAllBtn');

        // Modal
        this.successModal = document.getElementById('successModal');
        this.successMessage = document.getElementById('successMessage');
        this.loadingOverlay = document.getElementById('loadingOverlay');
    }

    attachEventListeners() {
        // Form submission
        this.addWordForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddWord();
        });

        // Open full app
        this.openFullApp?.addEventListener('click', () => this.openFullApp_());
        this.viewAllBtn?.addEventListener('click', () => this.openFullApp_());

        // Clear error on input
        this.wordInput?.addEventListener('input', () => {
            this.clearError();
        });

        // Close success modal on click
        this.successModal?.addEventListener('click', (e) => {
            if (e.target === this.successModal || e.target.classList.contains('lexicon-modal__content')) {
                this.hideSuccessModal();
            }
        });
    }

    setupMessageListeners() {
        // Listen for messages from service worker about words added via context menu
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.action === 'wordAdded') {
                this.handleWordAdded(message.word);
                sendResponse({ success: true });
            }
        });
    }

    async handleWordAdded(word) {
        try {
            console.log('Word added via context menu, refreshing popup:', word);
            
            // Refresh all data to show updated counts and recent words
            await Promise.all([
                this.loadStats(),
                this.loadRecentWords()
            ]);
            
        } catch (error) {
            console.error('Error handling word addition in popup:', error);
        }
    }

    async loadInitialData() {
        try {
            this.showLoading(true);
            await Promise.all([
                this.loadStats(),
                this.loadBuckets(),
                this.loadRecentWords()
            ]);
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showError('Failed to load data. Please try refreshing.');
        } finally {
            this.showLoading(false);
        }
    }

    async loadStats() {
        try {
            const allWords = await dbService.getAllWords();
            const total = allWords.length;
            
            // Count words added today
            const today = new Date();
            const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const todayCount = allWords.filter(word => 
                new Date(word.dateAdded) >= todayStart
            ).length;

            // Count words added this week
            const weekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            const weekCount = allWords.filter(word => 
                new Date(word.dateAdded) >= weekStart
            ).length;

            // Update UI
            if (this.totalWords) this.totalWords.textContent = total;
            if (this.todayWords) this.todayWords.textContent = todayCount;
            if (this.thisWeek) this.thisWeek.textContent = weekCount;
            
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async loadBuckets() {
        try {
            const buckets = await dbService.getAllBuckets();
            
            if (this.bucketSelect) {
                // Clear existing options except first
                while (this.bucketSelect.children.length > 1) {
                    this.bucketSelect.removeChild(this.bucketSelect.lastChild);
                }

                // Add bucket options
                buckets.forEach(bucket => {
                    const option = document.createElement('option');
                    option.value = bucket.id;
                    option.textContent = bucket.name;
                    this.bucketSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading buckets:', error);
        }
    }

    async loadRecentWords() {
        try {
            const allWords = await dbService.getAllWords();
            const recentWords = allWords
                .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
                .slice(0, 5);

            if (!this.recentList) return;

            this.recentList.innerHTML = '';

            if (recentWords.length === 0) {
                this.recentSection?.classList.add('hidden');
                this.emptyRecent?.classList.remove('hidden');
                return;
            }

            this.recentSection?.classList.remove('hidden');
            this.emptyRecent?.classList.add('hidden');

            recentWords.forEach(word => {
                const item = document.createElement('div');
                item.className = 'lexicon-recent-item';
                
                const wordSpan = document.createElement('span');
                wordSpan.className = 'lexicon-recent-word';
                wordSpan.textContent = this.capitalizeFirst(word.term);

                const timeSpan = document.createElement('span');
                timeSpan.className = 'lexicon-recent-time';
                timeSpan.textContent = this.formatDate(word.dateAdded);

                item.appendChild(wordSpan);
                item.appendChild(timeSpan);

                // Click to open full app with this word
                item.addEventListener('click', () => {
                    this.openFullApp_(word.term);
                });

                this.recentList.appendChild(item);
            });

        } catch (error) {
            console.error('Error loading recent words:', error);
        }
    }

    async handleAddWord() {
        const word = this.wordInput?.value?.trim().toLowerCase();
        if (!word) {
            this.showError('Please enter a word');
            this.wordInput?.focus();
            return;
        }

        // Basic validation
        if (!/^[a-zA-Z\s-']+$/.test(word)) {
            this.showError('Please enter a valid word (letters only)');
            return;
        }

        this.setButtonLoading(true);
        this.clearError();

        try {
            console.log('Processing word for addition...');
            const normalizedWord = word.toLowerCase().trim();

            // Fetch definition from dictionary API
            const definition = await dictionaryService.fetchDefinition(word);
            if (!definition) {
                throw new Error('Word not found in dictionary. Please check spelling.');
            }

            const wordData = dictionaryService.toWordModelFormat(definition);
            
            // Ensure consistent lowercase storage
            if (wordData && wordData.term) {
                wordData.term = normalizedWord;
            }
            
            // Set bucket if selected
            if (this.bucketSelect?.value) {
                wordData.bucket = parseInt(this.bucketSelect.value);
            }

            // Add word to database
            const newWord = await dbService.addWord(wordData);
            
            // Generate AI sentence (async, don't wait)
            this.generateSentenceForWord(newWord.id, word);
            
            // Show success and update UI
            this.showSuccessModal(this.capitalizeFirst(word));
            this.clearForm();
            
            // Reload data
            await Promise.all([
                this.loadStats(),
                this.loadRecentWords()
            ]);

        } catch (error) {
            console.error('Error adding word:', error);
            this.showError(error.message || 'Failed to add word. Please try again.');
        } finally {
            this.setButtonLoading(false);
        }
    }

    async generateSentenceForWord(wordId, term) {
        try {
            const sentence = await aiService.generateSentence(term);
            if (sentence) {
                await dbService.addSentence({
                    wordId,
                    sentence,
                    source: 'ai_generated',
                    dateAdded: new Date().toISOString()
                });
            }
        } catch (error) {
            console.warn('Failed to generate AI sentence:', error);
        }
    }

    setButtonLoading(loading) {
        if (!this.addWordBtn) return;
        
        this.addWordBtn.disabled = loading;
        
        if (loading) {
            this.addWordBtn.innerHTML = `
                <div class="lexicon-spinner"></div>
                Adding...
            `;
        } else {
            this.addWordBtn.innerHTML = `
                <span class="lexicon-icon">+</span>
                Add Word
            `;
        }
    }

    showLoading(show) {
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.toggle('hidden', !show);
        }
    }

    showError(message) {
        if (this.errorMessage) {
            this.errorMessage.textContent = message;
        }
        if (this.wordInput) {
            this.wordInput.style.borderColor = '#dc2626';
        }
    }

    clearError() {
        if (this.errorMessage) {
            this.errorMessage.textContent = '';
        }
        if (this.wordInput) {
            this.wordInput.style.borderColor = '';
        }
    }

    showSuccessModal(word) {
        if (this.successMessage) {
            this.successMessage.textContent = `"${word}" added successfully!`;
        }
        if (this.successModal) {
            this.successModal.classList.remove('hidden');
            
            // Auto-hide after 2 seconds
            setTimeout(() => {
                this.hideSuccessModal();
            }, 2000);
        }
    }

    hideSuccessModal() {
        if (this.successModal) {
            this.successModal.classList.add('hidden');
        }
    }

    clearForm() {
        if (this.wordInput) {
            this.wordInput.value = '';
            this.wordInput.focus();
        }
        if (this.bucketSelect) {
            this.bucketSelect.value = '';
        }
        this.clearError();
    }

    openFullApp_(searchTerm = '') {
        // Open the options page
        chrome.runtime.openOptionsPage();
        
        // Store search term for the options page to use
        if (searchTerm) {
            chrome.storage.local.set({ 
                lexiconSearchTerm: searchTerm,
                lexiconOpenTimestamp: Date.now()
            });
        }
        
        // Close popup
        window.close();
    }

    formatDate(dateString) {
        if (!dateString) return '';
        
        const now = new Date();
        const date = new Date(dateString);
        const diffTime = Math.abs(now - date);
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return date.toLocaleDateString();
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new LexiconPopup();
});

export default LexiconPopup;
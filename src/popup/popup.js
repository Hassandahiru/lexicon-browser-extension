// Lexicon Chrome Extension - Simplified Popup Script
import dbService from '../core/services/DatabaseService.js';
import dictionaryService from '../core/services/DictionaryService.js';
import aiService from '../core/services/AIService.js';

class LexiconPopup {
    constructor() {
        this.initializeElements();
        this.attachEventListeners();
        this.loadInitialData();
    }

    initializeElements() {
        // Form elements
        this.wordInput = document.getElementById('wordInput');
        this.bucketInput = document.getElementById('bucketInput');
        this.addWordBtn = document.getElementById('addWordBtn');
        this.addWordLoader = document.getElementById('addWordLoader');
        this.addWordIcon = document.getElementById('addWordIcon');
        this.addWordText = document.getElementById('addWordText');
        this.wordInputError = document.getElementById('wordInputError');

        // Stats and display elements
        this.totalWordsCount = document.getElementById('totalWordsCount');
        this.todayCount = document.getElementById('todayCount');
        this.recentWordsList = document.getElementById('recentWordsList');
        this.successMessage = document.getElementById('successMessage');
        this.successText = document.getElementById('successText');

        // Buttons
        this.openFullAppBtn = document.getElementById('openFullAppBtn');
        this.viewAllWordsBtn = document.getElementById('viewAllWordsBtn');
        this.notificationContainer = document.getElementById('notificationContainer');
    }

    attachEventListeners() {
        // Add word functionality
        this.addWordBtn?.addEventListener('click', () => this.handleAddWord());
        this.wordInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleAddWord();
            }
        });

        // Open full app
        this.openFullAppBtn?.addEventListener('click', () => this.openFullApp());
        this.viewAllWordsBtn?.addEventListener('click', () => this.openFullApp());

        // Clear error on input
        this.wordInput?.addEventListener('input', () => {
            this.clearError();
        });
    }

    async loadInitialData() {
        try {
            await this.loadStats();
            await this.loadBuckets();
            await this.loadRecentWords();
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    async loadStats() {
        try {
            const stats = await dbService.getStats();
            
            if (this.totalWordsCount) {
                this.totalWordsCount.textContent = stats.totalWords;
            }

            // Count words added today
            const today = new Date();
            const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const allWords = await dbService.getAllWords();
            const todayWords = allWords.filter(word => 
                new Date(word.dateAdded) >= todayStart
            );
            
            if (this.todayCount) {
                this.todayCount.textContent = todayWords.length;
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async loadBuckets() {
        try {
            const buckets = await dbService.getAllBuckets();
            
            if (this.bucketInput) {
                // Clear existing options (except first)
                while (this.bucketInput.children.length > 1) {
                    this.bucketInput.removeChild(this.bucketInput.lastChild);
                }

                // Add bucket options
                buckets.forEach(bucket => {
                    const option = document.createElement('option');
                    option.value = bucket.id;
                    option.textContent = bucket.name;
                    this.bucketInput.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading buckets:', error);
        }
    }

    async loadRecentWords() {
        try {
            const allWords = await dbService.getAllWords();
            const recentWords = allWords.slice(0, 5); // Get 5 most recent

            if (this.recentWordsList) {
                this.recentWordsList.innerHTML = '';

                if (recentWords.length === 0) {
                    const emptyState = document.createElement('p');
                    emptyState.className = 'md-body-2';
                    emptyState.style.color = 'var(--md-on-surface-variant)';
                    emptyState.style.textAlign = 'center';
                    emptyState.style.padding = 'var(--md-spacing-4)';
                    emptyState.textContent = 'No words added yet';
                    this.recentWordsList.appendChild(emptyState);
                    return;
                }

                recentWords.forEach(word => {
                    const item = document.createElement('div');
                    item.className = 'lexicon-recent-item';
                    
                    const wordSpan = document.createElement('span');
                    wordSpan.className = 'lexicon-recent-item__word';
                    wordSpan.textContent = word.term;

                    const dateSpan = document.createElement('span');
                    dateSpan.className = 'lexicon-recent-item__date';
                    dateSpan.textContent = this.formatDate(word.dateAdded);

                    item.appendChild(wordSpan);
                    item.appendChild(dateSpan);

                    // Click to open full app with this word
                    item.addEventListener('click', () => {
                        this.openFullApp(word.term);
                    });

                    this.recentWordsList.appendChild(item);
                });
            }
        } catch (error) {
            console.error('Error loading recent words:', error);
        }
    }

    async handleAddWord() {
        const word = this.wordInput?.value?.trim().toLowerCase();
        if (!word) {
            this.showError('Please enter a word');
            return;
        }

        this.setLoading(true);
        this.clearError();

        try {
            // Check if word already exists
            const existingWord = await dbService.getWordByTerm(word);
            if (existingWord) {
                throw new Error('Word already exists in your vocabulary');
            }

            // Fetch definition from dictionary API
            const definition = await dictionaryService.fetchDefinition(word);
            const wordData = dictionaryService.toWordModelFormat(definition);
            
            // Set bucket if selected
            if (this.bucketInput?.value) {
                wordData.bucket = parseInt(this.bucketInput.value);
            }

            // Add word to database
            const newWord = await dbService.addWord(wordData);
            
            // Generate AI sentence (don't wait for it)
            this.generateSentenceForWord(newWord.id, word);
            
            // Show success and update UI
            this.showSuccess(word);
            this.clearForm();
            await this.loadStats();
            await this.loadRecentWords();

        } catch (error) {
            console.error('Error adding word:', error);
            this.showError(error.message);
        } finally {
            this.setLoading(false);
        }
    }

    async generateSentenceForWord(wordId, term) {
        try {
            const sentence = await aiService.generateSentence(term);
            if (sentence) {
                await dbService.addSentence({
                    wordId,
                    sentence,
                    source: 'ai_generated'
                });
            }
        } catch (error) {
            console.warn('Failed to generate AI sentence:', error);
        }
    }

    setLoading(loading) {
        if (this.addWordBtn) {
            this.addWordBtn.disabled = loading;
        }
        if (this.addWordLoader) {
            this.addWordLoader.classList.toggle('hidden', !loading);
        }
        if (this.addWordIcon) {
            this.addWordIcon.style.display = loading ? 'none' : 'inline';
        }
        if (this.addWordText) {
            this.addWordText.textContent = loading ? 'Adding...' : 'Add Word';
        }
    }

    showError(message) {
        if (this.wordInputError) {
            this.wordInputError.textContent = message;
        }
        if (this.wordInput) {
            this.wordInput.classList.add('md-input--error');
        }
    }

    clearError() {
        if (this.wordInputError) {
            this.wordInputError.textContent = '';
        }
        if (this.wordInput) {
            this.wordInput.classList.remove('md-input--error');
        }
    }

    showSuccess(word) {
        if (this.successText) {
            this.successText.textContent = `"${word}" added to your vocabulary`;
        }
        if (this.successMessage) {
            this.successMessage.classList.remove('hidden');
            setTimeout(() => {
                this.successMessage.classList.add('hidden');
            }, 2000);
        }
    }

    clearForm() {
        if (this.wordInput) {
            this.wordInput.value = '';
            this.wordInput.focus();
        }
        if (this.bucketInput) {
            this.bucketInput.value = '';
        }
    }

    openFullApp(searchTerm = '') {
        // Open the options page (which will be the full app)
        chrome.runtime.openOptionsPage();
        
        // If we need to pass the search term, we can use storage
        if (searchTerm) {
            chrome.storage.local.set({ 
                lexiconSearchTerm: searchTerm,
                lexiconOpenTimestamp: Date.now()
            });
        }
    }

    formatDate(date) {
        if (!date) return '';
        const now = new Date();
        const wordDate = new Date(date);
        const diffTime = Math.abs(now - wordDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        return wordDate.toLocaleDateString();
    }

    showNotification(message, type = 'info') {
        if (!this.notificationContainer) return;

        const notification = document.createElement('div');
        notification.className = `lexicon-notification lexicon-notification--${type}`;
        
        const icons = {
            success: 'check_circle',
            error: 'error',
            warning: 'warning',
            info: 'info'
        };

        notification.innerHTML = `
            <span class="material-icons lexicon-notification__icon">${icons[type] || icons.info}</span>
            <div class="lexicon-notification__content">
                <div class="lexicon-notification__message">${message}</div>
            </div>
            <button class="lexicon-notification__close">
                <span class="material-icons">close</span>
            </button>
        `;

        // Add close functionality
        notification.querySelector('.lexicon-notification__close').addEventListener('click', () => {
            notification.remove();
        });

        // Auto remove after 4 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 4000);

        this.notificationContainer.appendChild(notification);
    }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new LexiconPopup();
});

export default LexiconPopup;
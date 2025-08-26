// Lexicon Chrome Extension - Options Script
import dbService from '../core/services/DatabaseService.js';

class LexiconOptions {
    constructor() {
        this.initializeElements();
        this.attachEventListeners();
        this.loadInitialData();
        this.setupAutoBackup();
    }

    initializeElements() {
        // Data management buttons
        this.exportDataBtn = document.getElementById('exportDataBtn');
        this.importDataBtn = document.getElementById('importDataBtn');
        this.clearDataBtn = document.getElementById('clearDataBtn');
        
        // Stats elements
        this.totalWords = document.getElementById('totalWords');
        this.reviewedWords = document.getElementById('reviewedWords');
        this.reviewProgress = document.getElementById('reviewProgress');
        this.totalBuckets = document.getElementById('totalBuckets');
        this.weeklyWords = document.getElementById('weeklyWords');
        
        // Tab elements
        this.wordsTabCount = document.getElementById('wordsTabCount');
        this.categoriesTabCount = document.getElementById('categoriesTabCount');
        this.reviewTabCount = document.getElementById('reviewTabCount');
        this.sentencesTabCount = document.getElementById('sentencesTabCount');
        
        // Navigation
        this.navTabs = document.querySelectorAll('.lexicon-nav-tab');
        this.tabContents = document.querySelectorAll('.lexicon-tab-content');
        
        // Hidden file input for import
        this.createFileInput();
        
        console.log('Lexicon Options initialized');
    }

    createFileInput() {
        this.fileInput = document.createElement('input');
        this.fileInput.type = 'file';
        this.fileInput.accept = '.json';
        this.fileInput.style.display = 'none';
        document.body.appendChild(this.fileInput);
    }

    attachEventListeners() {
        // Data management
        this.exportDataBtn?.addEventListener('click', () => this.exportData());
        this.importDataBtn?.addEventListener('click', () => this.triggerImport());
        this.clearDataBtn?.addEventListener('click', () => this.clearAllData());
        
        // File input
        this.fileInput?.addEventListener('change', (e) => this.importData(e));
        
        // Navigation tabs
        this.navTabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });
        
        console.log('Options event listeners attached');
    }

    async loadInitialData() {
        try {
            await this.loadStats();
            await this.loadTabCounts();
            console.log('Initial data loaded');
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    async loadStats() {
        try {
            const words = await dbService.getAllWords();
            const buckets = await dbService.getAllBuckets();
            
            const totalWordsCount = words.length;
            const reviewedCount = words.filter(word => word.reviewCount > 0).length;
            const reviewPercentage = totalWordsCount > 0 ? Math.round((reviewedCount / totalWordsCount) * 100) : 0;
            
            // Calculate weekly words
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            const weeklyCount = words.filter(word => new Date(word.dateAdded) >= weekAgo).length;
            
            // Update stats
            if (this.totalWords) this.totalWords.textContent = totalWordsCount;
            if (this.reviewedWords) this.reviewedWords.textContent = reviewedCount;
            if (this.reviewProgress) this.reviewProgress.textContent = `${reviewPercentage}% complete`;
            if (this.totalBuckets) this.totalBuckets.textContent = buckets.length;
            if (this.weeklyWords) this.weeklyWords.textContent = weeklyCount;
            
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async loadTabCounts() {
        try {
            const words = await dbService.getAllWords();
            const buckets = await dbService.getAllBuckets();
            const dueForReview = words.filter(word => this.isDueForReview(word)).length;
            
            // Count generated sentences (assuming sentences are stored with words or separately)
            const totalSentences = words.reduce((count, word) => {
                return count + (word.sentences ? word.sentences.length : 0);
            }, 0);
            
            if (this.wordsTabCount) this.wordsTabCount.textContent = words.length;
            if (this.categoriesTabCount) this.categoriesTabCount.textContent = buckets.length;
            if (this.reviewTabCount) this.reviewTabCount.textContent = dueForReview;
            if (this.sentencesTabCount) this.sentencesTabCount.textContent = totalSentences;
            
        } catch (error) {
            console.error('Error loading tab counts:', error);
        }
    }

    isDueForReview(word) {
        if (!word.lastReviewed) return true;
        const daysSinceReview = Math.floor((Date.now() - new Date(word.lastReviewed)) / (1000 * 60 * 60 * 24));
        return daysSinceReview >= 1; // Due for review if more than 1 day
    }

    switchTab(tabId) {
        // Update active tab
        this.navTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabId);
        });
        
        // Update active content
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}Tab`);
        });
        
        // Load specific tab content
        if (tabId === 'sentences') {
            this.loadSentencesTab();
        }
    }

    async loadSentencesTab() {
        try {
            const words = await dbService.getAllWords();
            const sentencesGrid = document.getElementById('sentencesGrid');
            const emptyState = document.getElementById('sentencesEmptyState');
            
            if (!sentencesGrid) return;
            
            // Collect all sentences from words
            const allSentences = [];
            words.forEach(word => {
                if (word.sentences && word.sentences.length > 0) {
                    word.sentences.forEach(sentence => {
                        allSentences.push({
                            word: word.term,
                            sentence: sentence,
                            bucket: word.bucket
                        });
                    });
                }
            });
            
            if (allSentences.length === 0) {
                sentencesGrid.innerHTML = '';
                emptyState?.classList.remove('hidden');
                return;
            }
            
            emptyState?.classList.add('hidden');
            
            // Display sentences
            sentencesGrid.innerHTML = allSentences.map(item => `
                <div class="lexicon-sentence-card">
                    <div class="lexicon-sentence-header">
                        <span class="lexicon-sentence-word">${item.word}</span>
                        ${item.bucket ? `<span class="lexicon-sentence-bucket">${item.bucket}</span>` : ''}
                    </div>
                    <div class="lexicon-sentence-text">"${item.sentence}"</div>
                </div>
            `).join('');
            
        } catch (error) {
            console.error('Error loading sentences:', error);
        }
    }

    // Export functionality
    async exportData() {
        try {
            this.showLoading(this.exportDataBtn, true);
            
            const words = await dbService.getAllWords();
            const buckets = await dbService.getAllBuckets();
            
            const exportData = {
                metadata: {
                    exportDate: new Date().toISOString(),
                    version: '1.0.0',
                    totalWords: words.length,
                    totalBuckets: buckets.length
                },
                words: words,
                buckets: buckets
            };
            
            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `lexicon-vocabulary-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showNotification('Data exported successfully!', 'success');
            
        } catch (error) {
            console.error('Export error:', error);
            this.showNotification('Export failed. Please try again.', 'error');
        } finally {
            this.showLoading(this.exportDataBtn, false);
        }
    }

    // Import functionality
    triggerImport() {
        this.fileInput.click();
    }

    async importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            this.showLoading(this.importDataBtn, true);
            
            const text = await file.text();
            const data = JSON.parse(text);
            
            // Validate data structure
            if (!data.words || !Array.isArray(data.words)) {
                throw new Error('Invalid file format: missing words array');
            }
            
            // Confirm import
            const confirmMessage = `Import ${data.words.length} words and ${(data.buckets || []).length} categories?\n\nThis will merge with your existing data.`;
            if (!confirm(confirmMessage)) return;
            
            let importedWords = 0;
            let importedBuckets = 0;
            
            // Import buckets first
            if (data.buckets && Array.isArray(data.buckets)) {
                for (const bucket of data.buckets) {
                    try {
                        const existing = await dbService.getBucketByName(bucket.name);
                        if (!existing) {
                            await dbService.addBucket({
                                name: bucket.name,
                                description: bucket.description || '',
                                dateCreated: bucket.dateCreated || new Date().toISOString()
                            });
                            importedBuckets++;
                        }
                    } catch (error) {
                        console.warn('Error importing bucket:', bucket.name, error);
                    }
                }
            }
            
            // Import words
            for (const word of data.words) {
                try {
                    const existing = await dbService.getWordByTerm(word.term);
                    if (!existing) {
                        await dbService.addWord({
                            term: word.term,
                            definitions: word.definitions || [],
                            phonetic: word.phonetic || '',
                            bucket: word.bucket || null,
                            dateAdded: word.dateAdded || new Date().toISOString(),
                            reviewCount: word.reviewCount || 0,
                            lastReviewed: word.lastReviewed || null,
                            difficulty: word.difficulty || 'medium',
                            isBookmarked: word.isBookmarked || false
                        });
                        importedWords++;
                    }
                } catch (error) {
                    console.warn('Error importing word:', word.term, error);
                }
            }
            
            this.showNotification(`Import complete! Added ${importedWords} words and ${importedBuckets} categories.`, 'success');
            
            // Refresh data
            await this.loadInitialData();
            
        } catch (error) {
            console.error('Import error:', error);
            this.showNotification('Import failed. Please check the file format.', 'error');
        } finally {
            this.showLoading(this.importDataBtn, false);
            this.fileInput.value = ''; // Clear file input
        }
    }

    // Clear all data
    async clearAllData() {
        const confirmMessage = 'Are you sure you want to delete ALL your vocabulary data?\n\nThis action cannot be undone!';
        if (!confirm(confirmMessage)) return;
        
        const doubleConfirm = 'This will permanently delete all your words and categories.\n\nType "DELETE" to confirm:';
        const userInput = prompt(doubleConfirm);
        if (userInput !== 'DELETE') return;
        
        try {
            this.showLoading(this.clearDataBtn, true);
            
            await dbService.clearAllData();
            
            this.showNotification('All data cleared successfully.', 'success');
            await this.loadInitialData();
            
        } catch (error) {
            console.error('Clear data error:', error);
            this.showNotification('Failed to clear data. Please try again.', 'error');
        } finally {
            this.showLoading(this.clearDataBtn, false);
        }
    }

    // Auto-backup system
    setupAutoBackup() {
        // Create backup every time a word is added (in the background)
        this.enableAutoBackup = true; // Could be a user setting
        
        if (this.enableAutoBackup) {
            // Set up periodic backup check
            setInterval(() => this.performAutoBackup(), 5 * 60 * 1000); // Every 5 minutes
        }
    }

    async performAutoBackup() {
        try {
            const lastBackup = await chrome.storage.local.get(['lastAutoBackup']);
            const now = Date.now();
            const oneHour = 60 * 60 * 1000;
            
            // Only backup if more than 1 hour since last backup
            if (!lastBackup.lastAutoBackup || (now - lastBackup.lastAutoBackup) > oneHour) {
                await this.createAutoBackup();
                await chrome.storage.local.set({ lastAutoBackup: now });
            }
        } catch (error) {
            console.warn('Auto-backup failed:', error);
        }
    }

    async createAutoBackup() {
        try {
            const words = await dbService.getAllWords();
            const buckets = await dbService.getAllBuckets();
            
            const backupData = {
                timestamp: new Date().toISOString(),
                words: words,
                buckets: buckets
            };
            
            // Store in Chrome storage (limited to 5MB for local storage)
            await chrome.storage.local.set({
                lexiconAutoBackup: backupData
            });
            
            console.log('Auto-backup created:', words.length, 'words');
            
        } catch (error) {
            console.warn('Auto-backup creation failed:', error);
        }
    }

    // Utility functions
    showLoading(button, loading) {
        if (!button) return;
        
        button.disabled = loading;
        
        if (loading) {
            button.dataset.originalText = button.textContent;
            button.innerHTML = '<div class="loading-spinner"></div>Loading...';
        } else {
            button.textContent = button.dataset.originalText || button.textContent;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `lexicon-notification lexicon-notification--${type}`;
        
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };

        notification.innerHTML = `
            <span class="lexicon-notification__icon">${icons[type] || icons.info}</span>
            <div class="lexicon-notification__content">
                <div class="lexicon-notification__message">${message}</div>
            </div>
            <button class="lexicon-notification__close">×</button>
        `;

        // Add to container
        const container = document.getElementById('notificationContainer') || document.body;
        container.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        // Close button
        notification.querySelector('.lexicon-notification__close').addEventListener('click', () => {
            notification.remove();
        });
    }
}

// Initialize options page when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new LexiconOptions();
});

export default LexiconOptions;
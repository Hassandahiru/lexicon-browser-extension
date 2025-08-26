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
        
        // Bucket creation elements
        this.createBucketBtn = document.getElementById('createBucketBtn');
        this.createBucketModal = document.getElementById('createBucketModal');
        this.createBucketForm = document.getElementById('createBucketForm');
        this.closeBucketModal = document.getElementById('closeBucketModal');
        this.cancelCreateBucket = document.getElementById('cancelCreateBucket');
        this.bucketNameInput = document.getElementById('bucketNameInput');
        this.bucketDescInput = document.getElementById('bucketDescInput');
        this.categoriesGrid = document.getElementById('categoriesGrid');
        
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
        
        // Bucket creation
        this.createBucketBtn?.addEventListener('click', () => this.showCreateBucketModal());
        this.closeBucketModal?.addEventListener('click', () => this.hideCreateBucketModal());
        this.cancelCreateBucket?.addEventListener('click', () => this.hideCreateBucketModal());
        this.createBucketForm?.addEventListener('submit', (e) => this.handleCreateBucket(e));
        
        // Close modal on backdrop click
        this.createBucketModal?.addEventListener('click', (e) => {
            if (e.target === this.createBucketModal) {
                this.hideCreateBucketModal();
            }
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
        } else if (tabId === 'categories') {
            this.loadBucketsTab();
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

    async loadBucketsTab() {
        try {
            const buckets = await dbService.getAllBuckets();
            
            if (!this.categoriesGrid) return;
            
            if (buckets.length === 0) {
                this.categoriesGrid.innerHTML = `
                    <div class="lexicon-empty-state">
                        <span class="material-icons">folder</span>
                        <h3 class="md-headline-6">No buckets created yet</h3>
                        <p class="md-body-2">Create your first bucket to organize your vocabulary.</p>
                    </div>
                `;
                return;
            }
            
            // Display buckets
            this.categoriesGrid.innerHTML = buckets.map(bucket => `
                <div class="lexicon-bucket-card" data-bucket-id="${bucket.id}">
                    <div class="lexicon-bucket-header">
                        <h4 class="lexicon-bucket-name">${bucket.name}</h4>
                        <div class="lexicon-bucket-actions">
                            <button class="lexicon-bucket-edit" data-bucket-id="${bucket.id}" title="Edit bucket">
                                <span class="material-icons">edit</span>
                            </button>
                            <button class="lexicon-bucket-delete" data-bucket-id="${bucket.id}" title="Delete bucket">
                                <span class="material-icons">delete</span>
                            </button>
                        </div>
                    </div>
                    ${bucket.description ? `<p class="lexicon-bucket-desc">${bucket.description}</p>` : ''}
                    <div class="lexicon-bucket-stats">
                        <span class="lexicon-bucket-count" id="bucket-count-${bucket.id}">Loading...</span>
                        <span class="lexicon-bucket-date">Created ${this.formatDate(bucket.createdAt)}</span>
                    </div>
                </div>
            `).join('');
            
            // Load word counts for each bucket
            this.loadBucketCounts(buckets);
            
        } catch (error) {
            console.error('Error loading buckets:', error);
        }
    }

    async loadBucketCounts(buckets) {
        for (const bucket of buckets) {
            try {
                const words = await dbService.getWordsByBucket(bucket.id);
                const countElement = document.getElementById(`bucket-count-${bucket.id}`);
                if (countElement) {
                    countElement.textContent = `${words.length} word${words.length !== 1 ? 's' : ''}`;
                }
            } catch (error) {
                console.error('Error loading bucket count:', error);
            }
        }
    }

    showCreateBucketModal() {
        if (this.createBucketModal) {
            this.createBucketModal.classList.add('show');
            this.bucketNameInput?.focus();
        }
    }

    hideCreateBucketModal() {
        if (this.createBucketModal) {
            this.createBucketModal.classList.remove('show');
            this.clearBucketForm();
        }
    }

    clearBucketForm() {
        if (this.bucketNameInput) this.bucketNameInput.value = '';
        if (this.bucketDescInput) this.bucketDescInput.value = '';
        this.clearBucketError();
    }

    clearBucketError() {
        const errorElement = document.getElementById('bucketNameError');
        if (errorElement) errorElement.textContent = '';
    }

    async handleCreateBucket(event) {
        event.preventDefault();
        
        const name = this.bucketNameInput?.value?.trim();
        if (!name) {
            this.showBucketError('Please enter a bucket name');
            return;
        }

        this.setBucketLoading(true);
        this.clearBucketError();

        try {
            // Check if bucket name already exists
            const existing = await dbService.getBucketByName(name);
            if (existing) {
                throw new Error('A bucket with this name already exists');
            }

            // Create the bucket
            await dbService.createBucket({
                name: name,
                description: this.bucketDescInput?.value?.trim() || ''
            });

            this.showNotification('Bucket created successfully!', 'success');
            this.hideCreateBucketModal();
            
            // Reload data
            await this.loadInitialData();
            this.loadBucketsTab();

        } catch (error) {
            console.error('Error creating bucket:', error);
            this.showBucketError(error.message || 'Failed to create bucket. Please try again.');
        } finally {
            this.setBucketLoading(false);
        }
    }

    setBucketLoading(loading) {
        const button = document.getElementById('submitCreateBucket');
        const loader = document.getElementById('bucketCreateLoader');
        const text = document.getElementById('bucketCreateText');
        
        if (!button) return;
        
        button.disabled = loading;
        loader?.classList.toggle('hidden', !loading);
        if (text) text.textContent = loading ? 'Creating...' : 'Create Bucket';
    }

    showBucketError(message) {
        const errorElement = document.getElementById('bucketNameError');
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString();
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
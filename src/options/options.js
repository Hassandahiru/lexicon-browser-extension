// Lexicon Chrome Extension - Options Script
import dbService from '../core/services/DatabaseService.js';
import dictionaryService from '../core/services/DictionaryService.js';

class LexiconOptions {
    constructor() {
        console.log('=== LexiconOptions constructor called ===');
        this.initializeElements();
        this.attachEventListeners();
        this.setupMessageListeners();
        this.loadInitialData();
        this.setupAutoBackup();
        
        // Load the default active tab (Words)
        console.log('Loading default Words tab...');
        this.loadWordsTab();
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
        
        // Words tab elements
        this.quickAddWordInput = document.getElementById('quickAddWordInput');
        this.quickAddWordBtn = document.getElementById('quickAddWordBtn');
        this.quickBucketSelect = document.getElementById('quickBucketSelect');
        this.wordsGrid = document.getElementById('wordsGrid');
        this.emptyState = document.getElementById('emptyState');
        this.loadingState = document.getElementById('loadingState');
        this.searchInput = document.getElementById('searchInput');
        this.clearSearch = document.getElementById('clearSearch');
        this.categoryFilter = document.getElementById('categoryFilter');
        this.addFirstWord = document.getElementById('addFirstWord');
        
        // Bucket creation elements
        this.createBucketBtn = document.getElementById('createBucketBtn');
        this.createBucketModal = document.getElementById('createBucketModal');
        this.createBucketForm = document.getElementById('createBucketForm');
        this.closeBucketModal = document.getElementById('closeBucketModal');
        this.cancelCreateBucket = document.getElementById('cancelCreateBucket');
        this.bucketNameInput = document.getElementById('bucketNameInput');
        this.bucketDescInput = document.getElementById('bucketDescInput');
        this.categoriesGrid = document.getElementById('categoriesGrid');
        
        // Bitcoin donation modal elements
        this.bitcoinDonateBtn = document.getElementById('bitcoinDonateBtn');
        this.bitcoinModal = document.getElementById('bitcoinModal');
        this.closeBitcoinModal = document.getElementById('closeBitcoinModal');
        this.copyAddressBtn = document.getElementById('copyAddressBtn');
        this.bitcoinAddress = document.getElementById('bitcoinAddress');
        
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
        
        // Add click-away functionality for definitions dropdown
        document.addEventListener('click', (e) => this.handleDocumentClick(e));
        
        // Close modal on backdrop click
        this.createBucketModal?.addEventListener('click', (e) => {
            if (e.target === this.createBucketModal) {
                this.hideCreateBucketModal();
            }
        });
        
        // Bitcoin donation modal
        this.bitcoinDonateBtn?.addEventListener('click', () => this.showBitcoinModal());
        this.closeBitcoinModal?.addEventListener('click', () => this.hideBitcoinModal());
        this.copyAddressBtn?.addEventListener('click', () => this.copyBitcoinAddress());
        
        // Close Bitcoin modal on backdrop click
        this.bitcoinModal?.addEventListener('click', (e) => {
            if (e.target === this.bitcoinModal) {
                this.hideBitcoinModal();
            }
        });
        
        // Words functionality
        this.addFirstWord?.addEventListener('click', () => this.showAddWordModal());
        this.quickAddWordBtn?.addEventListener('click', () => this.handleQuickAddWord());
        this.quickAddWordInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // Prevent form submission if inside a form
                this.handleQuickAddWord();
            }
        });
        this.searchInput?.addEventListener('input', () => this.handleSearch());
        this.clearSearch?.addEventListener('click', () => this.clearSearchInput());
        this.categoryFilter?.addEventListener('change', () => this.filterWords());
        
        console.log('Options event listeners attached');
    }

    setupMessageListeners() {
        // Listen for messages from service worker
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleRuntimeMessage(message, sender, sendResponse);
        });

        console.log('Message listeners set up');
    }

    handleRuntimeMessage(message, sender, sendResponse) {
        switch (message.action) {
            case 'wordAdded':
                this.handleWordAdded(message.word);
                sendResponse({ success: true });
                break;
            case 'bucketsUpdated':
                this.handleBucketsUpdated();
                sendResponse({ success: true });
                break;
        }
    }

    async handleWordAdded(word) {
        try {
            console.log('Word added via context menu:', word);
            
            // Refresh stats
            await this.loadStats();
            await this.loadTabCounts();
            
            // If we're on the words tab, refresh the word list
            if (this.currentTab === 'words') {
                await this.loadWordsTab();
            }
            
            // Show a subtle notification
            this.showNotification(`"${word.term}" added via context menu!`, 'success');
            
        } catch (error) {
            console.error('Error handling word addition:', error);
        }
    }

    async handleBucketsUpdated() {
        try {
            console.log('Buckets updated');
            
            // Refresh stats and tab counts
            await this.loadStats();
            await this.loadTabCounts();
            
            // If we're on the categories tab, refresh it
            if (this.currentTab === 'categories') {
                await this.loadBucketsTab();
            }
            
        } catch (error) {
            console.error('Error handling bucket updates:', error);
        }
    }

    async loadInitialData() {
        try {
            console.log('=== loadInitialData() called ===');
            console.log('dbService available:', !!dbService);
            
            console.log('Loading stats...');
            await this.loadStats();
            
            console.log('Loading tab counts...');
            await this.loadTabCounts();
            
            console.log('Checking for search term from context menu...');
            await this.handleContextMenuSearch();
            
            console.log('Initial data loaded successfully');
        } catch (error) {
            console.error('Error loading initial data:', error);
            console.error('Error details:', error.stack);
        }
    }

    async loadStats() {
        try {
            console.log('loadStats: Fetching words...');
            const words = await dbService.getAllWords();
            console.log('loadStats: Words result:', words);
            console.log('loadStats: Words count:', words ? words.length : 'null/undefined');
            
            console.log('loadStats: Fetching buckets...');
            const buckets = await dbService.getAllBuckets();
            console.log('loadStats: Buckets result:', buckets);
            console.log('loadStats: Buckets count:', buckets ? buckets.length : 'null/undefined');
            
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
        console.log('=== switchTab() called with tabId:', tabId);
        
        // Update active tab
        this.navTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabId);
        });
        
        // Update active content
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}Tab`);
        });
        
        console.log('Tab content elements found:', this.tabContents.length);
        console.log('Looking for content ID:', `${tabId}Tab`);
        
        // Load specific tab content
        if (tabId === 'words') {
            console.log('Loading words tab...');
            this.loadWordsTab();
        } else if (tabId === 'sentences') {
            console.log('Loading sentences tab...');
            this.loadSentencesTab();
        } else if (tabId === 'categories') {
            console.log('Loading buckets tab...');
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

    switchTabWithoutLoading(tabId) {
        console.log('=== switchTabWithoutLoading() called with tabId:', tabId);
        
        // Update active tab
        this.navTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabId);
        });
        
        // Update active content
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}Tab`);
        });
        
        console.log('Tab switched to', tabId, 'without loading data');
    }

    async loadWordsTab() {
        try {
            console.log('=== loadWordsTab() called ===');
            this.showLoading(true);
            
            console.log('Fetching words from database...');
            const words = await dbService.getAllWords();
            console.log('Words fetched from DB:', words);
            console.log('Number of words:', words ? words.length : 'null/undefined');
            
            console.log('Loading buckets for filter...');
            await this.loadBucketsForFilter();
            
            console.log('Calling displayWords...');
            await this.displayWords(words);
            
            console.log('Updating word counts...');
            this.updateWordCounts(words);
            
            console.log('=== loadWordsTab() completed successfully ===');
        } catch (error) {
            console.error('Error loading words:', error);
            console.error('Error stack:', error.stack);
            this.showError('Failed to load words');
        } finally {
            console.log('Setting loading to false...');
            this.showLoading(false);
        }
    }

    async loadBucketsForFilter() {
        try {
            const buckets = await dbService.getAllBuckets();
            if (this.categoryFilter) {
                // Clear existing options except the first one
                while (this.categoryFilter.children.length > 1) {
                    this.categoryFilter.removeChild(this.categoryFilter.lastChild);
                }
                
                // Add bucket options
                buckets.forEach(bucket => {
                    const option = document.createElement('option');
                    option.value = bucket.id;
                    option.textContent = bucket.name;
                    this.categoryFilter.appendChild(option);
                });
            }
            
            // Also populate the quick bucket select
            if (this.quickBucketSelect) {
                // Clear existing options except the first one
                while (this.quickBucketSelect.children.length > 1) {
                    this.quickBucketSelect.removeChild(this.quickBucketSelect.lastChild);
                }
                
                // Add bucket options
                buckets.forEach(bucket => {
                    const option = document.createElement('option');
                    option.value = bucket.id;
                    option.textContent = bucket.name;
                    this.quickBucketSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading buckets for filter:', error);
        }
    }

    async displayWords(words) {
        console.log('displayWords called with:', words.length, 'words');
        console.log('wordsGrid element:', this.wordsGrid);
        
        if (!this.wordsGrid) {
            console.error('wordsGrid element not found');
            return;
        }

        if (words.length === 0) {
            console.log('No words to display, showing empty state');
            this.wordsGrid.innerHTML = '';
            this.emptyState?.classList.remove('hidden');
            return;
        }

        this.emptyState?.classList.add('hidden');
        console.log('Creating word pills...');

        // Get buckets for name resolution
        const buckets = await dbService.getAllBuckets();
        const bucketMap = new Map(buckets.map(bucket => [bucket.id, bucket.name]));

        // Add bucket names to words
        const wordsWithBucketNames = words.map(word => ({
            ...word,
            bucketName: word.bucket ? bucketMap.get(word.bucket) : null
        }));

        // Create word pills
        this.wordsGrid.innerHTML = wordsWithBucketNames.map(word => this.createWordPill(word)).join('');

        // Add click event listeners to word pills
        this.wordsGrid.querySelectorAll('.lexicon-word-pill').forEach(pill => {
            const wordId = pill.dataset.wordId;
            
            // Click to expand definition
            pill.addEventListener('click', () => {
                this.toggleWordDefinition(pill);
            });
            
            // Delete button event
            const deleteBtn = pill.querySelector('.lexicon-word-delete');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.deleteWord(wordId);
                });
            }
        });
        
        console.log('Word pills created and event listeners attached');
    }

    createWordPill(word) {
        console.log('createWordPill received word:', { id: word.id, term: word.term, bucket: word.bucket, bucketName: word.bucketName });
        
        const definitions = word.definitions || [];
        const primaryDef = definitions[0] ? definitions[0].definition : 'No definition available';
        const phoneticText = word.phonetic ? ` /${word.phonetic}/` : '';
        const bucketName = word.bucketName || (word.bucket ? 'Unknown Bucket' : '');
        const bucket = word.bucket ? `<span class="lexicon-pill-bucket">${bucketName}</span>` : '';
        
        console.log('Bucket HTML being generated:', bucket);
        console.log('bucketName used:', bucketName);
        
        // Get all definitions for the expanded view
        const allDefinitions = definitions.map((def) => `
            <div class="lexicon-definition-item">
                <span class="lexicon-definition-pos">${def.partOfSpeech || 'definition'}</span>
                <span class="lexicon-definition-text">${def.definition}</span>
                ${def.example ? `<div class="lexicon-definition-example">"${def.example}"</div>` : ''}
            </div>
        `).join('');
        
        return `
            <div class="lexicon-word-pill" data-word-id="${word.id}">
                <div class="lexicon-pill-main">
                    <div class="lexicon-pill-content">
                        <span class="lexicon-pill-term">${word.term}</span>
                        <span class="lexicon-pill-phonetic">${phoneticText}</span>
                        ${bucket}
                    </div>
                    <button class="lexicon-word-delete" title="Delete word">
                        <span class="material-icons">close</span>
                    </button>
                </div>
                <div class="lexicon-pill-definitions">
                    ${allDefinitions || `<div class="lexicon-definition-item"><span class="lexicon-definition-text">${primaryDef}</span></div>`}
                    <div class="lexicon-pill-meta">
                        <span class="lexicon-pill-date">Added ${this.formatDate(word.dateAdded)}</span>
                        ${word.synonyms && word.synonyms.length > 0 ? `<span class="lexicon-pill-synonyms">Synonyms: ${word.synonyms.slice(0, 3).join(', ')}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    toggleWordDefinition(pillElement) {
        const definitionsEl = pillElement.querySelector('.lexicon-pill-definitions');
        
        if (!definitionsEl) {
            console.error('Definitions element not found in pill');
            return;
        }
        
        // Close other expanded pills first
        document.querySelectorAll('.lexicon-word-pill.expanded').forEach(otherPill => {
            if (otherPill !== pillElement) {
                otherPill.classList.remove('expanded');
            }
        });
        
        // Simply toggle the expanded class - CSS handles the animation
        pillElement.classList.toggle('expanded');
    }

    handleDocumentClick(e) {
        // Check if click is outside all word pills
        if (!e.target.closest('.lexicon-word-pill')) {
            // Close all expanded pills
            document.querySelectorAll('.lexicon-word-pill.expanded').forEach(pill => {
                pill.classList.remove('expanded');
            });
        }
    }

    async deleteWord(wordId) {
        try {
            const confirmed = confirm('Are you sure you want to delete this word?');
            if (!confirmed) return;
            
            await dbService.deleteWord(parseInt(wordId));
            this.showNotification('Word deleted successfully', 'success');
            
            // Reload data
            await this.loadInitialData();
            this.loadWordsTab();
        } catch (error) {
            console.error('Error deleting word:', error);
            this.showNotification('Failed to delete word', 'error');
        }
    }

    updateWordCounts(words) {
        const total = words.length;
        const recent = words.filter(word => {
            const daysSinceAdded = Math.floor((Date.now() - new Date(word.dateAdded)) / (1000 * 60 * 60 * 24));
            return daysSinceAdded <= 7;
        }).length;
        const bookmarked = words.filter(word => word.isBookmarked).length;
        const needReview = words.filter(word => this.isDueForReview(word)).length;

        if (document.getElementById('allCount')) document.getElementById('allCount').textContent = total;
        if (document.getElementById('recentCount')) document.getElementById('recentCount').textContent = recent;
        if (document.getElementById('bookmarksCount')) document.getElementById('bookmarksCount').textContent = bookmarked;
        if (document.getElementById('needReviewCount')) document.getElementById('needReviewCount').textContent = needReview;
    }

    showLoading(show) {
        if (this.loadingState) {
            this.loadingState.classList.toggle('hidden', !show);
        }
        if (this.wordsGrid) {
            this.wordsGrid.style.opacity = show ? '0.5' : '1';
        }
    }

    showError(message) {
        // Simple error display - could be enhanced with proper notifications
        console.error(message);
    }

    showAddWordModal() {
        // We'll implement this - for now just show the existing add word modal
        if (document.getElementById('addWordModal')) {
            document.getElementById('addWordModal').classList.add('show');
        }
    }

    async handleQuickAddWord() {
        console.log('=== handleQuickAddWord called ===');
        if (!this.quickAddWordInput || !this.quickAddWordBtn) {
            console.error('Quick add word elements not found');
            return;
        }
        
        // Prevent double-execution
        if (this.isAddingWord) {
            console.log('Word addition already in progress, ignoring duplicate call');
            console.log('Current flag state:', this.isAddingWord);
            return;
        }
        
        const word = this.quickAddWordInput.value.trim();
        if (!word) {
            console.log('No word entered');
            return;
        }
        
        console.log(`Attempting to add word: "${word}"`);
        
        // Set flag and disable button during processing
        this.isAddingWord = true;
        this.quickAddWordBtn.disabled = true;
        this.quickAddWordBtn.textContent = 'Adding...';
        this.quickAddWordInput.blur(); // Remove focus to prevent Enter key issues
        
        try {
            console.log('=== WORD ADDITION PROCESS STARTED ===');
            console.log('Processing word...');
            const normalizedWord = word.toLowerCase().trim();
            console.log('Normalized word:', normalizedWord);

            console.log('Fetching definition from dictionary API...');
            // Fetch definition from dictionary API
            const definition = await dictionaryService.fetchDefinition(word);
            if (!definition) {
                throw new Error('Word not found in dictionary. Please check spelling.');
            }
            console.log('Definition fetched successfully');

            const wordData = dictionaryService.toWordModelFormat(definition);
            // Ensure consistent lowercase storage
            if (wordData && wordData.term) {
                wordData.term = normalizedWord; // Use our normalized term instead
            }
            
            // Set bucket if selected
            if (this.quickBucketSelect?.value) {
                wordData.bucket = parseInt(this.quickBucketSelect.value);
            }
            
            console.log('Word data formatted:', wordData);
            
            console.log('Adding word to database...');
            console.log('Final word data being added:', wordData);
            
            // Add word to database
            const addedWord = await dbService.addWord(wordData);
            console.log('Word added to database successfully:', addedWord);
            
            // Clear input
            this.quickAddWordInput.value = '';
            console.log('Input cleared');
            
            // Show success notification
            console.log('Showing success notification');
            this.showNotification(`"${word}" added to your vocabulary!`, 'success');
            console.log('Success notification shown');
            
            console.log('Reloading data...');
            // Reload data
            try {
                await this.loadInitialData();
                this.loadWordsTab();
                console.log('Data reloaded successfully');
            } catch (reloadError) {
                console.error('Error reloading data after word addition:', reloadError);
                // Don't show error notification since word was added successfully
            }
            
        } catch (error) {
            console.error('=== ERROR IN WORD ADDITION ===');
            console.error('Error details:', error);
            console.error('Error message:', error.message);
            console.log('Showing error notification');
            this.showNotification(error.message || 'Failed to add word. Please try again.', 'error');
        } finally {
            console.log('=== WORD ADDITION PROCESS FINISHED ===');
            // Reset flag and re-enable button
            this.isAddingWord = false;
            this.quickAddWordBtn.disabled = false;
            this.quickAddWordBtn.textContent = 'Add';
            console.log('Button re-enabled and flag reset');
        }
    }

    handleSearch() {
        if (!this.searchInput) return;
        
        const searchTerm = this.searchInput.value.toLowerCase().trim();
        if (this.clearSearch) {
            this.clearSearch.style.display = searchTerm ? 'block' : 'none';
        }
        
        // Filter words based on search term
        this.filterWords();
    }

    clearSearchInput() {
        if (this.searchInput) {
            this.searchInput.value = '';
            if (this.clearSearch) {
                this.clearSearch.style.display = 'none';
            }
            this.filterWords();
        }
    }

    async filterWords() {
        try {
            const allWords = await dbService.getAllWords();
            let filteredWords = allWords;

            // Apply search filter
            if (this.searchInput && this.searchInput.value.trim()) {
                const searchTerm = this.searchInput.value.toLowerCase().trim();
                filteredWords = filteredWords.filter(word => 
                    word.term.toLowerCase().includes(searchTerm) ||
                    (word.definitions && word.definitions.some(def => 
                        def.definition.toLowerCase().includes(searchTerm)
                    ))
                );
            }

            // Apply category filter
            if (this.categoryFilter && this.categoryFilter.value) {
                const bucketId = parseInt(this.categoryFilter.value);
                filteredWords = filteredWords.filter(word => word.bucket === bucketId);
            }

            await this.displayWords(filteredWords);
        } catch (error) {
            console.error('Error filtering words:', error);
        }
    }

    openWordDetail(wordId) {
        // We'll implement this to show word details in a modal
        console.log('Opening word detail for:', wordId);
        // For now, just log - we'll implement the detail modal later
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
            
            // Add event listeners for bucket actions
            this.categoriesGrid.querySelectorAll('.lexicon-bucket-edit').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const bucketId = parseInt(btn.dataset.bucketId);
                    this.editBucket(bucketId);
                });
            });
            
            this.categoriesGrid.querySelectorAll('.lexicon-bucket-delete').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const bucketId = parseInt(btn.dataset.bucketId);
                    this.deleteBucket(bucketId);
                });
            });

            // Add click listeners to bucket cards to view words
            this.categoriesGrid.querySelectorAll('.lexicon-bucket-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    // Don't trigger if clicking on action buttons
                    if (e.target.closest('.lexicon-bucket-edit') || e.target.closest('.lexicon-bucket-delete')) {
                        return;
                    }
                    const bucketId = parseInt(card.dataset.bucketId);
                    this.showBucketWords(bucketId);
                });
            });
            
        } catch (error) {
            console.error('Error loading buckets:', error);
        }
    }

    async showBucketWords(bucketId) {
        try {
            console.log('=== showBucketWords() called with bucketId:', bucketId);
            
            // Switch to words tab without loading all words
            this.switchTabWithoutLoading('words');
            
            // Show loading state
            this.showLoading(true);
            
            // Get the bucket and words
            const bucket = await dbService.getBucket(bucketId);
            const words = await dbService.getWordsByBucket(bucketId);
            
            console.log('Bucket:', bucket);
            console.log('Words in bucket:', words.length);
            console.log('First word sample:', words[0]);
            
            if (!bucket) {
                console.error('Bucket not found for ID:', bucketId);
                this.showNotification('Bucket not found', 'error');
                return;
            }
            
            // Update the words tab to show only bucket words
            if (!this.wordsGrid) return;
            
            if (words.length === 0) {
                this.wordsGrid.innerHTML = `
                    <div class="lexicon-empty-state">
                        <span class="material-icons">folder_open</span>
                        <h3 class="md-headline-6">No words in "${bucket.name}" yet</h3>
                        <p class="md-body-2">Add words to this bucket to see them here.</p>
                        <button class="lexicon-btn lexicon-btn--primary" onclick="this.closest('.lexicon-empty-state').nextElementSibling?.querySelector('#quickAddWordInput')?.focus()">
                            Add First Word
                        </button>
                    </div>
                `;
                return;
            }
            
            // Add bucket name to words for display
            const wordsWithBucketNames = words.map(word => ({
                ...word,
                bucketName: bucket.name
            }));

            console.log('Words with bucket names sample:', wordsWithBucketNames[0]);
            console.log('Bucket name being set:', bucket.name);

            // Create pills for bucket words
            this.wordsGrid.innerHTML = wordsWithBucketNames.map(word => this.createWordPill(word)).join('');
            
            // Add event listeners for the word pills
            this.wordsGrid.querySelectorAll('.lexicon-word-pill').forEach(pill => {
                pill.addEventListener('click', () => this.toggleWordDefinition(pill));
                
                const deleteBtn = pill.querySelector('.lexicon-pill-delete');
                if (deleteBtn) {
                    deleteBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.deleteWord(parseInt(pill.dataset.wordId));
                    });
                }
            });
            
            // Show bucket name in the words tab header with back button
            const wordsHeader = document.querySelector('[data-tab="words"]');
            if (wordsHeader) {
                const originalText = wordsHeader.textContent.replace(/ - .*$/, '').replace(/←.*$/, '').trim(); // Remove any existing bucket name or back button
                wordsHeader.innerHTML = `
                    <span class="material-icons">book</span>
                    ${originalText} - ${bucket.name}
                    <button class="lexicon-back-btn" id="backToAllWordsBtn" title="Back to all words">
                        <span class="material-icons">arrow_back</span>
                    </button>
                `;
                
                // Add event listener to the back button
                const backBtn = wordsHeader.querySelector('.lexicon-back-btn');
                if (backBtn) {
                    backBtn.addEventListener('click', () => this.showAllWords());
                }
            }
            
            // Show notification
            this.showNotification(`Showing ${words.length} words from "${bucket.name}"`, 'info');
            
        } catch (error) {
            console.error('Error showing bucket words:', error);
            this.showNotification('Failed to load bucket words', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async showAllWords() {
        try {
            // Switch to words tab if not already active
            this.switchTab('words');
            
            // Reset the header to original state
            const wordsHeader = document.querySelector('[data-tab="words"]');
            if (wordsHeader) {
                wordsHeader.innerHTML = `<span class="material-icons">book</span>Words`;
            }
            
            // Load all words
            this.loadWordsTab();
            
            // Show notification
            this.showNotification('Showing all words', 'info');
            
        } catch (error) {
            console.error('Error showing all words:', error);
            this.showNotification('Failed to load all words', 'error');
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
            
            // Reset loading state
            this.setBucketLoading(false);
            
            // Reset modal to create mode
            this.editingBucketId = null;
            const modalTitle = this.createBucketModal.querySelector('.md-headline-5');
            if (modalTitle) modalTitle.textContent = 'Create New Bucket';
            
            const submitText = document.getElementById('bucketCreateText');
            if (submitText) submitText.textContent = 'Create Bucket';
        }
    }

    clearBucketForm() {
        if (this.bucketNameInput) this.bucketNameInput.value = '';
        if (this.bucketDescInput) this.bucketDescInput.value = '';
        this.clearBucketError();
    }

    // Bitcoin donation modal methods
    showBitcoinModal() {
        if (this.bitcoinModal) {
            this.bitcoinModal.classList.add('show');
        }
    }

    hideBitcoinModal() {
        if (this.bitcoinModal) {
            this.bitcoinModal.classList.remove('show');
        }
    }

    async copyBitcoinAddress() {
        if (!this.bitcoinAddress || !this.copyAddressBtn) return;
        
        try {
            await navigator.clipboard.writeText(this.bitcoinAddress.value);
            
            // Visual feedback
            this.copyAddressBtn.classList.add('lexicon-copy-btn--copied');
            this.copyAddressBtn.textContent = 'Copied!';
            
            // Reset after 2 seconds
            setTimeout(() => {
                this.copyAddressBtn.classList.remove('lexicon-copy-btn--copied');
                this.copyAddressBtn.innerHTML = '<span class="material-icons">content_copy</span> Copy Address';
            }, 2000);
            
        } catch (err) {
            console.error('Failed to copy Bitcoin address:', err);
            
            // Fallback: select the text
            this.bitcoinAddress.select();
            this.bitcoinAddress.setSelectionRange(0, 99999); // For mobile devices
            
            // Show different feedback
            this.copyAddressBtn.textContent = 'Address selected - Ctrl+C to copy';
            setTimeout(() => {
                this.copyAddressBtn.innerHTML = '<span class="material-icons">content_copy</span> Copy Address';
            }, 3000);
        }
    }

    clearBucketError() {
        const errorElement = document.getElementById('bucketNameError');
        if (errorElement) errorElement.textContent = '';
    }

    async handleCreateBucket(event) {
        event.preventDefault();
        
        // Prevent duplicate submissions
        const submitButton = document.getElementById('submitCreateBucket');
        if (submitButton?.disabled) {
            return;
        }
        
        const name = this.bucketNameInput?.value?.trim();
        if (!name) {
            this.showBucketError('Please enter a bucket name');
            return;
        }

        this.setBucketLoading(true);
        this.clearBucketError();

        try {
            const isEditing = !!this.editingBucketId;
            
            if (!isEditing) {
                // Check if bucket name already exists for new buckets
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
            } else {
                // Update existing bucket
                const existing = await dbService.getBucketByName(name);
                if (existing && existing.id !== this.editingBucketId) {
                    throw new Error('A bucket with this name already exists');
                }

                await dbService.updateBucket(this.editingBucketId, {
                    name: name,
                    description: this.bucketDescInput?.value?.trim() || ''
                });

                this.showNotification('Bucket updated successfully!', 'success');
            }

            this.hideCreateBucketModal();
            
            // Reload data
            await this.loadInitialData();
            
            // Refresh context menus with updated buckets
            this.refreshContextMenus();
            this.loadBucketsTab();

        } catch (error) {
            console.error('Error saving bucket:', error);
            this.showBucketError(error.message || 'Failed to save bucket. Please try again.');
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

    async editBucket(bucketId) {
        try {
            const bucket = await dbService.getBucket(bucketId);
            if (!bucket) {
                this.showNotification('Bucket not found', 'error');
                return;
            }
            
            // Populate the form with existing data
            if (this.bucketNameInput) this.bucketNameInput.value = bucket.name;
            if (this.bucketDescInput) this.bucketDescInput.value = bucket.description || '';
            
            // Store bucket ID for update
            this.editingBucketId = bucketId;
            
            // Change modal title and button text
            const modalTitle = this.createBucketModal.querySelector('.md-headline-5');
            if (modalTitle) modalTitle.textContent = 'Edit Bucket';
            
            const submitBtn = document.getElementById('submitCreateBucket');
            const submitText = document.getElementById('bucketCreateText');
            if (submitText) submitText.textContent = 'Update Bucket';
            
            this.showCreateBucketModal();
            
        } catch (error) {
            console.error('Error loading bucket for edit:', error);
            this.showNotification('Failed to load bucket details', 'error');
        }
    }

    async deleteBucket(bucketId) {
        try {
            const bucket = await dbService.getBucket(bucketId);
            if (!bucket) {
                this.showNotification('Bucket not found', 'error');
                return;
            }
            
            // Check if bucket has words
            const words = await dbService.getWordsByBucket(bucketId);
            const hasWords = words.length > 0;
            
            const confirmMessage = hasWords 
                ? `Delete "${bucket.name}"? This will remove the bucket from ${words.length} word(s), but won't delete the words.`
                : `Delete "${bucket.name}"? This action cannot be undone.`;
                
            if (confirm(confirmMessage)) {
                await dbService.deleteBucket(bucketId);
                this.showNotification('Bucket deleted successfully', 'success');
                
                // Reload data
                await this.loadInitialData();
                this.loadBucketsTab();
                
                // Refresh context menus with updated buckets
                this.refreshContextMenus();
            }
            
        } catch (error) {
            console.error('Error deleting bucket:', error);
            this.showNotification('Failed to delete bucket', 'error');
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
            this.showButtonLoading(this.exportDataBtn, true);
            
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
            this.showButtonLoading(this.exportDataBtn, false);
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
            this.showButtonLoading(this.importDataBtn, true);
            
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
            this.showButtonLoading(this.importDataBtn, false);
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
            this.showButtonLoading(this.clearDataBtn, true);
            
            await dbService.clearAllData();
            
            this.showNotification('All data cleared successfully.', 'success');
            await this.loadInitialData();
            
        } catch (error) {
            console.error('Clear data error:', error);
            this.showNotification('Failed to clear data. Please try again.', 'error');
        } finally {
            this.showButtonLoading(this.clearDataBtn, false);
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
    showButtonLoading(button, loading) {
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

    refreshContextMenus() {
        // Send message to service worker to refresh context menus
        try {
            chrome.runtime.sendMessage({ action: 'refreshContextMenus' });
        } catch (error) {
            console.error('Error refreshing context menus:', error);
        }
    }

    async handleContextMenuSearch() {
        try {
            // Check for search term from context menu
            const result = await chrome.storage.local.get(['lexiconSearchTerm', 'lexiconOpenTimestamp']);
            
            if (result.lexiconSearchTerm && result.lexiconOpenTimestamp) {
                // Check if this is a recent search (within last 5 seconds)
                const now = Date.now();
                if (now - result.lexiconOpenTimestamp < 5000) {
                    console.log('Setting search term from context menu:', result.lexiconSearchTerm);
                    
                    // Set the search input
                    if (this.searchInput) {
                        this.searchInput.value = result.lexiconSearchTerm;
                        this.handleSearch();
                    }
                    
                    // Switch to words tab if not already there
                    if (this.currentTab !== 'words') {
                        this.showTab('words');
                    }
                    
                    // Clear the search term from storage
                    await chrome.storage.local.remove(['lexiconSearchTerm', 'lexiconOpenTimestamp']);
                }
            }
        } catch (error) {
            console.error('Error handling context menu search:', error);
        }
    }
}

// Initialize options page when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.lexiconOptionsInitialized) {
        window.lexiconOptionsInitialized = true;
        window.lexiconOptions = new LexiconOptions();
        console.log('LexiconOptions initialized');
    } else {
        console.log('LexiconOptions already initialized, skipping');
    }
});

export default LexiconOptions;
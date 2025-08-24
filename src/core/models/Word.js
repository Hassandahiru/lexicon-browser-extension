import { v4 as uuidv4 } from 'uuid';

export class Word {
    constructor(data = {}) {
        this.id = data.id || null;
        this.uuid = data.uuid || uuidv4();
        this.term = data.term || '';
        this.definitions = data.definitions || [];
        this.categories = data.categories || [];
        this.bucket = data.bucket || null;
        this.phonetic = data.phonetic || '';
        this.phonetics = data.phonetics || [];
        this.origin = data.origin || '';
        this.dateAdded = data.dateAdded || new Date();
        this.lastReviewed = data.lastReviewed || null;
        this.reviewCount = data.reviewCount || 0;
        this.difficulty = data.difficulty || 'medium'; // easy, medium, hard
        this.isBookmarked = data.isBookmarked || false;
        this.notes = data.notes || '';
        this.tags = data.tags || [];
    }

    static createWithTerm(term, bucket = null) {
        return new Word({
            term: term.toLowerCase().trim(),
            bucket
        });
    }

    static fromJSON(json) {
        const wordData = typeof json === 'string' ? JSON.parse(json) : json;
        return new Word({
            ...wordData,
            dateAdded: wordData.dateAdded ? new Date(wordData.dateAdded) : new Date(),
            lastReviewed: wordData.lastReviewed ? new Date(wordData.lastReviewed) : null
        });
    }

    toJSON() {
        return {
            id: this.id,
            uuid: this.uuid,
            term: this.term,
            definitions: this.definitions,
            categories: this.categories,
            bucket: this.bucket,
            phonetic: this.phonetic,
            phonetics: this.phonetics,
            origin: this.origin,
            dateAdded: this.dateAdded.toISOString(),
            lastReviewed: this.lastReviewed ? this.lastReviewed.toISOString() : null,
            reviewCount: this.reviewCount,
            difficulty: this.difficulty,
            isBookmarked: this.isBookmarked,
            notes: this.notes,
            tags: this.tags
        };
    }

    // Definition management
    addDefinition(definition) {
        if (typeof definition === 'string') {
            this.definitions.push({
                partOfSpeech: 'unknown',
                definition: definition,
                example: null,
                synonyms: [],
                antonyms: []
            });
        } else {
            this.definitions.push({
                partOfSpeech: definition.partOfSpeech || 'unknown',
                definition: definition.definition || '',
                example: definition.example || null,
                synonyms: definition.synonyms || [],
                antonyms: definition.antonyms || []
            });
        }
        return this;
    }

    removeDefinition(index) {
        if (index >= 0 && index < this.definitions.length) {
            this.definitions.splice(index, 1);
        }
        return this;
    }

    getPrimaryDefinition() {
        return this.definitions.length > 0 ? this.definitions[0] : null;
    }

    getDefinitionsByPartOfSpeech(partOfSpeech) {
        return this.definitions.filter(def => def.partOfSpeech === partOfSpeech);
    }

    // Category management
    addCategory(category) {
        const normalizedCategory = category.toLowerCase().trim();
        if (!this.categories.includes(normalizedCategory)) {
            this.categories.push(normalizedCategory);
        }
        return this;
    }

    removeCategory(category) {
        const index = this.categories.indexOf(category.toLowerCase().trim());
        if (index !== -1) {
            this.categories.splice(index, 1);
        }
        return this;
    }

    hasCategory(category) {
        return this.categories.includes(category.toLowerCase().trim());
    }

    // Tag management
    addTag(tag) {
        const normalizedTag = tag.toLowerCase().trim();
        if (!this.tags.includes(normalizedTag)) {
            this.tags.push(normalizedTag);
        }
        return this;
    }

    removeTag(tag) {
        const index = this.tags.indexOf(tag.toLowerCase().trim());
        if (index !== -1) {
            this.tags.splice(index, 1);
        }
        return this;
    }

    hasTag(tag) {
        return this.tags.includes(tag.toLowerCase().trim());
    }

    // Bucket management
    setBucket(bucketId) {
        this.bucket = bucketId;
        return this;
    }

    removeBucket() {
        this.bucket = null;
        return this;
    }

    // Review management
    markReviewed() {
        this.lastReviewed = new Date();
        this.reviewCount += 1;
        return this;
    }

    setDifficulty(difficulty) {
        const validDifficulties = ['easy', 'medium', 'hard'];
        if (validDifficulties.includes(difficulty)) {
            this.difficulty = difficulty;
        }
        return this;
    }

    // Bookmark management
    toggleBookmark() {
        this.isBookmarked = !this.isBookmarked;
        return this;
    }

    bookmark() {
        this.isBookmarked = true;
        return this;
    }

    unbookmark() {
        this.isBookmarked = false;
        return this;
    }

    // Notes management
    setNotes(notes) {
        this.notes = notes;
        return this;
    }

    addNote(note) {
        if (this.notes) {
            this.notes += '\n' + note;
        } else {
            this.notes = note;
        }
        return this;
    }

    // Utility methods
    isValid() {
        return this.term && this.term.length > 0;
    }

    getDaysOld() {
        return Math.floor((new Date() - this.dateAdded) / (1000 * 60 * 60 * 24));
    }

    getDaysSinceLastReview() {
        if (!this.lastReviewed) return null;
        return Math.floor((new Date() - this.lastReviewed) / (1000 * 60 * 60 * 24));
    }

    needsReview(daysSinceLastReview = 7) {
        const daysSince = this.getDaysSinceLastReview();
        return daysSince === null || daysSince >= daysSinceLastReview;
    }

    getComplexity() {
        let complexity = 0;
        
        // More definitions = more complex
        complexity += this.definitions.length * 0.2;
        
        // Longer word = more complex
        complexity += this.term.length * 0.1;
        
        // Multiple categories = more complex
        complexity += this.categories.length * 0.1;
        
        // Has phonetics = more complex (foreign words)
        if (this.phonetics && this.phonetics.length > 0) complexity += 0.3;
        
        // Difficulty setting
        const difficultyMap = { easy: 0.2, medium: 0.5, hard: 1.0 };
        complexity += difficultyMap[this.difficulty] || 0.5;
        
        return Math.min(complexity, 2.0); // Cap at 2.0
    }

    matches(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        
        // Match term
        if (this.term.toLowerCase().includes(term)) return true;
        
        // Match definitions
        if (this.definitions.some(def => 
            def.definition.toLowerCase().includes(term) ||
            (def.example && def.example.toLowerCase().includes(term))
        )) return true;
        
        // Match categories
        if (this.categories.some(cat => cat.includes(term))) return true;
        
        // Match tags
        if (this.tags.some(tag => tag.includes(term))) return true;
        
        // Match notes
        if (this.notes && this.notes.toLowerCase().includes(term)) return true;
        
        return false;
    }

    // Create a summary for display
    getSummary() {
        const primaryDef = this.getPrimaryDefinition();
        return {
            term: this.term,
            definition: primaryDef ? primaryDef.definition : 'No definition available',
            partOfSpeech: primaryDef ? primaryDef.partOfSpeech : null,
            reviewCount: this.reviewCount,
            difficulty: this.difficulty,
            isBookmarked: this.isBookmarked,
            daysOld: this.getDaysOld(),
            needsReview: this.needsReview()
        };
    }

    // Clone the word
    clone() {
        return new Word(this.toJSON());
    }

    // Update from API response
    updateFromDictionaryAPI(apiResponse) {
        if (!apiResponse || !Array.isArray(apiResponse) || apiResponse.length === 0) {
            return this;
        }

        const data = apiResponse[0];
        
        // Update phonetics
        if (data.phonetic) {
            this.phonetic = data.phonetic;
        }
        
        if (data.phonetics && Array.isArray(data.phonetics)) {
            this.phonetics = data.phonetics.map(p => ({
                text: p.text || '',
                audio: p.audio || ''
            }));
        }

        // Update origin
        if (data.origin) {
            this.origin = data.origin;
        }

        // Update definitions
        if (data.meanings && Array.isArray(data.meanings)) {
            this.definitions = [];
            
            data.meanings.forEach(meaning => {
                const partOfSpeech = meaning.partOfSpeech || 'unknown';
                
                if (meaning.definitions && Array.isArray(meaning.definitions)) {
                    meaning.definitions.forEach(def => {
                        this.addDefinition({
                            partOfSpeech,
                            definition: def.definition || '',
                            example: def.example || null,
                            synonyms: def.synonyms || [],
                            antonyms: def.antonyms || []
                        });
                    });
                }
            });
        }

        return this;
    }
}

export default Word;
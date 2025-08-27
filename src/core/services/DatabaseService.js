import Dexie from 'dexie';

class DatabaseService extends Dexie {
  constructor() {
    super('LexiconDB');
    
    this.version(1).stores({
      words: '++id, term, definitions, categories, bucket, dateAdded, lastReviewed, reviewCount, difficulty',
      buckets: '++id, name, description, color, createdAt',
      sentences: '++id, wordId, sentence, source, createdAt',
      settings: '++id, key, value'
    });

    // Hooks for data validation and processing
    this.words.hook('creating', function(primKey, obj, trans) {
      obj.dateAdded = new Date();
      obj.lastReviewed = null;
      obj.reviewCount = 0;
      obj.difficulty = 'medium';
    });

    this.buckets.hook('creating', function(primKey, obj, trans) {
      obj.createdAt = new Date();
    });

    this.sentences.hook('creating', function(primKey, obj, trans) {
      obj.createdAt = new Date();
    });
  }

  // Word operations
  async addWord(wordData) {
    try {
      // Check for existing word before adding (case-insensitive)
      const normalizedTerm = wordData.term.toLowerCase().trim();
      const existingWord = await this.words.where('term').equals(normalizedTerm).first();
      if (existingWord) {
        throw new Error(`Word "${wordData.term}" already exists in your vocabulary`);
      }
      
      // Ensure we store the normalized term
      const normalizedWordData = { ...wordData, term: normalizedTerm };
      const id = await this.words.add(normalizedWordData);
      return await this.words.get(id);
    } catch (error) {
      console.error('Error adding word:', error);
      throw error;
    }
  }

  async getWord(id) {
    return await this.words.get(id);
  }

  async getWordByTerm(term) {
    return await this.words.where('term').equals(term).first();
  }

  async getAllWords() {
    return await this.words.orderBy('dateAdded').reverse().toArray();
  }

  async getWordsByBucket(bucketId) {
    return await this.words.where('bucket').equals(bucketId).toArray();
  }

  async searchWords(searchTerm) {
    return await this.words
      .filter(word => 
        word.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
        word.definitions.some(def => 
          def.definition.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
      .toArray();
  }

  async updateWord(id, updates) {
    return await this.words.update(id, updates);
  }

  async deleteWord(id) {
    // Also delete related sentences
    await this.sentences.where('wordId').equals(id).delete();
    return await this.words.delete(id);
  }

  async markWordReviewed(id) {
    const word = await this.words.get(id);
    if (word) {
      await this.words.update(id, {
        lastReviewed: new Date(),
        reviewCount: (word.reviewCount || 0) + 1
      });
    }
  }

  // Bucket operations
  async createBucket(bucketData) {
    const id = await this.buckets.add(bucketData);
    return await this.buckets.get(id);
  }

  async addBucket(bucketData) {
    return await this.createBucket(bucketData);
  }

  async getAllBuckets() {
    return await this.buckets.orderBy('createdAt').toArray();
  }

  async getBucket(id) {
    return await this.buckets.get(id);
  }

  async getBucketByName(name) {
    return await this.buckets.where('name').equals(name).first();
  }

  async updateBucket(id, updates) {
    return await this.buckets.update(id, updates);
  }

  async deleteBucket(id) {
    // Remove bucket from all words that reference it
    const words = await this.words.where('bucket').equals(id).toArray();
    await Promise.all(words.map(word => 
      this.words.update(word.id, { bucket: null })
    ));
    
    return await this.buckets.delete(id);
  }

  // Sentence operations
  async addSentence(sentenceData) {
    const id = await this.sentences.add(sentenceData);
    return await this.sentences.get(id);
  }

  async getSentencesForWord(wordId) {
    return await this.sentences.where('wordId').equals(wordId).toArray();
  }

  async getAllSentences() {
    return await this.sentences.orderBy('createdAt').reverse().toArray();
  }

  async deleteSentence(id) {
    return await this.sentences.delete(id);
  }

  // Settings operations
  async getSetting(key, defaultValue = null) {
    const setting = await this.settings.where('key').equals(key).first();
    return setting ? setting.value : defaultValue;
  }

  async setSetting(key, value) {
    const existing = await this.settings.where('key').equals(key).first();
    if (existing) {
      await this.settings.update(existing.id, { value });
    } else {
      await this.settings.add({ key, value });
    }
  }

  // Bulk operations
  async importWords(wordsArray) {
    const results = [];
    for (const wordData of wordsArray) {
      try {
        const word = await this.addWord(wordData);
        results.push({ success: true, word });
      } catch (error) {
        results.push({ success: false, error: error.message, term: wordData.term });
      }
    }
    return results;
  }

  async exportWords() {
    const words = await this.getAllWords();
    const buckets = await this.getAllBuckets();
    const sentences = await this.getAllSentences();
    
    return {
      words,
      buckets,
      sentences,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
  }

  // Statistics
  async getStats() {
    const totalWords = await this.words.count();
    const totalBuckets = await this.buckets.count();
    const totalSentences = await this.sentences.count();
    
    const reviewedWords = await this.words.where('lastReviewed').above(new Date(0)).count();
    const recentWords = await this.words.where('dateAdded').above(
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
    ).count();

    return {
      totalWords,
      totalBuckets,
      totalSentences,
      reviewedWords,
      recentWords,
      reviewProgress: totalWords > 0 ? (reviewedWords / totalWords * 100).toFixed(1) : 0
    };
  }

  // Database management
  async clearAllData() {
    await this.transaction('rw', this.words, this.buckets, this.sentences, this.settings, async () => {
      await this.words.clear();
      await this.buckets.clear();
      await this.sentences.clear();
      await this.settings.clear();
    });
  }

  async getDatabaseSize() {
    const stats = await this.getStats();
    return {
      ...stats,
      estimatedSizeKB: Math.round((stats.totalWords * 0.5 + stats.totalSentences * 0.3) * 10) / 10
    };
  }
}

// Create singleton instance
const dbService = new DatabaseService();

// Handle database errors
dbService.on('ready', () => {
  console.log('Lexicon database ready');
});

dbService.on('blocked', () => {
  console.error('Database blocked by other tabs');
});

dbService.on('versionchange', () => {
  console.log('Database version changed, reloading...');
  window.location.reload();
});

export default dbService;
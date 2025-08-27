class DictionaryService {
  constructor() {
    this.baseUrl = 'https://api.dictionaryapi.dev/api/v2/entries/en';
    this.cache = new Map();
    this.cacheTimeout = 24 * 60 * 60 * 1000; // 24 hours
  }

  async fetchDefinition(term) {
    if (!term || typeof term !== 'string') {
      throw new Error('Invalid term provided');
    }

    const normalizedTerm = term.toLowerCase().trim();
    console.log('DictionaryService: Fetching definition for term:', normalizedTerm);
    
    // Check cache first
    const cached = this.getCachedDefinition(normalizedTerm);
    if (cached) {
      console.log('DictionaryService: Found cached definition for:', normalizedTerm);
      return cached;
    }

    try {
      const url = `${this.baseUrl}/${encodeURIComponent(normalizedTerm)}`;
      console.log('DictionaryService: Making fetch request to:', url);
      
      const response = await fetch(url);
      console.log('DictionaryService: Fetch response status:', response.status);
      console.log('DictionaryService: Fetch response ok:', response.ok);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`No definition found for "${term}"`);
        }
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log('DictionaryService: API response data:', data);
      
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error(`No definition found for "${term}"`);
      }

      const processedData = this.processApiResponse(data);
      console.log('DictionaryService: Processed data:', processedData);
      
      // Cache the result
      this.cacheDefinition(normalizedTerm, processedData);
      
      return processedData;

    } catch (error) {
      console.error('DictionaryService: Error during fetch:', error);
      if (error.message.includes('fetch')) {
        throw new Error('Network error: Please check your internet connection');
      }
      throw error;
    }
  }

  processApiResponse(apiData) {
    if (!Array.isArray(apiData) || apiData.length === 0) {
      return null;
    }

    const entry = apiData[0];
    
    return {
      term: entry.word || '',
      phonetic: entry.phonetic || '',
      phonetics: this.processPhonetics(entry.phonetics || []),
      origin: entry.origin || '',
      meanings: this.processMeanings(entry.meanings || []),
      sourceUrls: entry.sourceUrls || [],
      license: entry.license || null
    };
  }

  processPhonetics(phonetics) {
    return phonetics.map(phonetic => ({
      text: phonetic.text || '',
      audio: phonetic.audio || '',
      sourceUrl: phonetic.sourceUrl || ''
    })).filter(phonetic => phonetic.text || phonetic.audio);
  }

  processMeanings(meanings) {
    return meanings.map(meaning => ({
      partOfSpeech: meaning.partOfSpeech || '',
      definitions: this.processDefinitions(meaning.definitions || []),
      synonyms: meaning.synonyms || [],
      antonyms: meaning.antonyms || []
    }));
  }

  processDefinitions(definitions) {
    return definitions.map((def, index) => ({
      id: index,
      definition: def.definition || '',
      example: def.example || null,
      synonyms: def.synonyms || [],
      antonyms: def.antonyms || []
    }));
  }

  getCachedDefinition(term) {
    const cached = this.cache.get(term);
    if (!cached) return null;

    const { data, timestamp } = cached;
    const now = Date.now();
    
    if (now - timestamp > this.cacheTimeout) {
      this.cache.delete(term);
      return null;
    }

    return data;
  }

  cacheDefinition(term, data) {
    this.cache.set(term, {
      data,
      timestamp: Date.now()
    });

    // Limit cache size to prevent memory issues
    if (this.cache.size > 100) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }

  clearCache() {
    this.cache.clear();
  }

  // Alternative API services as fallbacks
  async fetchFromBackupApi(term) {
    // You can add alternative dictionary APIs here
    // For example: WordsAPI, Oxford Dictionary API, etc.
    throw new Error('Backup dictionary service not implemented');
  }

  // Get pronunciation audio URL
  getPronunciationAudio(phonetics) {
    if (!Array.isArray(phonetics)) return null;
    
    const phoneticWithAudio = phonetics.find(p => p.audio && p.audio.length > 0);
    return phoneticWithAudio ? phoneticWithAudio.audio : null;
  }

  // Extract just the definitions for simple display
  getSimpleDefinitions(processedData) {
    if (!processedData || !processedData.meanings) return [];

    const definitions = [];
    
    processedData.meanings.forEach(meaning => {
      meaning.definitions.forEach(def => {
        definitions.push({
          partOfSpeech: meaning.partOfSpeech,
          definition: def.definition,
          example: def.example
        });
      });
    });

    return definitions;
  }

  // Get all synonyms from the definition
  getAllSynonyms(processedData) {
    if (!processedData || !processedData.meanings) return [];

    const synonyms = new Set();

    processedData.meanings.forEach(meaning => {
      // Add meaning-level synonyms
      meaning.synonyms?.forEach(synonym => synonyms.add(synonym));
      
      // Add definition-level synonyms
      meaning.definitions?.forEach(def => {
        def.synonyms?.forEach(synonym => synonyms.add(synonym));
      });
    });

    return Array.from(synonyms);
  }

  // Get all antonyms from the definition
  getAllAntonyms(processedData) {
    if (!processedData || !processedData.meanings) return [];

    const antonyms = new Set();

    processedData.meanings.forEach(meaning => {
      // Add meaning-level antonyms
      meaning.antonyms?.forEach(antonym => antonyms.add(antonym));
      
      // Add definition-level antonyms
      meaning.definitions?.forEach(def => {
        def.antonyms?.forEach(antonym => antonyms.add(antonym));
      });
    });

    return Array.from(antonyms);
  }

  // Check if a term exists in the dictionary
  async checkTermExists(term) {
    try {
      await this.fetchDefinition(term);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get suggestions for misspelled words (basic implementation)
  getSuggestions(term) {
    // This is a basic implementation
    // In a real app, you might use a spell-checking service
    const suggestions = [];
    
    // Simple suggestions based on common typos
    const commonTypos = {
      'recieve': 'receive',
      'seperate': 'separate',
      'definately': 'definitely',
      'occured': 'occurred',
      'neccessary': 'necessary',
      'begining': 'beginning',
      'maintainance': 'maintenance',
      'independant': 'independent',
      'existance': 'existence',
      'appearence': 'appearance'
    };

    if (commonTypos[term.toLowerCase()]) {
      suggestions.push(commonTypos[term.toLowerCase()]);
    }

    return suggestions;
  }

  // Get cache statistics
  getCacheStats() {
    return {
      size: this.cache.size,
      terms: Array.from(this.cache.keys())
    };
  }

  // Batch fetch definitions (with rate limiting)
  async fetchMultipleDefinitions(terms, delayMs = 100) {
    const results = [];
    
    for (let i = 0; i < terms.length; i++) {
      try {
        const definition = await this.fetchDefinition(terms[i]);
        results.push({ term: terms[i], definition, error: null });
      } catch (error) {
        results.push({ term: terms[i], definition: null, error: error.message });
      }

      // Add delay to respect API rate limits
      if (i < terms.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return results;
  }

  // Convert API response to Word model format
  toWordModelFormat(apiResponse) {
    if (!apiResponse) return null;

    const definitions = this.getSimpleDefinitions(apiResponse);
    
    return {
      term: apiResponse.term,
      definitions: definitions,
      phonetic: apiResponse.phonetic,
      phonetics: apiResponse.phonetics,
      origin: apiResponse.origin,
      categories: this.extractCategories(apiResponse),
      synonyms: this.getAllSynonyms(apiResponse),
      antonyms: this.getAllAntonyms(apiResponse)
    };
  }

  extractCategories(apiResponse) {
    if (!apiResponse.meanings) return [];
    
    const categories = new Set();
    apiResponse.meanings.forEach(meaning => {
      if (meaning.partOfSpeech) {
        categories.add(meaning.partOfSpeech);
      }
    });
    
    return Array.from(categories);
  }
}

// Create singleton instance
const dictionaryService = new DictionaryService();

export default dictionaryService;
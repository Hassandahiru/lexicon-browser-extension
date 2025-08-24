class AIService {
  constructor() {
    this.isAvailable = false;
    this.session = null;
    this.checkAvailability();
  }

  async checkAvailability() {
    try {
      // Check for Chrome's built-in AI APIs
      if ('ai' in window && 'languageModel' in window.ai) {
        this.isAvailable = await window.ai.languageModel.capabilities();
        if (this.isAvailable.available === 'readily') {
          console.log('Chrome AI API available');
          return true;
        }
      }
    } catch (error) {
      console.warn('Chrome AI API not available:', error);
    }
    
    this.isAvailable = false;
    return false;
  }

  async initializeSession() {
    if (!this.isAvailable) {
      throw new Error('AI service not available');
    }

    try {
      if (!this.session) {
        this.session = await window.ai.languageModel.create({
          systemPrompt: `You are a helpful assistant for vocabulary learning. 
            Generate clear, contextual sentences that demonstrate the meaning of words.
            Keep sentences concise but meaningful, suitable for language learners.
            Focus on common usage patterns and practical examples.`
        });
      }
      return this.session;
    } catch (error) {
      console.error('Failed to initialize AI session:', error);
      throw new Error('Failed to initialize AI service');
    }
  }

  async generateSentence(word, definition = null) {
    try {
      // Try Chrome's built-in AI first
      if (this.isAvailable) {
        return await this.generateWithChromeAI(word, definition);
      }
      
      // Fallback to template-based generation
      return this.generateWithTemplate(word, definition);
      
    } catch (error) {
      console.error('Error generating sentence:', error);
      // Final fallback to simple template
      return this.getSimpleTemplate(word);
    }
  }

  async generateWithChromeAI(word, definition) {
    const session = await this.initializeSession();
    
    let prompt = `Generate a clear, natural sentence using the word "${word}".`;
    if (definition) {
      prompt += ` The word means: ${definition}`;
    }
    prompt += ' Make the sentence practical and educational for vocabulary learning.';

    try {
      const response = await session.prompt(prompt);
      return this.cleanGeneratedText(response);
    } catch (error) {
      console.error('Chrome AI generation failed:', error);
      throw error;
    }
  }

  generateWithTemplate(word, definition) {
    // Template-based sentence generation as fallback
    const templates = this.getSentenceTemplates(word, definition);
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    return randomTemplate;
  }

  getSentenceTemplates(word, definition) {
    const templates = [
      `The concept of ${word} is important in many contexts.`,
      `Understanding ${word} helps us communicate more effectively.`,
      `${word.charAt(0).toUpperCase() + word.slice(1)} plays a significant role in daily life.`,
      `Many people find ${word} to be quite interesting.`,
      `The term ${word} is commonly used in various situations.`,
      `Learning about ${word} can broaden one's vocabulary.`,
      `${word.charAt(0).toUpperCase() + word.slice(1)} is a word worth knowing.`,
      `People often encounter ${word} in their reading.`,
      `The meaning of ${word} becomes clearer with examples.`,
      `${word.charAt(0).toUpperCase() + word.slice(1)} is relevant to many discussions.`
    ];

    // Add definition-specific templates if available
    if (definition) {
      templates.push(
        `Based on its meaning, ${word} can be understood as something that ${definition.toLowerCase()}.`,
        `When we say ${word}, we're referring to ${definition.toLowerCase()}.`,
        `The word ${word} describes ${definition.toLowerCase()}.`
      );
    }

    return templates;
  }

  getSimpleTemplate(word) {
    return `Here's an example sentence with the word "${word}": The term ${word} is commonly used in conversation.`;
  }

  cleanGeneratedText(text) {
    if (!text || typeof text !== 'string') {
      return 'Could not generate sentence.';
    }

    // Remove extra whitespace and newlines
    let cleaned = text.trim().replace(/\s+/g, ' ');
    
    // Ensure sentence ends with punctuation
    if (!/[.!?]$/.test(cleaned)) {
      cleaned += '.';
    }

    // Capitalize first letter
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

    return cleaned;
  }

  async generateMultipleSentences(word, count = 3, definition = null) {
    const sentences = [];
    
    for (let i = 0; i < count; i++) {
      try {
        const sentence = await this.generateSentence(word, definition);
        if (sentence && !sentences.includes(sentence)) {
          sentences.push(sentence);
        }
      } catch (error) {
        console.warn(`Failed to generate sentence ${i + 1}:`, error);
      }
      
      // Small delay between generations
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return sentences;
  }

  async generateContextualSentence(word, context, definition = null) {
    try {
      if (this.isAvailable) {
        const session = await this.initializeSession();
        
        let prompt = `Generate a sentence using the word "${word}" in the context of ${context}.`;
        if (definition) {
          prompt += ` The word means: ${definition}`;
        }
        
        const response = await session.prompt(prompt);
        return this.cleanGeneratedText(response);
      }
      
      // Fallback to context-aware templates
      return this.generateContextualTemplate(word, context, definition);
      
    } catch (error) {
      return this.generateWithTemplate(word, definition);
    }
  }

  generateContextualTemplate(word, context, definition) {
    const contextTemplates = {
      academic: [
        `In academic research, ${word} is often discussed as a key concept.`,
        `Students frequently encounter ${word} in their academic studies.`,
        `The scholarly definition of ${word} is essential for understanding the subject.`
      ],
      business: [
        `In the business world, ${word} plays a crucial role in decision-making.`,
        `Companies often consider ${word} when developing strategies.`,
        `Understanding ${word} is important for business success.`
      ],
      daily: [
        `In daily life, we often encounter situations involving ${word}.`,
        `${word.charAt(0).toUpperCase() + word.slice(1)} is something we deal with regularly.`,
        `People use ${word} in everyday conversation.`
      ],
      technical: [
        `From a technical perspective, ${word} refers to a specific concept.`,
        `Engineers and technicians frequently work with ${word}.`,
        `The technical definition of ${word} is important for professionals.`
      ]
    };

    const templates = contextTemplates[context] || contextTemplates.daily;
    return templates[Math.floor(Math.random() * templates.length)];
  }

  async destroySession() {
    if (this.session) {
      try {
        if (typeof this.session.destroy === 'function') {
          await this.session.destroy();
        }
      } catch (error) {
        console.warn('Error destroying AI session:', error);
      }
      this.session = null;
    }
  }

  // Check if AI features are supported
  isAIAvailable() {
    return this.isAvailable;
  }

  // Get capabilities information
  async getCapabilities() {
    try {
      if ('ai' in window && 'languageModel' in window.ai) {
        return await window.ai.languageModel.capabilities();
      }
    } catch (error) {
      console.error('Error getting AI capabilities:', error);
    }
    return { available: 'no' };
  }

  // Generate word associations
  async generateAssociations(word) {
    const associations = [];
    
    // Simple word associations based on common patterns
    const commonAssociations = {
      // Add word association patterns here
      'happy': ['joy', 'cheerful', 'content', 'pleased'],
      'sad': ['sorrow', 'melancholy', 'grief', 'unhappy'],
      'big': ['large', 'huge', 'enormous', 'massive'],
      'small': ['tiny', 'little', 'miniature', 'minute']
    };

    if (commonAssociations[word.toLowerCase()]) {
      return commonAssociations[word.toLowerCase()];
    }

    if (this.isAvailable) {
      try {
        const session = await this.initializeSession();
        const prompt = `List 4 words that are commonly associated with or related to "${word}". Provide just the words, comma-separated.`;
        const response = await session.prompt(prompt);
        
        if (response) {
          return response.split(',').map(w => w.trim()).filter(w => w.length > 0);
        }
      } catch (error) {
        console.warn('AI association generation failed:', error);
      }
    }

    return [];
  }

  // Simple difficulty assessment
  assessWordDifficulty(word, definition) {
    let difficulty = 'medium';
    
    // Basic heuristics for difficulty
    const wordLength = word.length;
    const definitionComplexity = definition ? definition.length : 0;
    
    if (wordLength <= 4 && definitionComplexity <= 50) {
      difficulty = 'easy';
    } else if (wordLength >= 10 || definitionComplexity >= 100) {
      difficulty = 'hard';
    }
    
    return difficulty;
  }

  // Cleanup method
  cleanup() {
    this.destroySession();
  }
}

// Create singleton instance
const aiService = new AIService();

// Cleanup when extension is unloaded
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    aiService.cleanup();
  });
}

export default aiService;
# Lexicon - Vocabulary Builder Chrome Extension

## Project Overview

Lexicon is a sophisticated Chrome extension designed for vocabulary learning with AI-powered sentence generation and contextual word discovery. The extension provides users with a comprehensive platform to build, organize, and review their vocabulary through intelligent features and modern Material Design interface.

## Technical Architecture

### Core Technology Stack

- **Framework**: Vanilla JavaScript (ES6+)
- **Build System**: Webpack 5 with Babel transpilation
- **Database**: IndexedDB via Dexie.js
- **UI Framework**: Material Design 3 (Custom Implementation)
- **AI Integration**: Chrome's Built-in AI APIs (with fallbacks)
- **External APIs**: Dictionary API (dictionaryapi.dev)
- **Dependencies**:
  - `dexie@4.0.8` - IndexedDB wrapper for database operations
  - `uuid@10.0.0` - UUID generation for data models

### Extension Architecture

The extension follows Chrome Extension Manifest V3 specifications with a modular, service-oriented architecture:

#### Manifest Configuration (`manifest.json`)
- **Manifest Version**: 3
- **Permissions**: 
  - `storage` - Chrome storage API access
  - `activeTab` - Active tab interaction
  - `scripting` - Content script injection
  - `contextMenus` - Context menu integration
- **Host Permissions**: Dictionary API and web content access
- **Content Scripts**: Injected on all URLs for word selection
- **Service Worker**: Background processing and event handling

### Project Structure

```
src/
├── background/           # Service worker for background processing
│   └── service-worker.js # Context menus, background tasks, extension lifecycle
├── content/             # Content scripts for web page interaction
│   ├── content-script.js # Text selection and page interaction
│   └── content-script.css # Styling for content script features
├── core/                # Core business logic
│   ├── models/          # Data models
│   │   ├── Word.js      # Word entity model with CRUD methods
│   │   └── Bucket.js    # Bucket (category) model for organization
│   ├── services/        # Service layer
│   │   ├── DatabaseService.js    # IndexedDB operations with Dexie
│   │   ├── DictionaryService.js  # External API integration
│   │   └── AIService.js          # AI sentence generation
│   └── utils/           # Utility functions (reserved for future use)
├── popup/               # Extension popup interface
│   ├── popup.html       # Main UI structure with Material Design
│   ├── popup.css        # Component-specific styles
│   └── popup.js         # Complete popup functionality and UI logic
├── options/             # Settings/options page
│   ├── options.html     # Settings page structure
│   ├── options.css      # Settings page styles
│   └── options.js       # Settings functionality (basic implementation)
├── ui/                  # Shared UI components and styles
│   ├── components/      # Reusable components (reserved for future modular components)
│   └── styles/          # Design system
│       ├── material-theme.css    # Complete Material Design 3 system
│       └── animations.css        # Comprehensive animation library
└── assets/              # Static assets
    └── icons/           # Extension icons (16, 32, 48, 128px)
```

### Implementation Status

**✅ Fully Implemented:**
- Core data models with complete CRUD operations
- Database service with IndexedDB integration
- Dictionary API service with caching
- AI service with Chrome AI integration and fallbacks
- Complete popup interface with Material Design
- Service worker with context menu integration
- Content script foundation for future text selection features
- Comprehensive build system with Webpack

**🚧 Component Architecture:**
The `src/ui/components/` directory is intentionally empty as the current implementation uses a monolithic approach for the popup interface. This directory is reserved for future modularization when the extension grows to include:
- Reusable word card components
- Modal dialog components  
- Form input components
- Notification components
- Chart/statistics components

**📋 Future Development:**
- Advanced content script features (text highlighting, floating tooltips)
- Comprehensive settings page
- Component library modularization
- Advanced statistics and analytics
- Spaced repetition algorithms

## Core Components

### Database Layer (DatabaseService.js)

**Technology**: IndexedDB with Dexie.js wrapper
**Location**: `src/core/services/DatabaseService.js`

The database service implements a comprehensive data persistence layer with the following schema:

#### Database Schema
```javascript
// Tables
words: '++id, term, definitions, categories, bucket, dateAdded, lastReviewed, reviewCount, difficulty'
buckets: '++id, name, description, color, createdAt'
sentences: '++id, wordId, sentence, source, createdAt'
settings: '++id, key, value'
```

#### Key Features
- **CRUD Operations**: Full Create, Read, Update, Delete operations for all entities
- **Data Validation**: Automatic timestamping and validation hooks
- **Search Functionality**: Full-text search across word terms and definitions
- **Relationship Management**: Proper foreign key handling between words, buckets, and sentences
- **Bulk Operations**: Import/export functionality for data portability
- **Statistics**: Real-time statistics calculation for user progress tracking
- **Caching**: In-memory caching for frequently accessed data

#### API Methods
- Word operations: `addWord()`, `getWord()`, `updateWord()`, `deleteWord()`, `searchWords()`
- Bucket operations: `createBucket()`, `getAllBuckets()`, `updateBucket()`, `deleteBucket()`
- Sentence operations: `addSentence()`, `getSentencesForWord()`, `deleteSentence()`
- Statistics: `getStats()`, `getDatabaseSize()`
- Bulk operations: `importWords()`, `exportWords()`

### Data Models

#### Word Model (`src/core/models/Word.js`)
Comprehensive word entity with rich metadata:

```javascript
{
  id: number,              // Database ID
  uuid: string,            // Unique identifier
  term: string,            // Word term
  definitions: Array,      // Array of definition objects
  categories: Array,       // Part of speech categories
  bucket: number,          // Bucket ID reference
  phonetic: string,        // Pronunciation guide
  phonetics: Array,        // Audio pronunciation data
  origin: string,          // Word etymology
  dateAdded: Date,         // Creation timestamp
  lastReviewed: Date,      // Last review timestamp
  reviewCount: number,     // Review frequency counter
  difficulty: string,      // easy|medium|hard
  isBookmarked: boolean,   // Bookmark status
  notes: string,           // User notes
  tags: Array             // Custom tags
}
```

**Key Features**:
- JSON serialization/deserialization
- Fluent API for method chaining
- Advanced search matching
- Complexity calculation algorithm
- Dictionary API integration helpers

#### Bucket Model (`src/core/models/Bucket.js`)
Organization system for categorizing words:

```javascript
{
  id: number,              // Database ID
  uuid: string,            // Unique identifier
  name: string,            // Bucket name
  description: string,     // Description
  color: string,           // Hex color code
  createdAt: Date,         // Creation timestamp
  updatedAt: Date,         // Last update timestamp
  isDefault: boolean,      // Default bucket flag
  sortOrder: number,       // Display order
  isArchived: boolean      // Archive status
}
```

**Features**:
- Color palette management with predefined Material Design colors
- Preset templates for common vocabulary categories
- Color manipulation utilities (RGB conversion, lighter/darker variants)
- Validation system for names and colors

### External API Integration

#### Dictionary Service (`src/core/services/DictionaryService.js`)
**API Provider**: Dictionary API (api.dictionaryapi.dev)
**Location**: `src/core/services/DictionaryService.js`

Handles all external dictionary lookups with robust error handling and caching:

**Features**:
- **Caching System**: 24-hour in-memory cache to reduce API calls
- **Error Handling**: Comprehensive error handling with fallback mechanisms
- **Data Processing**: Standardized data transformation from API response
- **Rate Limiting**: Built-in request throttling for batch operations
- **Offline Support**: Graceful degradation when API unavailable

**API Response Processing**:
- Phonetic information extraction
- Definition categorization by part of speech
- Synonym and antonym collection
- Example sentence extraction
- Audio pronunciation URL handling

#### AI Service (`src/core/services/AIService.js`)
**AI Provider**: Chrome's Built-in AI APIs (with template fallbacks)
**Location**: `src/core/services/AIService.js`

Provides intelligent sentence generation and vocabulary assistance:

**Features**:
- **Chrome AI Integration**: Leverages browser's built-in language models
- **Fallback System**: Template-based generation when AI unavailable
- **Contextual Generation**: Context-aware sentence creation
- **Multiple Sentences**: Batch sentence generation
- **Difficulty Assessment**: Automatic word difficulty evaluation
- **Session Management**: Proper AI session lifecycle management

**Generation Capabilities**:
- Basic sentence generation
- Context-specific sentences (academic, business, technical, daily)
- Word association generation
- Multiple sentence variations
- Template-based fallbacks for reliability

### User Interface

#### Design System
**Framework**: Custom Material Design 3 implementation
**Location**: `src/ui/styles/material-theme.css`

**Key Features**:
- **Typography Scale**: Complete Material Design typography system
- **Color System**: Comprehensive color palette with semantic naming
- **Component Library**: Buttons, cards, inputs, chips, lists
- **Elevation System**: Box-shadow elevation levels
- **Spacing System**: 8px grid-based spacing scale
- **Animation System**: Consistent timing and easing functions

#### Popup Interface (`src/popup/popup.html`)
**Dimensions**: 400px width, max 600px height
**Components**:

1. **Header Section**:
   - Gradient background with brand identity
   - Search functionality with real-time filtering
   - Settings and statistics access buttons

2. **Statistics Dashboard**:
   - Real-time word count display
   - Review progress tracking
   - Bucket organization metrics

3. **Filter System**:
   - Tab-based filtering (All, Recent, Review, Bookmarks)
   - Bucket-based filtering dropdown
   - Search result management

4. **Word List**:
   - Card-based word display
   - Hover interactions and micro-animations
   - Quick action buttons (bookmark, review)
   - Phonetic pronunciation display

5. **Modal Dialogs**:
   - Add word modal with validation
   - Word detail view with full definition
   - AI-generated sentence display
   - Interactive pronunciation features

#### Responsive Design
- Mobile-first approach for various screen sizes
- Flexible grid layouts
- Touch-friendly interaction targets
- Optimized for Chrome extension constraints

### Build System

#### Webpack Configuration (`webpack.config.js`)
**Build Tool**: Webpack 5 with development/production modes

**Entry Points**:
- `popup`: Main popup interface
- `options`: Settings page
- `content-script`: Content script injection
- `service-worker`: Background service worker

**Features**:
- **Babel Transpilation**: ES6+ to ES5 compatibility
- **CSS Processing**: PostCSS with extraction for production
- **Asset Management**: Image and font optimization
- **Source Maps**: Development debugging support
- **Hot Reloading**: Development mode file watching
- **Production Optimization**: Minification and bundling

**Output Structure**:
```
dist/
├── src/
│   ├── popup/
│   │   ├── popup.js
│   │   ├── popup.html
│   │   └── popup.css
│   ├── options/
│   ├── content-script/
│   ├── service-worker/
│   └── assets/
└── manifest.json
```

## Data Flow Architecture

### Word Addition Flow
1. User inputs word in popup interface
2. Dictionary service fetches definition from external API
3. AI service generates contextual sentences
4. Word model created with all metadata
5. Database service persists to IndexedDB
6. UI updates with new word card

### Search and Filter Flow
1. User input triggers search function
2. Database service performs full-text search
3. Results filtered by active bucket/category
4. UI renders filtered word cards
5. Real-time updates as user types

### Review System Flow
1. Algorithm identifies words needing review
2. Review UI presents word for user interaction
3. User marks word as reviewed
4. Database updates review statistics
5. Progress metrics recalculated
6. UI reflects updated statistics

## Security and Privacy

### Data Security
- **Local Storage**: All data stored locally in IndexedDB
- **No Cloud Sync**: No personal data transmitted to external servers
- **API Security**: HTTPS-only external API communication
- **Input Validation**: Comprehensive input sanitization

### Privacy Features
- **Offline Capability**: Full functionality without internet
- **No Tracking**: No user behavior analytics
- **Data Ownership**: User maintains complete control over data
- **Export Functionality**: Data portability for user autonomy

## Performance Optimization

### Database Performance
- **Indexing Strategy**: Optimized database indices for fast queries
- **Lazy Loading**: On-demand data loading to reduce memory usage
- **Batch Operations**: Efficient bulk data operations
- **Connection Pooling**: Proper IndexedDB connection management

### UI Performance
- **Virtual Scrolling**: Large list optimization (when implemented)
- **Debounced Search**: Reduced API calls during typing
- **Efficient Rendering**: Minimal DOM manipulation
- **CSS Animations**: Hardware-accelerated transitions

### Memory Management
- **Service Cleanup**: Proper cleanup of AI sessions
- **Cache Limits**: Bounded cache sizes to prevent memory leaks
- **Event Listener Management**: Proper attachment/detachment

## Development Workflow

### Build Commands
```bash
npm run build    # Production build
npm run dev      # Development build with watch
npm run clean    # Clean dist directory
npm run package  # Create extension ZIP
```

### Development Setup
1. Clone repository
2. Install dependencies: `npm install`
3. Run development build: `npm run dev`
4. Load unpacked extension in Chrome
5. Test functionality and iterate

### Testing Strategy
- Manual testing across different Chrome versions
- Dictionary API integration testing
- IndexedDB performance testing
- UI responsiveness testing
- Extension lifecycle testing

## Development and Testing

### Build Commands

```bash
npm install          # Install dependencies
npm run build        # Production build
npm run dev          # Development build with watch mode
npm run clean        # Clean dist directory  
npm run package      # Create extension ZIP for distribution
```

### Loading Extension for Testing

1. **Build the extension**:
   ```bash
   npm run dev  # or npm run build
   ```

2. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode" 
   - Click "Load unpacked"
   - Select the generated `dist/` folder

3. **Test functionality**:
   - Click extension icon in toolbar
   - Add words and test dictionary integration
   - Test AI sentence generation
   - Verify data persistence with IndexedDB

### Current Implementation Status

**✅ Working Features:**
- Complete vocabulary management system
- Dictionary API integration with offline fallback
- AI-powered sentence generation
- Material Design interface with animations
- Search and filtering capabilities  
- Statistics and progress tracking
- Context menu integration (basic)
- Data export/import functionality

**⚠️ Partial Implementation:**
- Content script foundation (text selection ready)
- Service worker with context menus
- Options page structure (minimal)

**🚧 Future Enhancements:**

#### Planned Features
- **Enhanced Content Script**: Word highlighting on web pages
- **Advanced Context Menus**: Quick word addition from any webpage  
- **Spaced Repetition**: Intelligent review scheduling algorithms
- **Import/Export**: CSV, JSON, and Anki deck compatibility
- **Themes**: Multiple UI themes and dark mode
- **Analytics**: Learning progress visualization and insights
- **Offline Mode**: Complete offline functionality
- **Sync**: Cross-device synchronization

#### Technical Improvements  
- **TypeScript Migration**: Enhanced type safety and developer experience
- **Unit Testing**: Comprehensive test suite with Jest
- **E2E Testing**: Automated user journey testing with Playwright
- **Component Library**: Modular UI component architecture
- **Performance Monitoring**: Real-time performance metrics
- **PWA Features**: Service worker caching and offline capabilities

## API Reference

### DatabaseService Methods

```javascript
// Word Operations
await dbService.addWord(wordData)
await dbService.getWord(id)
await dbService.getAllWords()
await dbService.updateWord(id, updates)
await dbService.deleteWord(id)
await dbService.searchWords(searchTerm)

// Bucket Operations  
await dbService.createBucket(bucketData)
await dbService.getAllBuckets()
await dbService.updateBucket(id, updates)
await dbService.deleteBucket(id)

// Statistics
await dbService.getStats()
await dbService.getDatabaseSize()
```

### DictionaryService Methods

```javascript
// Definition Lookup
await dictionaryService.fetchDefinition(term)
await dictionaryService.fetchMultipleDefinitions(terms)

// Utility Methods
dictionaryService.clearCache()
dictionaryService.getCacheStats()
await dictionaryService.checkTermExists(term)
```

### AIService Methods

```javascript
// Sentence Generation
await aiService.generateSentence(word, definition)
await aiService.generateMultipleSentences(word, count)
await aiService.generateContextualSentence(word, context)

// Utility Methods
await aiService.checkAvailability()
await aiService.getCapabilities()
aiService.assessWordDifficulty(word, definition)
```

## Conclusion

Lexicon represents a comprehensive vocabulary learning solution built with modern web technologies and Chrome extension best practices. The modular architecture, robust data management, and intelligent AI integration provide users with a powerful tool for vocabulary acquisition and retention. The Material Design interface ensures a consistent, intuitive user experience while the local-first approach maintains user privacy and data security.

The extension demonstrates advanced Chrome extension development techniques including IndexedDB integration, external API consumption, AI service integration, and responsive design implementation within the constraints of the extension environment.
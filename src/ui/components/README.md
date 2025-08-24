# UI Components Directory

This directory is reserved for reusable UI components that will be created as the Lexicon extension grows and becomes more modular.

## Planned Component Architecture

The current implementation uses a monolithic approach in `popup.js`, but future development will extract reusable components into this directory:

### Core Components (Planned)

#### `WordCard.js`
- Reusable word display component
- Handles word term, definition, phonetics
- Bookmark and review actions
- Hover states and animations

#### `Modal.js`
- Base modal component
- Backdrop handling, animations
- Close functionality and keyboard shortcuts
- Customizable content slots

#### `SearchInput.js`
- Enhanced search component
- Auto-complete functionality
- Recent searches
- Search suggestions

#### `StatisticsChart.js`
- Learning progress visualization
- Chart.js or D3.js integration
- Multiple chart types (line, bar, pie)
- Interactive tooltips

#### `NotificationToast.js`
- Toast notification system
- Different notification types (success, error, warning, info)
- Auto-dismiss timers
- Queue management for multiple notifications

#### `BucketSelector.js`
- Bucket selection dropdown
- Color-coded bucket display
- Create new bucket inline
- Drag and drop bucket assignment

### Component Structure Example

```javascript
// Example: WordCard.js
export class WordCard {
    constructor(wordData, options = {}) {
        this.wordData = wordData;
        this.options = options;
        this.element = this.createElement();
        this.attachEventListeners();
    }

    createElement() {
        // Create DOM elements
    }

    attachEventListeners() {
        // Attach component-specific event listeners
    }

    render() {
        // Render component with current data
    }

    destroy() {
        // Cleanup when component is removed
    }
}
```

## Migration Strategy

When the extension grows to require component modularity:

1. **Extract components** from `popup.js` one by one
2. **Create base classes** for common functionality
3. **Implement event system** for component communication
4. **Add TypeScript** for better component APIs
5. **Create component tests** for isolated testing

## Benefits of Future Component Architecture

- **Reusability**: Components can be used across popup, options, and content scripts
- **Maintainability**: Easier to maintain and debug isolated components
- **Testing**: Components can be unit tested in isolation
- **Performance**: Lazy loading of components not immediately needed
- **Consistency**: Shared components ensure consistent UI/UX

## Current Status

**Status**: 📁 Directory placeholder - Components will be extracted as the codebase grows
**Priority**: Low - Current monolithic approach works well for the current scope
**Next Steps**: Component extraction will begin when popup.js exceeds ~1000 lines or when adding content script UI components
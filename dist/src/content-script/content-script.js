/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	// The require scope
/******/ 	var __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
/*!***************************************!*\
  !*** ./src/content/content-script.js ***!
  \***************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
// Lexicon Chrome Extension - Content Script
var LexiconContentScript = /*#__PURE__*/function () {
  function LexiconContentScript() {
    _classCallCheck(this, LexiconContentScript);
    this.selectedText = '';
    this.isEnabled = true;
    this.initializeContentScript();
    this.attachEventListeners();
  }
  return _createClass(LexiconContentScript, [{
    key: "initializeContentScript",
    value: function initializeContentScript() {
      console.log('Lexicon content script loaded');
      this.createContextMenu();
    }
  }, {
    key: "createContextMenu",
    value: function createContextMenu() {
      // Context menu functionality will be handled by the service worker
      // This is just a placeholder for future text selection features
    }
  }, {
    key: "attachEventListeners",
    value: function attachEventListeners() {
      var _this = this;
      // Listen for text selection
      document.addEventListener('mouseup', function (e) {
        _this.handleTextSelection(e);
      });

      // Listen for messages from popup/background
      chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
        _this.handleMessage(message, sender, sendResponse);
      });
    }
  }, {
    key: "handleTextSelection",
    value: function handleTextSelection(e) {
      var selection = window.getSelection();
      var selectedText = selection.toString().trim();
      if (selectedText && selectedText.length > 0 && selectedText.length < 100) {
        this.selectedText = selectedText;
        console.log('Text selected:', selectedText);
        // Future: Show floating action button or tooltip
      }
    }
  }, {
    key: "handleMessage",
    value: function handleMessage(message, sender, sendResponse) {
      switch (message.action) {
        case 'getSelectedText':
          sendResponse({
            text: this.selectedText
          });
          break;
        case 'addSelectedWord':
          this.addSelectedWordToVocabulary();
          sendResponse({
            success: true
          });
          break;
        default:
          console.log('Unknown message:', message);
      }
    }
  }, {
    key: "addSelectedWordToVocabulary",
    value: function addSelectedWordToVocabulary() {
      if (this.selectedText) {
        // Send message to popup/background to add the word
        chrome.runtime.sendMessage({
          action: 'addWord',
          word: this.selectedText.toLowerCase()
        });
      }
    }

    // Method to highlight added words on the page (future feature)
  }, {
    key: "highlightKnownWords",
    value: function highlightKnownWords() {
      // This would highlight words that are in the user's vocabulary
      console.log('Highlighting known words - feature coming soon');
    }
  }]);
}(); // Initialize content script
var lexiconContentScript = new LexiconContentScript();
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LexiconContentScript);
/******/ })()
;
//# sourceMappingURL=content-script.js.map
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
/*!******************************************!*\
  !*** ./src/background/service-worker.js ***!
  \******************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var _chrome$alarms;
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
// Lexicon Chrome Extension - Service Worker
var LexiconServiceWorker = /*#__PURE__*/function () {
  function LexiconServiceWorker() {
    _classCallCheck(this, LexiconServiceWorker);
    this.initializeServiceWorker();
    this.setupEventListeners();
  }
  return _createClass(LexiconServiceWorker, [{
    key: "initializeServiceWorker",
    value: function initializeServiceWorker() {
      console.log('Lexicon service worker initialized');
      this.createContextMenus();
    }
  }, {
    key: "setupEventListeners",
    value: function setupEventListeners() {
      var _this = this;
      // Extension installation/update
      chrome.runtime.onInstalled.addListener(function (details) {
        _this.handleInstallation(details);
      });

      // Context menu clicks
      chrome.contextMenus.onClicked.addListener(function (info, tab) {
        _this.handleContextMenuClick(info, tab);
      });

      // Messages from content script or popup
      chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
        _this.handleMessage(message, sender, sendResponse);
        return true; // Keep message channel open for async response
      });

      // Tab updates (for future features)
      chrome.tabs.onUpdated.addListener(function (tabId, changeInfo, tab) {
        _this.handleTabUpdate(tabId, changeInfo, tab);
      });
    }
  }, {
    key: "handleInstallation",
    value: function handleInstallation(details) {
      console.log('Extension installed/updated:', details.reason);
      if (details.reason === 'install') {
        // First time installation
        this.setupDefaultData();
      } else if (details.reason === 'update') {
        // Extension update
        console.log('Extension updated from version:', details.previousVersion);
      }
    }
  }, {
    key: "setupDefaultData",
    value: function () {
      var _setupDefaultData = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
        return _regenerator().w(function (_context) {
          while (1) switch (_context.n) {
            case 0:
              try {
                // Create default bucket if it doesn't exist
                // This would interact with the database service
                console.log('Setting up default data for new installation');
              } catch (error) {
                console.error('Error setting up default data:', error);
              }
            case 1:
              return _context.a(2);
          }
        }, _callee);
      }));
      function setupDefaultData() {
        return _setupDefaultData.apply(this, arguments);
      }
      return setupDefaultData;
    }()
  }, {
    key: "createContextMenus",
    value: function createContextMenus() {
      // Remove existing context menus
      chrome.contextMenus.removeAll(function () {
        // Add word to vocabulary context menu
        chrome.contextMenus.create({
          id: 'addToVocabulary',
          title: 'Add "%s" to Lexicon',
          contexts: ['selection'],
          documentUrlPatterns: ['http://*/*', 'https://*/*']
        });

        // Look up word context menu
        chrome.contextMenus.create({
          id: 'lookupWord',
          title: 'Look up "%s" in Lexicon',
          contexts: ['selection'],
          documentUrlPatterns: ['http://*/*', 'https://*/*']
        });
      });
    }
  }, {
    key: "handleContextMenuClick",
    value: function handleContextMenuClick(info, tab) {
      var selectedText = info.selectionText;
      if (!selectedText) return;
      switch (info.menuItemId) {
        case 'addToVocabulary':
          this.addWordFromContextMenu(selectedText, tab);
          break;
        case 'lookupWord':
          this.lookupWordFromContextMenu(selectedText, tab);
          break;
      }
    }
  }, {
    key: "addWordFromContextMenu",
    value: function () {
      var _addWordFromContextMenu = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(word, tab) {
        var response, _t;
        return _regenerator().w(function (_context2) {
          while (1) switch (_context2.p = _context2.n) {
            case 0:
              _context2.p = 0;
              _context2.n = 1;
              return chrome.tabs.sendMessage(tab.id, {
                action: 'addWordFromContext',
                word: word.toLowerCase().trim()
              });
            case 1:
              response = _context2.v;
              // Show notification
              chrome.notifications.create({
                type: 'basic',
                iconUrl: 'src/assets/icons/icon48.png',
                title: 'Lexicon',
                message: "Added \"".concat(word, "\" to your vocabulary!")
              });
              _context2.n = 3;
              break;
            case 2:
              _context2.p = 2;
              _t = _context2.v;
              console.error('Error adding word from context menu:', _t);
            case 3:
              return _context2.a(2);
          }
        }, _callee2, null, [[0, 2]]);
      }));
      function addWordFromContextMenu(_x, _x2) {
        return _addWordFromContextMenu.apply(this, arguments);
      }
      return addWordFromContextMenu;
    }()
  }, {
    key: "lookupWordFromContextMenu",
    value: function () {
      var _lookupWordFromContextMenu = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(word, tab) {
        return _regenerator().w(function (_context3) {
          while (1) switch (_context3.n) {
            case 0:
              try {
                // Open popup or send message to lookup word
                console.log("Looking up word: ".concat(word));

                // Future: Could open a small popup window with word definition
              } catch (error) {
                console.error('Error looking up word:', error);
              }
            case 1:
              return _context3.a(2);
          }
        }, _callee3);
      }));
      function lookupWordFromContextMenu(_x3, _x4) {
        return _lookupWordFromContextMenu.apply(this, arguments);
      }
      return lookupWordFromContextMenu;
    }()
  }, {
    key: "handleMessage",
    value: function handleMessage(message, sender, sendResponse) {
      switch (message.action) {
        case 'addWord':
          this.handleAddWordRequest(message, sender, sendResponse);
          break;
        case 'getTabInfo':
          this.handleGetTabInfo(sender, sendResponse);
          break;
        default:
          console.log('Unknown message in service worker:', message);
          sendResponse({
            error: 'Unknown action'
          });
      }
    }
  }, {
    key: "handleAddWordRequest",
    value: function () {
      var _handleAddWordRequest = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(message, sender, sendResponse) {
        var word;
        return _regenerator().w(function (_context4) {
          while (1) switch (_context4.n) {
            case 0:
              try {
                word = message.word;
                console.log('Service worker received add word request:', word);

                // Future: Could handle the word addition logic here
                // For now, just acknowledge the request
                sendResponse({
                  success: true,
                  word: word
                });
              } catch (error) {
                console.error('Error handling add word request:', error);
                sendResponse({
                  error: error.message
                });
              }
            case 1:
              return _context4.a(2);
          }
        }, _callee4);
      }));
      function handleAddWordRequest(_x5, _x6, _x7) {
        return _handleAddWordRequest.apply(this, arguments);
      }
      return handleAddWordRequest;
    }()
  }, {
    key: "handleGetTabInfo",
    value: function handleGetTabInfo(sender, sendResponse) {
      if (sender.tab) {
        sendResponse({
          tabId: sender.tab.id,
          url: sender.tab.url,
          title: sender.tab.title
        });
      } else {
        sendResponse({
          error: 'No tab information available'
        });
      }
    }
  }, {
    key: "handleTabUpdate",
    value: function handleTabUpdate(tabId, changeInfo, tab) {
      // Future: Could be used for features like:
      // - Highlighting known words when page loads
      // - Tracking reading progress
      // - Auto-detecting new vocabulary

      if (changeInfo.status === 'complete' && tab.url) {
        console.log('Tab loaded:', tab.url);
      }
    }

    // Future: Periodic background tasks
  }, {
    key: "setupPeriodicTasks",
    value: function setupPeriodicTasks() {
      // Could be used for:
      // - Vocabulary review reminders
      // - Data sync
      // - Cache cleanup
    }

    // Future: Handle alarms for scheduled tasks
  }, {
    key: "handleAlarm",
    value: function handleAlarm(alarm) {
      console.log('Alarm triggered:', alarm.name);
      switch (alarm.name) {
        case 'vocabularyReview':
          this.triggerVocabularyReview();
          break;
        case 'cacheCleanup':
          this.cleanupCache();
          break;
      }
    }
  }, {
    key: "triggerVocabularyReview",
    value: function triggerVocabularyReview() {
      // Future: Trigger vocabulary review notification
      console.log('Vocabulary review time');
    }
  }, {
    key: "cleanupCache",
    value: function cleanupCache() {
      // Future: Clean up cached data
      console.log('Cleaning up cache');
    }
  }]);
}(); // Initialize service worker
var lexiconServiceWorker = new LexiconServiceWorker();

// Handle alarms (if implemented)
(_chrome$alarms = chrome.alarms) === null || _chrome$alarms === void 0 || _chrome$alarms.onAlarm.addListener(function (alarm) {
  lexiconServiceWorker.handleAlarm(alarm);
});
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LexiconServiceWorker);
/******/ })()
;
//# sourceMappingURL=service-worker.js.map
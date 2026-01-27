/**
 * Config: Central configuration for the application
 * Defines game settings, input bindings, and constants
 * 
 * NOTE: Version is managed in package.json and auto-generated to js/version.js
 */

const Config = {
  // Game info
  game: {
    name: 'Space Explorer'
  },

  // Display settings
  display: {
    targetFPS: 60,
    enableParticles: true,
    maxParticles: 1000,
    // Graphics quality presets
    quality: 'high' // 'low', 'medium', 'high', 'ultra'
  },

  // Simulator/Game loop settings
  simulator: {
    targetFPS: 60,      // Main render FPS
    physicsFPS: 60,     // Physics update frequency
    aiFPS: 30,          // AI update frequency (can be lower for performance)
    enableVSync: true   // Sync to display refresh rate
  },

  // Input configuration
  input: {
    gamepadDeadzone: 0.15,
    inputDebounce: 200,
    enableKeyboard: true,
    enableGamepad: true,
    enableMouse: true,
    enableTouch: true,

    // Action bindings (multiple bindings per action supported)
    bindings: {
      'navigate-up': [
        { type: 'key', value: 'arrowup' },
        { type: 'key', value: 'w' },
        { type: 'gamepad', button: 12 }
      ],
      'navigate-down': [
        { type: 'key', value: 'arrowdown' },
        { type: 'key', value: 's' },
        { type: 'gamepad', button: 13 }
      ],
      'navigate-left': [
        { type: 'key', value: 'arrowleft' },
        { type: 'key', value: 'a' },
        { type: 'gamepad', button: 14 }
      ],
      'navigate-right': [
        { type: 'key', value: 'arrowright' },
        { type: 'key', value: 'd' },
        { type: 'gamepad', button: 15 }
      ],
      'confirm': [
        { type: 'key', value: 'enter' },
        { type: 'key', value: ' ' },
        { type: 'gamepad', button: 0 },
        { type: 'touch', gesture: 'tap' }
      ],
      'back': [
        { type: 'key', value: 'escape' },
        { type: 'key', value: 'backspace' },
        { type: 'gamepad', button: 1 }
      ],
      'menu': [
        { type: 'key', value: 'escape' },
        { type: 'gamepad', button: 9 }
      ]
    }
  },

  // UI configuration
  ui: {
    animationDuration: 200,
    modalAnimationDuration: 200,
    toastDuration: 3000
  },

  // Menu structure - defines all menus and their modal/focus relationships
  menus: {
    main: {
      selector: '#mainMenu .menu-items',
      modalId: null
    },
    data: {
      selector: '#dataModal .submenu-buttons',
      modalId: 'dataModal',
      parentMenu: 'main'
    },
    settings: {
      selector: '#settingsModal .submenu-buttons',
      modalId: 'settingsModal',
      parentMenu: 'main'
    },
    graphics: {
      selector: '#graphicsModal .modal-footer',
      modalId: 'graphicsModal',
      parentMenu: 'settings',
      focusKey: 'lastSettingsFocus'
    },
    audio: {
      selector: '#audioModal .modal-footer',
      modalId: 'audioModal',
      parentMenu: 'settings',
      focusKey: 'lastSettingsFocus'
    },
    controls: {
      selector: '#controlsModal .modal-footer',
      modalId: 'controlsModal',
      parentMenu: 'settings',
      focusKey: 'lastSettingsFocus'
    },
    about: {
      selector: null,
      modalId: 'aboutModal',
      parentMenu: 'main'
    },
    newGame: {
      selector: null,
      modalId: 'newGameModal',
      parentMenu: 'main'
    }
  },

  // Action handlers - maps action names to menu configurations
  actions: {
    'new-game': {
      type: 'modal',
      menu: 'main',
      modal: 'newGameModal',
      focusKey: 'lastMainFocus',
      focusAction: 'new-game'
    },
    'resume-game': {
      type: 'game',
      action: 'start'
    },
    'data': {
      type: 'menu',
      menu: 'data',
      modal: 'dataModal',
      focusKey: 'lastMainFocus'
    },
    'settings': {
      type: 'menu',
      menu: 'settings',
      modal: 'settingsModal',
      focusKey: 'lastMainFocus'
    },
    'about': {
      type: 'modal',
      menu: 'main',
      modal: 'aboutModal',
      focusKey: 'lastMainFocus',
      focusAction: 'about'
    },
    'export-json': {
      type: 'callback',
      action: 'exportJson'
    },
    'import-json': {
      type: 'callback',
      action: 'importJson'
    },
    'graphics': {
      type: 'menu',
      menu: 'graphics',
      modal: 'graphicsModal',
      focusKey: 'lastSettingsFocus'
    },
    'audio': {
      type: 'menu',
      menu: 'audio',
      modal: 'audioModal',
      focusKey: 'lastSettingsFocus'
    },
    'controls': {
      type: 'menu',
      menu: 'controls',
      modal: 'controlsModal',
      focusKey: 'lastSettingsFocus'
    },
    'start-new-game': {
      type: 'game',
      modal: 'newGameModal',
      action: 'start'
    },
    'back': {
      type: 'navigation',
      action: 'back'
    }
  },

  // Storage keys
  storage: {
    gamePrefix: 'spaceExplorer',
    saves: 'gameSaves',
    settings: 'gameSettings',
    stats: 'playerStats'
  }
};

// Export for ES6 modules
export { Config };

// Export for CommonJS (node/testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Config;
}


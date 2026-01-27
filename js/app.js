/**
 * SpaceExplorer: Main application class
 * Orchestrates all systems and manages application lifecycle
 */

import { Config } from './config.js';
import { VERSION, APP_NAME } from './version.js';
import { EventBus, eventBus } from './core/EventBus.js';
import { Simulator } from './core/Simulator.js';
import { InputMapper } from './input/InputMapper.js';
import { MenuController } from './ui/MenuController.js';
import { ModalManager } from './ui/ModalManager.js';

// Make eventBus globally available
window.eventBus = eventBus;

class SpaceExplorer {
  constructor() {
    this.isInitialized = false;
    this.requestId = null;
    this.lastMainFocus = 'new-game';
    this.lastSettingsFocus = 'graphics';
    this.simulator = null;
    this.gameState = 'menu'; // 'menu', 'playing', 'paused'

    this.initialize();
  }

  /**
   * Initialize the application
   */
  async initialize() {
    try {
      console.log(`Initializing ${Config.game.name} v${VERSION}`);

      // Initialize input system
      this.inputMapper = new InputMapper(Config.input);

      // Initialize UI systems
      this.menuController = new MenuController(this.inputMapper, Config.ui);
      this.modalManager = new ModalManager();

      // Initialize game simulator
      this.simulator = new Simulator(Config.simulator);

      // Setup menus
      this.setupMenus();

      // Setup menu actions
      this.setupMenuActions();

      // Check for saved games
      this.checkForSavedGame();

      // Start update loop
      this.startUpdateLoop();

      this.isInitialized = true;
      console.log('Initialization complete');
      eventBus.emit('app:initialized', {});
    } catch (error) {
      console.error('Failed to initialize application:', error);
    }
  }

  /**
   * Register all menu items from configuration
   */
  setupMenus() {
    for (const [menuName, menuConfig] of Object.entries(Config.menus)) {
      if (menuConfig.selector) {
        this.menuController.registerMenu(menuName, menuConfig.selector);
      }
    }
  }

  /**
   * Setup menu action handlers
   */
  setupMenuActions() {
    eventBus.on('menu:action', (data) => {
      this.handleMenuAction(data.action);
    });

    eventBus.on('menu:back', () => {
      this.handleBackAction();
    });

    eventBus.on('menu:menu', () => {
      this.handleMenuToggle();
    });
  }

  /**
   * Handle menu actions using configuration
   */
  handleMenuAction(action) {
    const actionConfig = Config.actions[action];
    
    if (!actionConfig) {
      console.warn(`Unknown action: ${action}`);
      return;
    }

    switch (actionConfig.type) {
      case 'modal': {
        // Open modal and switch to associated menu
        if (actionConfig.modal) {
          this.modalManager.openModal(actionConfig.modal);
        }
        this.menuController.setActiveMenu(actionConfig.menu, {
          focusAction: actionConfig.focusAction
        });
        if (actionConfig.focusKey) {
          this[actionConfig.focusKey] = actionConfig.focusAction || action;
        }
        break;
      }

      case 'menu': {
        // Switch menu and open modal
        if (actionConfig.modal) {
          this.modalManager.openModal(actionConfig.modal);
        }
        this.menuController.setActiveMenu(actionConfig.menu);
        if (actionConfig.focusKey) {
          this[actionConfig.focusKey] = action;
        }
        break;
      }

      case 'game': {
        // Game control actions
        if (actionConfig.modal) {
          this.modalManager.closeModal(actionConfig.modal);
        }
        if (actionConfig.action === 'start') {
          this.startGame();
        }
        break;
      }

      case 'callback': {
        // Custom callback actions
        const methodName = `on${actionConfig.action.charAt(0).toUpperCase()}${actionConfig.action.slice(1)}`;
        if (typeof this[methodName] === 'function') {
          this[methodName]();
        } else {
          console.warn(`Callback method not found: ${methodName}`);
        }
        break;
      }

      case 'navigation': {
        // Navigation actions (back, menu, etc.)
        if (actionConfig.action === 'back') {
          this.handleBackAction();
        }
        break;
      }

      default:
        console.warn(`Unknown action type: ${actionConfig.type}`);
    }
  }

  /**
   * Handle back action - uses menu hierarchy to determine navigation
   */
  handleBackAction() {
    const topModal = this.modalManager.getTopModal();

    // Find the menu configuration for this modal
    let menuConfig = null;
    let menuName = null;
    
    for (const [name, config] of Object.entries(Config.menus)) {
      if (config.modalId === topModal) {
        menuConfig = config;
        menuName = name;
        break;
      }
    }

    if (!menuConfig) {
      // No modal open, do nothing
      return;
    }

    // Close the modal
    this.modalManager.closeTopModal();

    // Navigate to parent menu or default based on focus tracking
    if (menuConfig.parentMenu) {
      const focusKey = menuConfig.focusKey;
      const focusAction = focusKey ? this[focusKey] : null;
      this.menuController.setActiveMenu(menuConfig.parentMenu, {
        focusAction: focusAction
      });
    }
  }

  /**
   * Handle menu toggle (e.g., dedicated menu button)
   */
  handleMenuToggle() {
    const topModal = this.modalManager.getTopModal();

    if (topModal) {
      this.modalManager.closeTopModal();
    }

    // Always return focus to main menu when menu action is pressed
    this.menuController.setActiveMenu('main');
  }

  /**
   * Check if there's a saved game to resume
   */
  checkForSavedGame() {
    const hasSavedGame = localStorage.getItem(
      `${Config.storage.gamePrefix}_${Config.storage.saves}`
    );

    const resumeBtn = document.getElementById('resumeBtn');
    if (resumeBtn) {
      if (!hasSavedGame) {
        resumeBtn.classList.add('button-disabled');
      } else {
        resumeBtn.classList.remove('button-disabled');
      }
    }
  }

  /**
   * Export game data to JSON
   */
  onExportJson() {
    console.log('Exporting game data to JSON...');
    // TODO: Implement export functionality
  }

  /**
   * Import game data from JSON
   */
  onImportJson() {
    console.log('Importing game data from JSON...');
    // TODO: Implement import functionality
  }

  /**
   * Start a new game
   */
  startGame() {
    console.log('Starting new game...');
    this.gameState = 'playing';
    this.modalManager.closeAllModals();
    
    // Reset game state
    this.resetGameState();
    
    // Start the simulator
    this.simulator.start();
    
    eventBus.emit('game:started', { newGame: true });
  }

  /**
   * Resume an existing game
   */
  resumeGame() {
    console.log('Resuming game...');
    this.gameState = 'playing';
    this.modalManager.closeAllModals();
    
    // Load game state
    this.loadGameState();
    
    // Resume the simulator
    this.simulator.start();
    
    eventBus.emit('game:resumed', {});
  }

  /**
   * Pause the game
   */
  pauseGame() {
    console.log('Pausing game...');
    this.gameState = 'paused';
    this.simulator.pause();
    
    eventBus.emit('game:paused', {});
  }

  /**
   * Reset game state for new game
   */
  resetGameState() {
    console.log('Resetting game state...');
    // TODO: Clear game state, initialize new game data
  }

  /**
   * Load game state from storage
   */
  loadGameState() {
    console.log('Loading game state...');
    // TODO: Load game state from localStorage or other storage
  }

  /**
   * Save game state to storage
   */
  saveGameState() {
    console.log('Saving game state...');
    // TODO: Save game state to localStorage or other storage
  }

  /**
   * Main update loop
   */
  startUpdateLoop() {
    const update = () => {
      this.inputMapper.updateGamepads();

      // Only update menu if no modal is open or menu is active
      this.menuController.update();

      this.requestId = requestAnimationFrame(update);
    };

    this.requestId = requestAnimationFrame(update);
  }

  /**
   * Stop the update loop
   */
  stopUpdateLoop() {
    if (this.requestId) {
      cancelAnimationFrame(this.requestId);
      this.requestId = null;
    }
  }

  /**
   * Shutdown the application
   */
  shutdown() {
    console.log('Shutting down application');
    this.stopUpdateLoop();
    eventBus.clear();
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new SpaceExplorer();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (window.app) {
    window.app.shutdown();
  }
});

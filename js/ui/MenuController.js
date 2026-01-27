/**
 * MenuController: Manages menu navigation and state
 * Handles focus management, keyboard navigation, and menu actions
 */

import { eventBus } from '../core/EventBus.js';

class MenuController {
  constructor(inputMapper, config = {}) {
    this.inputMapper = inputMapper;
    this.config = {
      inputDebounce: config.inputDebounce || 200,
      ...config
    };

    this.currentMenu = 'main';
    this.focusedIndex = 0;
    this.menuStack = ['main'];
    this.lastInputTime = 0;
    this.menus = new Map();

    this.setupEventListeners();
  }

  /**
   * Register a menu with its buttons
   */
  registerMenu(menuName, containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) {
      console.warn(`Menu container not found: ${containerSelector}`);
      return;
    }

    const buttons = Array.from(container.querySelectorAll('.button, .menu-button, .submenu-button'));
    this.menus.set(menuName, {
      name: menuName,
      container,
      buttons,
      selector: containerSelector
    });
  }

  /**
   * Setup DOM event listeners
   */
  setupEventListeners() {
    // Menu button clicks
    document.addEventListener('click', (e) => {
      const button = e.target.closest('.button, .menu-button, .submenu-button');
      if (button) {
        this.setFocusToElement(button);
        this.handleMenuAction(button);
      }
    });

    // Close buttons
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('.close-button');
      if (closeBtn) {
        const modalId = closeBtn.dataset.closeModal;
        eventBus.emit('modal:close', { modalId });
      }
    });

    // Modal overlay clicks
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
        eventBus.emit('modal:close', { modalId: e.target.id });
      }
    });

    // Focus button on hover
    document.addEventListener('mouseover', (e) => {
      const button = e.target.closest('.button, .menu-button, .submenu-button');
      if (button) {
        this.setFocusToElement(button);
      }
    });
  }

  /**
   * Handle menu action from button
   */
  handleMenuAction(button) {
    const action = button.dataset.action;
    if (!action) return;

    eventBus.emit('menu:action', { action, button });
  }

  /**
   * Set keyboard focus to element
   */
  setFocusToElement(element) {
    document.querySelectorAll('.button-focused, .menu-button.focused, .submenu-button.focused').forEach(btn => {
      btn.classList.remove('button-focused');
      btn.classList.remove('focused');
    });
    element.classList.add('button-focused');
    element.classList.add('focused');
    element.focus({ preventScroll: true });
  }

  /**
   * Move focus up in current menu
   */
  focusUp() {
    const menu = this.menus.get(this.currentMenu);
    if (!menu || menu.buttons.length === 0) return;

    this.focusedIndex = (this.focusedIndex - 1 + menu.buttons.length) % menu.buttons.length;
    this.setFocusToElement(menu.buttons[this.focusedIndex]);
  }

  /**
   * Move focus down in current menu
   */
  focusDown() {
    const menu = this.menus.get(this.currentMenu);
    if (!menu || menu.buttons.length === 0) return;

    this.focusedIndex = (this.focusedIndex + 1) % menu.buttons.length;
    this.setFocusToElement(menu.buttons[this.focusedIndex]);
  }

  /**
   * Activate focused button
   */
  activateFocused() {
    const menu = this.menus.get(this.currentMenu);
    if (!menu || !menu.buttons[this.focusedIndex]) return;

    menu.buttons[this.focusedIndex].click();
  }

  /**
   * Set active menu
   */
  setActiveMenu(menuName, options = {}) {
    const menu = this.menus.get(menuName);
    if (!menu) {
      console.warn(`Menu not found: ${menuName}`);
      return;
    }

    this.currentMenu = menuName;
    const targetButton = this.getButtonByAction(menu, options.focusAction) || menu.buttons[0];
    this.focusedIndex = menu.buttons.indexOf(targetButton);
    if (targetButton) {
      this.setFocusToElement(targetButton);
    }

    eventBus.emit('menu:changed', { menuName });
  }

  /**
   * Find a button in a menu by its data-action
   */
  getButtonByAction(menu, action) {
    if (!menu || !action) return null;
    return menu.buttons.find(btn => btn.dataset && btn.dataset.action === action) || null;
  }

  /**
   * Public helper to focus a specific button by action
   */
  focusButton(menuName, action) {
    const menu = this.menus.get(menuName);
    const target = this.getButtonByAction(menu, action);
    if (menu && target) {
      this.currentMenu = menuName;
      this.focusedIndex = menu.buttons.indexOf(target);
      this.setFocusToElement(target);
    }
  }

  /**
   * Update menu based on input
   */
  update() {
    const now = Date.now();
    if (now - this.lastInputTime < this.config.inputDebounce) {
      return;
    }

    if (this.inputMapper.isActionActive('navigate-up')) {
      this.focusUp();
      this.lastInputTime = now;
      this.inputMapper.clearActiveInputs();
    } else if (this.inputMapper.isActionActive('navigate-down')) {
      this.focusDown();
      this.lastInputTime = now;
      this.inputMapper.clearActiveInputs();
    } else if (this.inputMapper.isActionActive('confirm')) {
      this.activateFocused();
      this.lastInputTime = now;
      this.inputMapper.clearActiveInputs();
    } else if (this.inputMapper.isActionActive('back')) {
      eventBus.emit('menu:back', {});
      this.lastInputTime = now;
      this.inputMapper.clearActiveInputs();
    } else if (this.inputMapper.isActionActive('menu')) {
      eventBus.emit('menu:menu', {});
      this.lastInputTime = now;
      this.inputMapper.clearActiveInputs();
    }
  }

  /**
   * Check if any modal is open
   */
  isModalOpen() {
    return document.querySelector('.modal-overlay.active') !== null;
  }
}

// Export for ES6 modules
export { MenuController };

// Export for CommonJS (node/testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MenuController;
}

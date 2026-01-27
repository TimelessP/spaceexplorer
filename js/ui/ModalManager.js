/**
 * ModalManager: Manages modal dialogs
 * Handles opening, closing, and stacking of modals
 */

import { eventBus } from '../core/EventBus.js';

class ModalManager {
  constructor() {
    this.modalStack = [];
    this.setupEventListeners();
  }

  /**
   * Open a modal
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) {
      console.warn(`Modal not found: ${modalId}`);
      return;
    }

    modal.classList.add('active');
    this.modalStack.push(modalId);

    // Focus first button in modal
    const firstButton = modal.querySelector('.button, .menu-button, .submenu-button');
    if (firstButton) {
      firstButton.focus();
      firstButton.classList.add('button-focused');
    }

    eventBus.emit('modal:opened', { modalId });
  }

  /**
   * Close a modal
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) {
      console.warn(`Modal not found: ${modalId}`);
      return;
    }

    modal.classList.remove('active');

    const index = this.modalStack.indexOf(modalId);
    if (index > -1) {
      this.modalStack.splice(index, 1);
    }

    eventBus.emit('modal:closed', { modalId });
  }

  /**
   * Close top modal
   */
  closeTopModal() {
    if (this.modalStack.length > 0) {
      this.closeModal(this.modalStack[this.modalStack.length - 1]);
    }
  }

  /**
   * Close all modals
   */
  closeAllModals() {
    while (this.modalStack.length > 0) {
      this.closeTopModal();
    }
  }

  /**
   * Check if modal is open
   */
  isModalOpen(modalId) {
    const modal = document.getElementById(modalId);
    return modal ? modal.classList.contains('active') : false;
  }

  /**
   * Get currently open modal
   */
  getTopModal() {
    return this.modalStack.length > 0 ? this.modalStack[this.modalStack.length - 1] : null;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    eventBus.on('modal:open', (data) => {
      this.openModal(data.modalId);
    });

    eventBus.on('modal:close', (data) => {
      this.closeModal(data.modalId);
    });
  }
}

// Export for ES6 modules
export { ModalManager };

// Export for CommonJS (node/testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ModalManager;
}


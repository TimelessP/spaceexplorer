/**
 * Test Helpers
 * Reusable utilities for creating mocks and fixtures
 */

import { vi } from 'vitest';

/**
 * Create a mock EventBus instance
 */
export function createMockEventBus() {
  const listeners = new Map();
  
  return {
    on: vi.fn((event, handler) => {
      if (!listeners.has(event)) {
        listeners.set(event, []);
      }
      listeners.get(event).push(handler);
    }),
    off: vi.fn((event, handler) => {
      if (listeners.has(event)) {
        const handlers = listeners.get(event);
        const index = handlers.indexOf(handler);
        if (index > -1) handlers.splice(index, 1);
      }
    }),
    emit: vi.fn((event, data) => {
      if (listeners.has(event)) {
        listeners.get(event).forEach(handler => handler(data));
      }
    }),
    clear: vi.fn(() => listeners.clear()),
    listeners
  };
}

/**
 * Create a mock InputMapper instance
 */
export function createMockInputMapper() {
  return {
    isActionActive: vi.fn(() => false),
    bindAction: vi.fn(),
    unbindAction: vi.fn(),
    addBinding: vi.fn(),
    clearActiveInputs: vi.fn(),
    updateGamepads: vi.fn(),
    setupEventListeners: vi.fn()
  };
}

/**
 * Create a mock ModalManager instance
 */
export function createMockModalManager() {
  const openModals = [];
  
  return {
    openModal: vi.fn((modalId) => {
      openModals.push(modalId);
    }),
    closeModal: vi.fn((modalId) => {
      const index = openModals.indexOf(modalId);
      if (index > -1) openModals.splice(index, 1);
    }),
    closeTopModal: vi.fn(() => {
      openModals.pop();
    }),
    getTopModal: vi.fn(() => openModals[openModals.length - 1] || null),
    isModalOpen: vi.fn(() => openModals.length > 0),
    openModals
  };
}

/**
 * Create a mock DOM button element
 */
export function createMockButton(action, text = 'Button') {
  const button = document.createElement('button');
  button.textContent = text;
  button.className = 'menu-button';
  button.dataset.action = action;
  return button;
}

/**
 * Create a mock menu container with buttons
 */
export function createMockMenu(buttons = []) {
  const container = document.createElement('div');
  container.className = 'menu-items';
  
  buttons.forEach(buttonData => {
    const btn = createMockButton(buttonData.action, buttonData.text);
    container.appendChild(btn);
  });
  
  return container;
}

/**
 * Wait for a condition to be true (useful for async tests)
 */
export async function waitFor(conditionFn, timeout = 1000, interval = 50) {
  const startTime = Date.now();
  
  while (Date.now() - startTime < timeout) {
    if (conditionFn()) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  
  throw new Error('Condition not met within timeout');
}

/**
 * Simulate a keyboard event
 */
export function simulateKeyEvent(type, key, options = {}) {
  const event = new KeyboardEvent(type, {
    key,
    bubbles: true,
    cancelable: true,
    ...options
  });
  
  window.dispatchEvent(event);
  return event;
}

/**
 * Simulate a mouse click
 */
export function simulateClick(element) {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    view: window
  });
  
  element.dispatchEvent(event);
  return event;
}

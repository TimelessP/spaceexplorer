/**
 * EventBus: Simple event system for application-wide communication
 * Decouples components and allows loose coupling between modules
 */

class EventBus {
  constructor() {
    this.events = new Map();
  }

  /**
   * Subscribe to an event
   * @param {string} eventName - Name of the event
   * @param {Function} handler - Callback function
   * @returns {Function} Unsubscribe function
   */
  on(eventName, handler) {
    if (!this.events.has(eventName)) {
      this.events.set(eventName, []);
    }

    this.events.get(eventName).push(handler);

    // Return unsubscribe function
    return () => this.off(eventName, handler);
  }

  /**
   * Subscribe to event, fires only once
   * @param {string} eventName - Name of the event
   * @param {Function} handler - Callback function
   */
  once(eventName, handler) {
    const wrapper = (...args) => {
      handler(...args);
      this.off(eventName, wrapper);
    };
    this.on(eventName, wrapper);
  }

  /**
   * Unsubscribe from an event
   * @param {string} eventName - Name of the event
   * @param {Function} handler - Handler to remove
   */
  off(eventName, handler) {
    if (!this.events.has(eventName)) return;

    const handlers = this.events.get(eventName);
    const index = handlers.indexOf(handler);

    if (index > -1) {
      handlers.splice(index, 1);
    }
  }

  /**
   * Emit an event
   * @param {string} eventName - Name of the event
   * @param {*} data - Event data
   */
  emit(eventName, data) {
    if (!this.events.has(eventName)) return;

    const handlers = this.events.get(eventName);
    for (const handler of handlers) {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in event handler for ${eventName}:`, error);
      }
    }
  }

  /**
   * Clear all listeners for an event
   * @param {string} eventName - Name of the event (optional)
   */
  clear(eventName) {
    if (eventName) {
      this.events.delete(eventName);
    } else {
      this.events.clear();
    }
  }
}

// Global event bus instance
const eventBus = new EventBus();

// Export for ES6 modules
export { EventBus, eventBus };

// Export for CommonJS (node/testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EventBus, eventBus };
}

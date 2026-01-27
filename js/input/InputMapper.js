/**
 * InputMapper: Maps virtual actions to physical inputs
 * Supports keyboard, mouse, gamepad, and touch
 * Fully remappable action system
 */

class InputMapper {
  constructor(config = {}) {
    this.config = {
      gamepadDeadzone: config.gamepadDeadzone || 0.15,
      enableKeyboard: config.enableKeyboard !== false,
      enableGamepad: config.enableGamepad !== false,
      enableMouse: config.enableMouse !== false,
      enableTouch: config.enableTouch !== false,
      bindings: config.bindings || null
    };

    this.actionBindings = new Map();
    this.activeInputs = new Set();

    this.initializeDefaultBindings();
    this.setupEventListeners();
  }

  /**
   * Initialize default control bindings
   */
  initializeDefaultBindings() {
    const defaults = {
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
    };

    const bindings = this.config.bindings || defaults;
    Object.entries(bindings).forEach(([action, inputs]) => {
      this.bindAction(action, inputs);
    });
  }

  /**
   * Bind a virtual action to one or more physical inputs
   */
  bindAction(action, inputs) {
    const normalized = inputs.map((binding) => this.normalizeBinding(binding));
    this.actionBindings.set(action, normalized);
  }

  /**
   * Add a single binding to an existing action
   */
  addBinding(action, binding) {
    const normalized = this.normalizeBinding(binding);
    const current = this.actionBindings.get(action) || [];
    current.push(normalized);
    this.actionBindings.set(action, current);
  }

  /**
   * Normalize binding input (keys to lowercase, etc.)
   */
  normalizeBinding(binding) {
    if (!binding || !binding.type) return binding;

    const normalized = { ...binding };
    if (normalized.value && typeof normalized.value === 'string') {
      normalized.value = normalized.value.toLowerCase();
    }
    return normalized;
  }

  /**
   * Unbind an action
   */
  unbindAction(action) {
    this.actionBindings.delete(action);
  }

  /**
   * Get binding key for a physical input
   */
  getBindingKey(binding) {
    // Handle button 0 explicitly since it's falsy
    if (binding.button !== undefined) {
      return `${binding.type}:${binding.button}`;
    }
    return `${binding.type}:${binding.value || binding.gesture}`;
  }

  /**
   * Check if an action is currently active
   */
  isActionActive(action) {
    const bindings = this.actionBindings.get(action);
    if (!bindings) return false;

    return bindings.some(binding => {
      return this.activeInputs.has(this.getBindingKey(binding));
    });
  }

  /**
   * Setup all event listeners
   */
  setupEventListeners() {
    if (this.config.enableKeyboard) {
      this.setupKeyboardListeners();
    }

    if (this.config.enableMouse) {
      this.setupMouseListeners();
    }

    if (this.config.enableTouch) {
      this.setupTouchListeners();
    }

    if (this.config.enableGamepad) {
      this.setupGamepadListeners();
    }
  }

  /**
   * Setup keyboard input listeners
   */
  setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      const bindingKey = this.getBindingKey({ type: 'key', value: key });
      
      this.activeInputs.add(bindingKey);
      
      // Prevent default (disable key repeat) for bound menu actions
      // This stops OS key repeat events from generating multiple keydowns
      if (this.isKeyBoundToAction(bindingKey)) {
        e.preventDefault();
      }
    }, true); // Use capture phase to ensure prevention happens early

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      this.activeInputs.delete(this.getBindingKey({ type: 'key', value: key }));
    }, true); // Use capture phase consistently
  }

  /**
   * Check if a binding key is bound to any action
   */
  isKeyBoundToAction(bindingKey) {
    for (const bindings of this.actionBindings.values()) {
      if (bindings.some(b => this.getBindingKey(b) === bindingKey)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Setup mouse input listeners
   */
  setupMouseListeners() {
    document.addEventListener('mousedown', (e) => {
      this.activeInputs.add(this.getBindingKey({ type: 'mouse', button: e.button }));
    });

    document.addEventListener('mouseup', (e) => {
      this.activeInputs.delete(this.getBindingKey({ type: 'mouse', button: e.button }));
    });
  }

  /**
   * Setup touch input listeners
   */
  setupTouchListeners() {
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        this.activeInputs.add(this.getBindingKey({ type: 'touch', gesture: 'tap' }));
      }
    });

    document.addEventListener('touchend', (e) => {
      this.activeInputs.delete(this.getBindingKey({ type: 'touch', gesture: 'tap' }));
    });
  }

  /**
   * Setup gamepad listeners
   */
  setupGamepadListeners() {
    window.addEventListener('gamepadconnected', (e) => {
      console.log('Gamepad connected:', e.gamepad.id);
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      console.log('Gamepad disconnected');
    });
  }

  /**
   * Update gamepad state (call in update loop)
   */
  updateGamepads() {
    const gamepads = navigator.getGamepads?.() || [];

    for (let i = 0; i < gamepads.length; i++) {
      const gamepad = gamepads[i];
      if (!gamepad) continue;

      // Check buttons
      for (let j = 0; j < gamepad.buttons.length; j++) {
        const pressed = gamepad.buttons[j].pressed;
        const key = this.getBindingKey({ type: 'gamepad', button: j });

        if (pressed) {
          this.activeInputs.add(key);
        } else {
          this.activeInputs.delete(key);
        }
      }

      // Check analog sticks
      this.updateAnalogStick(gamepad.axes[0], gamepad.axes[1], 12, 13, 14, 15);
    }
  }

  /**
   * Update analog stick input
   */
  updateAnalogStick(axisX, axisY, upBtn, downBtn, leftBtn, rightBtn) {
    const deadzone = this.config.gamepadDeadzone;

    // X-axis (left/right)
    if (Math.abs(axisX) > deadzone) {
      if (axisX < 0) {
        this.activeInputs.add(this.getBindingKey({ type: 'gamepad', button: leftBtn }));
        this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: rightBtn }));
      } else {
        this.activeInputs.add(this.getBindingKey({ type: 'gamepad', button: rightBtn }));
        this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: leftBtn }));
      }
    } else {
      this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: leftBtn }));
      this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: rightBtn }));
    }

    // Y-axis (up/down)
    if (Math.abs(axisY) > deadzone) {
      if (axisY < 0) {
        this.activeInputs.add(this.getBindingKey({ type: 'gamepad', button: upBtn }));
        this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: downBtn }));
      } else {
        this.activeInputs.add(this.getBindingKey({ type: 'gamepad', button: downBtn }));
        this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: upBtn }));
      }
    } else {
      this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: upBtn }));
      this.activeInputs.delete(this.getBindingKey({ type: 'gamepad', button: downBtn }));
    }
  }

  /**
   * Get all currently active inputs
   */
  getActiveInputs() {
    return Array.from(this.activeInputs);
  }

  /**
   * Clear all active inputs
   */
  clearActiveInputs() {
    this.activeInputs.clear();
  }
}

// Export for ES6 modules
export { InputMapper };

// Export for CommonJS (node/testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = InputMapper;
}

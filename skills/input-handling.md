# HTML Game Development: Input Handling

## Overview
Comprehensive input system supporting keyboard, mouse, touch, and gamepad input for cross-platform games.

## Keyboard Input

### Event-Based Keyboard Handler
```javascript
class KeyboardHandler {
  constructor() {
    this.keys = {};
    this.setupListeners();
  }

  setupListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  isPressed(key) {
    return this.keys[key.toLowerCase()] || false;
  }

  isAnyPressed(...keys) {
    return keys.some(key => this.isPressed(key));
  }
}

const keyboard = new KeyboardHandler();

// In game update
if (keyboard.isPressed('arrowup') || keyboard.isPressed('w')) {
  player.moveUp();
}
```

## Mouse Input

### Mouse Position & Click Detection
```javascript
class MouseHandler {
  constructor(canvas) {
    this.position = { x: 0, y: 0 };
    this.button = null;
    this.canvas = canvas;
    this.setupListeners();
  }

  setupListeners() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.position.x = e.clientX - rect.left;
      this.position.y = e.clientY - rect.top;
    });

    document.addEventListener('mousedown', (e) => {
      this.button = e.button; // 0: left, 1: middle, 2: right
    });

    document.addEventListener('mouseup', () => {
      this.button = null;
    });
  }

  isPressed(button = 0) {
    return this.button === button;
  }

  getPosition() {
    return { ...this.position };
  }
}
```

## Touch Input

### Multi-Touch Support
```javascript
class TouchHandler {
  constructor(canvas) {
    this.touches = new Map();
    this.canvas = canvas;
    this.setupListeners();
  }

  setupListeners() {
    this.canvas.addEventListener('touchstart', (e) => {
      for (let touch of e.touches) {
        const rect = this.canvas.getBoundingClientRect();
        const pos = {
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top,
          id: touch.identifier
        };
        this.touches.set(touch.identifier, pos);
      }
    });

    this.canvas.addEventListener('touchmove', (e) => {
      for (let touch of e.touches) {
        const rect = this.canvas.getBoundingClientRect();
        this.touches.set(touch.identifier, {
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top,
          id: touch.identifier
        });
      }
    });

    this.canvas.addEventListener('touchend', (e) => {
      for (let touch of e.changedTouches) {
        this.touches.delete(touch.identifier);
      }
    });
  }

  getTouches() {
    return Array.from(this.touches.values());
  }

  getPrimaryTouch() {
    return this.touches.size > 0 ? this.touches.values().next().value : null;
  }
}
```

## Gamepad Input

### Gamepad API Support
```javascript
class GamepadHandler {
  constructor() {
    this.gamepads = {};
    this.buttons = {};
    this.axes = {};
    this.setupListeners();
  }

  setupListeners() {
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepads[e.gamepad.index] = e.gamepad;
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      delete this.gamepads[e.gamepad.index];
    });
  }

  update() {
    const gamepads = navigator.getGamepads();
    
    for (let i = 0; i < gamepads.length; i++) {
      if (!gamepads[i]) continue;
      
      const gp = gamepads[i];
      
      // Button states
      for (let j = 0; j < gp.buttons.length; j++) {
        this.buttons[`${i}_${j}`] = gp.buttons[j].pressed;
      }
      
      // Analog sticks
      this.axes[`${i}_left`] = {
        x: gp.axes[0],
        y: gp.axes[1]
      };
      this.axes[`${i}_right`] = {
        x: gp.axes[2],
        y: gp.axes[3]
      };
      
      // Triggers
      this.axes[`${i}_triggers`] = {
        left: gp.axes[4] || gp.buttons[6]?.value || 0,
        right: gp.axes[5] || gp.buttons[7]?.value || 0
      };
    }
  }

  isButtonPressed(gamepadIndex, buttonIndex) {
    return this.buttons[`${gamepadIndex}_${buttonIndex}`] || false;
  }

  getLeftStick(gamepadIndex) {
    return this.axes[`${gamepadIndex}_left`] || { x: 0, y: 0 };
  }
}
```

## Unified Input Manager

```javascript
class InputManager {
  constructor(canvas) {
    this.keyboard = new KeyboardHandler();
    this.mouse = new MouseHandler(canvas);
    this.touch = new TouchHandler(canvas);
    this.gamepad = new GamepadHandler();
  }

  update() {
    this.gamepad.update();
  }

  getMovement() {
    const movement = { x: 0, y: 0 };

    // Keyboard
    if (this.keyboard.isPressed('arrowup') || this.keyboard.isPressed('w')) {
      movement.y -= 1;
    }
    if (this.keyboard.isPressed('arrowdown') || this.keyboard.isPressed('s')) {
      movement.y += 1;
    }
    if (this.keyboard.isPressed('arrowleft') || this.keyboard.isPressed('a')) {
      movement.x -= 1;
    }
    if (this.keyboard.isPressed('arrowright') || this.keyboard.isPressed('d')) {
      movement.x += 1;
    }

    // Gamepad left stick
    const leftStick = this.gamepad.getLeftStick(0);
    movement.x += leftStick.x;
    movement.y += leftStick.y;

    // Normalize
    const magnitude = Math.sqrt(movement.x ** 2 + movement.y ** 2);
    if (magnitude > 1) {
      movement.x /= magnitude;
      movement.y /= magnitude;
    }

    return movement;
  }

  getAction(actionName) {
    switch (actionName) {
      case 'jump':
        return this.keyboard.isPressed(' ') ||
               this.gamepad.isButtonPressed(0, 0); // A button
      case 'shoot':
        return this.mouse.isPressed(0) ||
               this.gamepad.isButtonPressed(0, 7); // RT
      default:
        return false;
    }
  }
}
```

## Best Practices
- Always provide keyboard and gamepad alternatives for mouse-only games
- Use dead zones for analog input (typically 0.15)
- Implement input buffering for responsive controls
- Test on actual devices for touch and gamepad
- Provide configurable key bindings
- Handle multiple simultaneous inputs properly

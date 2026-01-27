# HTML Game Development: Core Mechanics & Design Patterns

## Overview
Proven architectural patterns for building scalable, maintainable HTML games.

## Game Loop Architecture

### Standard Game Loop Structure
```javascript
const gameState = {
  entities: [],
  running: true,
  deltaTime: 0,
  lastFrameTime: performance.now()
};

function gameLoop(currentTime) {
  const deltaTime = (currentTime - gameState.lastFrameTime) / 1000;
  gameState.deltaTime = Math.min(deltaTime, 0.016); // Cap at 16ms
  
  update(gameState.deltaTime);
  render();
  
  gameState.lastFrameTime = currentTime;
  if (gameState.running) {
    requestAnimationFrame(gameLoop);
  }
}

function update(dt) {
  // Update game logic
  for (let entity of gameState.entities) {
    entity.update(dt);
  }
  checkCollisions();
  updateGameState();
}

function render() {
  clearScreen();
  // Draw all visible entities
  for (let entity of gameState.entities) {
    entity.draw();
  }
}

requestAnimationFrame(gameLoop);
```

## Entity Component System Pattern

### Basic Entity Structure
```javascript
class Entity {
  constructor(x, y) {
    this.position = { x, y };
    this.velocity = { x: 0, y: 0 };
    this.components = new Map();
  }

  addComponent(name, component) {
    this.components.set(name, component);
  }

  update(dt) {
    this.components.forEach(component => {
      if (component.update) component.update(dt, this);
    });
  }

  draw(ctx) {
    const render = this.components.get('render');
    if (render) render.draw(ctx, this);
  }
}

// Physics component
const PhysicsComponent = {
  update(dt, entity) {
    entity.position.x += entity.velocity.x * dt;
    entity.position.y += entity.velocity.y * dt;
  }
};

// Render component
const SpriteComponent = {
  draw(ctx, entity) {
    ctx.drawImage(this.image, entity.position.x, entity.position.y);
  }
};
```

## Object Pooling Pattern

```javascript
class ObjectPool {
  constructor(ObjectClass, initialSize) {
    this.available = [];
    this.inUse = new Set();
    
    for (let i = 0; i < initialSize; i++) {
      this.available.push(new ObjectClass());
    }
  }

  acquire() {
    let obj = this.available.pop();
    if (!obj) {
      obj = new ObjectClass();
    }
    this.inUse.add(obj);
    return obj;
  }

  release(obj) {
    this.inUse.delete(obj);
    obj.reset();
    this.available.push(obj);
  }
}

const bulletPool = new ObjectPool(Bullet, 100);
```

## State Machine Pattern

```javascript
class GameState {
  constructor() {
    this.currentState = 'menu';
    this.states = {
      'menu': new MenuState(),
      'playing': new PlayingState(),
      'paused': new PausedState(),
      'gameover': new GameOverState()
    };
  }

  switchState(newState) {
    if (this.currentState && this.states[this.currentState].exit) {
      this.states[this.currentState].exit();
    }
    this.currentState = newState;
    if (this.states[newState].enter) {
      this.states[newState].enter();
    }
  }

  update(dt) {
    this.states[this.currentState].update(dt);
  }

  render(ctx) {
    this.states[this.currentState].render(ctx);
  }
}
```

## Collision Detection

### AABB (Axis-Aligned Bounding Box)
```javascript
function checkAABBCollision(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}
```

### Circle Collision
```javascript
function checkCircleCollision(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < a.radius + b.radius;
}
```

## Best Practices
- Use delta time for frame-rate independent movement
- Separate concerns: logic, rendering, input handling
- Implement proper state management
- Use object pooling for frequently created/destroyed objects
- Profile and optimize hot paths first

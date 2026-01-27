# HTML Game Development: Graphics & Rendering

## Overview
Best practices for rendering graphics in HTML games, including Canvas 2D and WebGL approaches.

## Canvas 2D Rendering

### Efficient Drawing Patterns

```javascript
// Batch operations to reduce render calls
function renderEntities(ctx, entities) {
  // Clear canvas
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Sort entities by render order
  entities.sort((a, b) => a.zIndex - b.zIndex);

  // Draw each entity
  for (let entity of entities) {
    ctx.save();
    ctx.translate(entity.x, entity.y);
    ctx.rotate(entity.rotation);
    ctx.drawImage(entity.sprite, -entity.width / 2, -entity.height / 2);
    ctx.restore();
  }
}

// Use imageSmoothingEnabled for pixel art
ctx.imageSmoothingEnabled = false; // Crisp pixels
ctx.imageSmoothingEnabled = true;  // Smooth scaling
```

### Sprite Rendering with Texture Atlas

```javascript
class Sprite {
  constructor(atlasImage, frameX, frameY, frameWidth, frameHeight) {
    this.image = atlasImage;
    this.frameX = frameX;
    this.frameY = frameY;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
  }

  draw(ctx, x, y) {
    ctx.drawImage(
      this.image,
      this.frameX,
      this.frameY,
      this.frameWidth,
      this.frameHeight,
      x,
      y,
      this.frameWidth,
      this.frameHeight
    );
  }
}

// Animation with sprite sheets
class Animation {
  constructor(sprite, frameIndices, frameTime) {
    this.sprite = sprite;
    this.frameIndices = frameIndices;
    this.frameTime = frameTime;
    this.currentFrameIndex = 0;
    this.elapsedTime = 0;
  }

  update(dt) {
    this.elapsedTime += dt;
    if (this.elapsedTime >= this.frameTime) {
      this.currentFrameIndex = (this.currentFrameIndex + 1) % this.frameIndices.length;
      this.elapsedTime = 0;
    }
  }

  draw(ctx, x, y) {
    const frameIdx = this.frameIndices[this.currentFrameIndex];
    // Draw frame at position frameIdx in sprite sheet
    const colIndex = frameIdx % this.sprite.cols;
    const rowIndex = Math.floor(frameIdx / this.sprite.cols);
    
    ctx.drawImage(
      this.sprite.image,
      colIndex * this.sprite.frameWidth,
      rowIndex * this.sprite.frameHeight,
      this.sprite.frameWidth,
      this.sprite.frameHeight,
      x,
      y,
      this.sprite.frameWidth,
      this.sprite.frameHeight
    );
  }
}
```

## Particle Systems

```javascript
class Particle {
  constructor(x, y, vx, vy, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.size = 4;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    this.vy += 9.8 * dt; // Gravity
  }

  isAlive() {
    return this.life > 0;
  }

  draw(ctx) {
    const alpha = this.life / this.maxLife;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const vel = speed * (0.8 + Math.random() * 0.4);
      const particle = new Particle(
        x,
        y,
        Math.cos(angle) * vel,
        Math.sin(angle) * vel,
        2
      );
      this.particles.push(particle);
    }
  }

  update(dt) {
    this.particles = this.particles.filter(p => p.isAlive());
    this.particles.forEach(p => p.update(dt));
  }

  draw(ctx) {
    this.particles.forEach(p => p.draw(ctx));
  }
}
```

## Camera System

```javascript
class Camera {
  constructor(width, height) {
    this.x = 0;
    this.y = 0;
    this.width = width;
    this.height = height;
  }

  follow(target, ctx) {
    // Center camera on target
    this.x = target.x - this.width / 2;
    this.y = target.y - this.height / 2;

    // Apply camera transform
    ctx.save();
    ctx.translate(-this.x, -this.y);
    return ctx;
  }

  restore(ctx) {
    ctx.restore();
  }

  isInView(x, y, width, height) {
    return !(
      x + width < this.x ||
      x > this.x + this.width ||
      y + height < this.y ||
      y > this.y + this.height
    );
  }
}
```

## WebGL for Advanced Graphics

```javascript
// Basic WebGL setup
function initWebGL(canvas) {
  const gl = canvas.getContext('webgl') ||
             canvas.getContext('experimental-webgl');
  
  if (!gl) {
    console.error('WebGL not supported');
    return null;
  }

  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.enable(gl.DEPTH_TEST);

  return gl;
}

// Simple shader pair
const vertexShaderSource = `
  attribute vec4 position;
  uniform mat4 projectionMatrix;
  
  void main() {
    gl_Position = projectionMatrix * position;
  }
`;

const fragmentShaderSource = `
  precision mediump float;
  uniform vec4 color;
  
  void main() {
    gl_FragColor = color;
  }
`;
```

## Best Practices
- Use texture atlases/sprite sheets to reduce draw calls
- Implement frustum culling (don't draw off-screen entities)
- Use canvas off-screen rendering for complex UI
- Profile and optimize rendering hot paths
- Consider WebGL for >5000 simultaneous sprites
- Cache computed values (transformations, etc.)
- Use appropriate canvas size for target device

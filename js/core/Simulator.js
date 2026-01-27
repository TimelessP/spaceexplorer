/**
 * Simulator: Main game loop and update coordinator
 * Manages render loop with FPS throttling, delta time calculation,
 * and dispatches updates to various subsystems (physics, AI, game logic)
 * at their respective configured update frequencies
 */

class Simulator {
  constructor(config = {}) {
    this.config = {
      targetFPS: config.targetFPS || 60,
      physicsFPS: config.physicsFPS || 60,
      aiFPS: config.aiFPS || 30,
      ...config
    };

    this.isRunning = false;
    this.lastFrameTime = 0;
    this.lastPhysicsUpdate = 0;
    this.lastAIUpdate = 0;
    this.animationFrameId = null;
    this.frameCount = 0;
    this.deltaTime = 0;

    this.setupEventListeners();
  }

  /**
   * Setup event listeners for game lifecycle
   */
  setupEventListeners() {
    if (typeof eventBus !== 'undefined') {
      eventBus.on('game:start', () => this.start());
      eventBus.on('game:resume', () => this.start());
      eventBus.on('game:pause', () => this.pause());
      eventBus.on('game:stop', () => this.stop());
    }
  }

  /**
   * Start or resume the game loop
   */
  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.lastFrameTime = performance.now();
    this.frameCount = 0;

    if (typeof eventBus !== 'undefined') {
      eventBus.emit('simulator:started', {});
    }

    this.loop();
  }

  /**
   * Pause the game loop (can be resumed)
   */
  pause() {
    this.isRunning = false;

    if (typeof eventBus !== 'undefined') {
      eventBus.emit('simulator:paused', {});
    }
  }

  /**
   * Stop the game loop completely
   */
  stop() {
    this.isRunning = false;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.lastFrameTime = 0;
    this.frameCount = 0;

    if (typeof eventBus !== 'undefined') {
      eventBus.emit('simulator:stopped', {});
    }
  }

  /**
   * Main game loop
   */
  loop() {
    if (!this.isRunning) return;

    const now = performance.now();
    const deltaMs = now - this.lastFrameTime;
    this.deltaTime = deltaMs / 1000; // Convert to seconds

    // FPS throttling: skip frames if we're rendering too fast
    const frameTimeMs = 1000 / this.config.targetFPS;
    if (deltaMs < frameTimeMs * 0.9) {
      // Not enough time has passed, try again next frame
      this.animationFrameId = requestAnimationFrame(() => this.loop());
      return;
    }

    // Update last frame time
    this.lastFrameTime = now;
    this.frameCount++;

    // Execute simulator step
    this.step(this.deltaTime);

    // Request next animation frame
    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  /**
   * Main simulator step - coordinates all subsystem updates
   */
  step(deltaTime) {
    const now = performance.now();

    // Update physics at configured FPS
    const physicsDeltaMs = 1000 / this.config.physicsFPS;
    if (now - this.lastPhysicsUpdate >= physicsDeltaMs * 0.9) {
      this.updatePhysics(Math.min(deltaTime, 1 / this.config.physicsFPS));
      this.lastPhysicsUpdate = now;
    }

    // Update AI at configured FPS
    const aiDeltaMs = 1000 / this.config.aiFPS;
    if (now - this.lastAIUpdate >= aiDeltaMs * 0.9) {
      this.updateAI(Math.min(deltaTime, 1 / this.config.aiFPS));
      this.lastAIUpdate = now;
    }

    // Update game logic (runs every frame)
    this.updateGame(deltaTime);

    // Emit frame event for listeners
    if (typeof eventBus !== 'undefined') {
      eventBus.emit('simulator:frame', {
        frameCount: this.frameCount,
        deltaTime: deltaTime,
        fps: this.frameCount > 0 ? 1 / deltaTime : 0
      });
    }
  }

  /**
   * Physics update - stub for physics system
   * Call at configured physics FPS
   */
  updatePhysics(deltaTime) {
    // TODO: Implement physics updates
    // - Movement
    // - Collision detection
    // - Velocity/acceleration updates
  }

  /**
   * AI update - stub for AI system
   * Call at configured AI FPS (often lower than render FPS for performance)
   */
  updateAI(deltaTime) {
    // TODO: Implement AI updates
    // - NPC decision making
    // - Pathfinding
    // - Behavior trees
  }

  /**
   * Game logic update - runs every frame
   * Input handling, state management, etc.
   */
  updateGame(deltaTime) {
    // TODO: Implement game updates
    // - Input processing
    // - Game state updates
    // - Event handling
  }

  /**
   * Get current FPS (approximate)
   */
  getCurrentFPS() {
    return this.deltaTime > 0 ? 1 / this.deltaTime : 0;
  }

  /**
   * Get frame count since start
   */
  getFrameCount() {
    return this.frameCount;
  }

  /**
   * Check if simulator is running
   */
  isActive() {
    return this.isRunning;
  }
}

// Export for ES6 modules
export { Simulator };

// Export for CommonJS (node/testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Simulator;
}

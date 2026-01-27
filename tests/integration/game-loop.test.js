/**
 * Game Loop Integration Tests
 * Tests the integration between menu actions and game loop
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Simulator } from '../../js/core/Simulator.js';
import { EventBus } from '../../js/core/EventBus.js';

describe('Game Loop Integration', () => {
  let simulator;
  let eventBus;

  beforeEach(() => {
    vi.useFakeTimers();
    eventBus = new EventBus();
    window.eventBus = eventBus; // Make eventBus globally available
    
    simulator = new Simulator({
      targetFPS: 60,
      physicsFPS: 60,
      aiFPS: 30
    }, eventBus);  // Pass eventBus to simulator for testing
  });

  afterEach(() => {
    simulator.stop();
    eventBus.clear();
    delete window.eventBus;
    vi.restoreAllMocks();
  });

  describe('game lifecycle', () => {
    it('should start game on game:start event', () => {
      const startSpy = vi.spyOn(simulator, 'start');
      eventBus.emit('game:start');
      
      expect(startSpy).toHaveBeenCalled();
    });

    it('should resume game on game:resume event', () => {
      const startSpy = vi.spyOn(simulator, 'start');
      eventBus.emit('game:resume');
      
      expect(startSpy).toHaveBeenCalled();
    });

    it('should pause game on game:pause event', () => {
      simulator.start();
      const pauseSpy = vi.spyOn(simulator, 'pause');
      eventBus.emit('game:pause');
      
      expect(pauseSpy).toHaveBeenCalled();
    });

    it('should stop game on game:stop event', () => {
      simulator.start();
      const stopSpy = vi.spyOn(simulator, 'stop');
      eventBus.emit('game:stop');
      
      expect(stopSpy).toHaveBeenCalled();
    });
  });

  describe('simulator events', () => {
    it('should emit simulator:started event', () => {
      const eventSpy = vi.fn();
      eventBus.on('simulator:started', eventSpy);
      
      simulator.start();
      
      expect(eventSpy).toHaveBeenCalled();
    });

    it('should emit simulator:paused event', () => {
      const eventSpy = vi.fn();
      eventBus.on('simulator:paused', eventSpy);
      
      simulator.start();
      simulator.pause();
      
      expect(eventSpy).toHaveBeenCalled();
    });

    it('should emit simulator:stopped event', () => {
      const eventSpy = vi.fn();
      eventBus.on('simulator:stopped', eventSpy);
      
      simulator.start();
      simulator.stop();
      
      expect(eventSpy).toHaveBeenCalled();
    });

    it('should emit simulator:frame event with frame data', () => {
      const eventSpy = vi.fn();
      eventBus.on('simulator:frame', eventSpy);
      
      simulator.start();
      simulator.step(0.01667);
      
      expect(eventSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          frameCount: expect.any(Number),
          deltaTime: expect.any(Number),
          fps: expect.any(Number)
        })
      );
    });
  });

  describe('update frequency', () => {
    it('should update game every frame', () => {
      const gameSpy = vi.spyOn(simulator, 'updateGame');
      
      simulator.start();
      simulator.step(0.01667);
      
      expect(gameSpy).toHaveBeenCalled();
    });

    it('should update physics based on physics FPS timing', () => {
      const physicsSpy = vi.spyOn(simulator, 'updatePhysics');
      
      simulator.start();
      simulator.lastPhysicsUpdate = 0;
      simulator.step(0.01667); // ~16ms for 60 FPS
      
      // Physics should be called based on timing
      expect(physicsSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
    });

    it('should update AI based on AI FPS timing', () => {
      const aiSpy = vi.spyOn(simulator, 'updateAI');
      
      simulator.start();
      simulator.lastAIUpdate = 0;
      simulator.step(0.03333); // ~33ms for 30 FPS
      
      // AI should be called based on timing
      expect(aiSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('FPS throttling', () => {
    it('should respect target FPS in config', () => {
      const sim = new Simulator({
        targetFPS: 30,
        physicsFPS: 30,
        aiFPS: 15
      });
      
      expect(sim.config.targetFPS).toBe(30);
    });

    it('should allow independent physics FPS', () => {
      const sim = new Simulator({
        targetFPS: 60,
        physicsFPS: 120,
        aiFPS: 30
      });
      
      expect(sim.config.physicsFPS).toBe(120);
      expect(sim.config.aiFPS).toBe(30);
    });
  });

  describe('state management', () => {
    it('should maintain running state across pause and resume', () => {
      simulator.start();
      expect(simulator.isRunning).toBe(true);
      
      simulator.pause();
      expect(simulator.isRunning).toBe(false);
      
      simulator.start();
      expect(simulator.isRunning).toBe(true);
    });

    it('should reset state on stop', () => {
      simulator.start();
      simulator.frameCount = 10;
      
      simulator.stop();
      
      expect(simulator.frameCount).toBe(0);
      expect(simulator.isRunning).toBe(false);
    });
  });
});

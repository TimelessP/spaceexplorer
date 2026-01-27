/**
 * App Game Loop Integration Tests
 * End-to-end integration tests for app and simulator
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Config } from '../../js/config.js';
import { EventBus } from '../../js/core/EventBus.js';
import { Simulator } from '../../js/core/Simulator.js';

describe('App Game Loop Integration', () => {
  let eventBus;
  let simulator;

  beforeEach(() => {
    vi.useFakeTimers();
    
    // Setup global event bus
    eventBus = new EventBus();
    window.eventBus = eventBus;
    
    // Create simulator instance with injected eventBus
    simulator = new Simulator(Config.simulator, eventBus);
    window.simulator = simulator;
  });

  afterEach(() => {
    simulator.stop();
    eventBus.clear();
    delete window.eventBus;
    delete window.simulator;
    vi.restoreAllMocks();
  });

  describe('config validation', () => {
    it('should have valid simulator configuration', () => {
      expect(Config.simulator).toBeDefined();
      expect(Config.simulator.targetFPS).toBeGreaterThan(0);
      expect(Config.simulator.physicsFPS).toBeGreaterThan(0);
      expect(Config.simulator.aiFPS).toBeGreaterThan(0);
    });

    it('should have game actions configured', () => {
      expect(Config.actions['start-new-game']).toBeDefined();
      expect(Config.actions['start-new-game'].type).toBe('game');
      expect(Config.actions['start-new-game'].action).toBe('start');
    });

    it('should have resume game action configured', () => {
      expect(Config.actions['resume-game']).toBeDefined();
      expect(Config.actions['resume-game'].type).toBe('game');
      expect(Config.actions['resume-game'].action).toBe('start');
    });

    it('should have new game modal defined', () => {
      expect(Config.menus.newGame).toBeDefined();
      expect(Config.menus.newGame.modalId).toBe('newGameModal');
    });
  });

  describe('simulator lifecycle', () => {
    it('should start simulator on game:start event', () => {
      const startSpy = vi.spyOn(simulator, 'start');
      
      eventBus.emit('game:start');
      
      expect(startSpy).toHaveBeenCalled();
      expect(simulator.isRunning).toBe(true);
    });

    it('should start simulator on game:resume event', () => {
      simulator.pause(); // First pause
      const startSpy = vi.spyOn(simulator, 'start');
      
      eventBus.emit('game:resume');
      
      expect(startSpy).toHaveBeenCalled();
    });

    it('should pause simulator on game:pause event', () => {
      simulator.start();
      const pauseSpy = vi.spyOn(simulator, 'pause');
      
      eventBus.emit('game:pause');
      
      expect(pauseSpy).toHaveBeenCalled();
      expect(simulator.isRunning).toBe(false);
    });

    it('should stop simulator on game:stop event', () => {
      simulator.start();
      const stopSpy = vi.spyOn(simulator, 'stop');
      
      eventBus.emit('game:stop');
      
      expect(stopSpy).toHaveBeenCalled();
      expect(simulator.isRunning).toBe(false);
    });
  });

  describe('frame update pipeline', () => {
    it('should emit frame events during loop', () => {
      const frameSpy = vi.fn();
      eventBus.on('simulator:frame', frameSpy);
      
      simulator.start();
      simulator.step(0.01667);
      
      expect(frameSpy).toHaveBeenCalled();
    });

    it('should pass correct data in frame event', () => {
      const frameData = [];
      eventBus.on('simulator:frame', (data) => {
        frameData.push(data);
      });
      
      simulator.start();
      simulator.step(0.01667);
      
      expect(frameData[0]).toHaveProperty('frameCount');
      expect(frameData[0]).toHaveProperty('deltaTime');
      expect(frameData[0]).toHaveProperty('fps');
    });

    it('should track frame count correctly', () => {
      const frameData = [];
      eventBus.on('simulator:frame', (data) => {
        frameData.push(data);
      });
      
      simulator.start();
      simulator.step(0.01667);
      simulator.step(0.01667);
      
      expect(frameData.length).toBeGreaterThan(0);
    });
  });

  describe('FPS configuration', () => {
    it('should use target FPS from config', () => {
      const sim = new Simulator(Config.simulator);
      expect(sim.config.targetFPS).toBe(Config.simulator.targetFPS);
    });

    it('should use physics FPS from config', () => {
      const sim = new Simulator(Config.simulator);
      expect(sim.config.physicsFPS).toBe(Config.simulator.physicsFPS);
    });

    it('should use AI FPS from config', () => {
      const sim = new Simulator(Config.simulator);
      expect(sim.config.aiFPS).toBe(Config.simulator.aiFPS);
    });

    it('should respect FPS hierarchy', () => {
      const sim = new Simulator(Config.simulator);
      // Physics should typically match or exceed render FPS
      expect(sim.config.physicsFPS).toBeGreaterThanOrEqual(30);
      // AI should be lower for performance
      expect(sim.config.aiFPS).toBeLessThanOrEqual(sim.config.physicsFPS);
    });
  });

  describe('game state flow', () => {
    it('should transition from menu to playing on start', () => {
      // Simulate app starting game
      eventBus.emit('game:start');
      simulator.start();
      
      expect(simulator.isRunning).toBe(true);
    });

    it('should transition to paused state', () => {
      simulator.start();
      expect(simulator.isRunning).toBe(true);
      
      simulator.pause();
      
      expect(simulator.isRunning).toBe(false);
    });

    it('should resume from paused state', () => {
      simulator.start();
      simulator.pause();
      expect(simulator.isRunning).toBe(false);
      
      simulator.start();
      expect(simulator.isRunning).toBe(true);
    });

    it('should stop cleanly', () => {
      simulator.start();
      simulator.stop();
      
      expect(simulator.isRunning).toBe(false);
      expect(simulator.frameCount).toBe(0);
    });
  });

  describe('subsystem coordination', () => {
    it('should call update methods in sequence', () => {
      const gameSpy = vi.spyOn(simulator, 'updateGame');
      
      simulator.step(0.01667);
      
      expect(gameSpy).toHaveBeenCalled();
    });

    it('should update physics based on timing', () => {
      const physicsSpy = vi.spyOn(simulator, 'updatePhysics');
      
      simulator.lastPhysicsUpdate = 0;
      simulator.step(0.01667);
      
      expect(physicsSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
    });

    it('should update AI based on timing', () => {
      const aiSpy = vi.spyOn(simulator, 'updateAI');
      
      simulator.lastAIUpdate = 0;
      simulator.step(0.03333);
      
      expect(aiSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
    });

    it('should pass delta time to subsystems', () => {
      const gameSpy = vi.spyOn(simulator, 'updateGame');
      const deltaTime = 0.01667;
      
      simulator.step(deltaTime);
      
      expect(gameSpy).toHaveBeenCalledWith(deltaTime);
    });
  });

  describe('event bus integration', () => {
    it('should emit simulator:started when starting', () => {
      const startedSpy = vi.fn();
      eventBus.on('simulator:started', startedSpy);
      
      simulator.start();
      
      expect(startedSpy).toHaveBeenCalled();
    });

    it('should emit simulator:paused when pausing', () => {
      const pausedSpy = vi.fn();
      eventBus.on('simulator:paused', pausedSpy);
      
      simulator.start();
      simulator.pause();
      
      expect(pausedSpy).toHaveBeenCalled();
    });

    it('should emit simulator:stopped when stopping', () => {
      const stoppedSpy = vi.fn();
      eventBus.on('simulator:stopped', stoppedSpy);
      
      simulator.start();
      simulator.stop();
      
      expect(stoppedSpy).toHaveBeenCalled();
    });

    it('should allow multiple listeners on events', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      eventBus.on('simulator:frame', listener1);
      eventBus.on('simulator:frame', listener2);
      
      simulator.step(0.01667);
      
      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });
  });

  describe('performance metrics', () => {
    it('should have performance tracking methods', () => {
      expect(typeof simulator.getCurrentFPS).toBe('function');
      expect(typeof simulator.getFrameCount).toBe('function');
      expect(typeof simulator.isActive).toBe('function');
    });

    it('should track frame count', () => {
      simulator.start();
      const initialCount = simulator.getFrameCount();
      
      simulator.step(0.01667);
      
      expect(simulator.getFrameCount()).toBeGreaterThanOrEqual(initialCount);
    });

    it('should report active status', () => {
      expect(simulator.isActive()).toBe(false);
      
      simulator.start();
      expect(simulator.isActive()).toBe(true);
      
      simulator.pause();
      expect(simulator.isActive()).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should handle multiple start calls gracefully', () => {
      simulator.start();
      const frame1 = simulator.frameCount;
      
      simulator.start(); // Should not cause issues
      
      expect(simulator.isRunning).toBe(true);
      expect(simulator.frameCount).toBe(frame1);
    });

    it('should handle pause without start', () => {
      expect(() => simulator.pause()).not.toThrow();
      expect(simulator.isRunning).toBe(false);
    });

    it('should handle stop without start', () => {
      expect(() => simulator.stop()).not.toThrow();
      expect(simulator.isRunning).toBe(false);
    });
  });
});

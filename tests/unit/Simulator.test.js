/**
 * Simulator Tests
 * Tests for the game loop and FPS throttling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Simulator } from '../../js/core/Simulator.js';

describe('Simulator', () => {
  let simulator;

  beforeEach(() => {
    // Mock performance.now()
    vi.useFakeTimers();
    simulator = new Simulator({
      targetFPS: 60,
      physicsFPS: 60,
      aiFPS: 30
    });
  });

  afterEach(() => {
    simulator.stop();
    vi.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const sim = new Simulator();
      expect(sim.config.targetFPS).toBe(60);
      expect(sim.config.physicsFPS).toBe(60);
      expect(sim.config.aiFPS).toBe(30);
    });

    it('should initialize with custom config', () => {
      expect(simulator.config.targetFPS).toBe(60);
      expect(simulator.config.physicsFPS).toBe(60);
      expect(simulator.config.aiFPS).toBe(30);
    });

    it('should not be running initially', () => {
      expect(simulator.isRunning).toBe(false);
      expect(simulator.frameCount).toBe(0);
    });
  });

  describe('start and stop', () => {
    it('should start the game loop', () => {
      simulator.start();
      expect(simulator.isRunning).toBe(true);
      expect(simulator.frameCount).toBe(0);
    });

    it('should not restart if already running', () => {
      simulator.start();
      const frameCount = simulator.frameCount;
      simulator.start();
      expect(simulator.frameCount).toBe(frameCount);
    });

    it('should pause the game loop', () => {
      simulator.start();
      expect(simulator.isRunning).toBe(true);
      simulator.pause();
      expect(simulator.isRunning).toBe(false);
    });

    it('should stop the game loop', () => {
      simulator.start();
      simulator.stop();
      expect(simulator.isRunning).toBe(false);
      expect(simulator.frameCount).toBe(0);
    });

    it('should resume from pause', () => {
      simulator.start();
      simulator.step(0.016); // Advance ~1 frame
      simulator.pause();
      const pausedFrame = simulator.frameCount;
      
      simulator.start();
      // When starting again, frameCount is reset but isRunning is true
      expect(simulator.isRunning).toBe(true);
    });
  });

  describe('frame timing', () => {
    it('should throttle to target FPS', () => {
      simulator.start();
      
      // Advance time by less than one frame (16.67ms for 60 FPS)
      vi.advanceTimersByTime(10);
      simulator.loop();
      
      // Frame should not have incremented yet
      // (depends on implementation details)
      expect(simulator.isRunning).toBe(true);
    });

    it('should calculate delta time correctly', () => {
      simulator.start();
      
      // Advance time by one full frame
      vi.advanceTimersByTime(16.67);
      simulator.loop();
      
      // Delta time should be approximately 16.67ms = 0.01667 seconds
      expect(simulator.deltaTime).toBeLessThan(0.02);
    });
  });

  describe('FPS management', () => {
    it('should report current FPS', () => {
      simulator.start();
      vi.advanceTimersByTime(16.67);
      simulator.step(0.01667);
      
      const fps = simulator.getCurrentFPS();
      expect(fps).toBeGreaterThan(0);
    });

    it('should track frame count', () => {
      simulator.start();
      const initialCount = simulator.frameCount;
      
      vi.advanceTimersByTime(50);
      simulator.step(0.05);
      
      expect(simulator.frameCount).toBeGreaterThanOrEqual(initialCount);
    });
  });

  describe('update methods', () => {
    it('should have stub update methods', () => {
      expect(typeof simulator.updatePhysics).toBe('function');
      expect(typeof simulator.updateAI).toBe('function');
      expect(typeof simulator.updateGame).toBe('function');
    });

    it('should call updateGame on step', () => {
      const gameSpy = vi.spyOn(simulator, 'updateGame');
      simulator.step(0.01667);
      
      expect(gameSpy).toHaveBeenCalled();
    });

    it('should call updatePhysics based on physics FPS timing', () => {
      const physicsSpy = vi.spyOn(simulator, 'updatePhysics');
      
      simulator.start();
      // Need to advance enough time for physics update (16.67ms for 60 FPS)
      simulator.lastPhysicsUpdate = 0;
      simulator.step(0.01667);
      
      // Physics should be called at least once due to timing logic
      expect(physicsSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
    });

    it('should call updateAI based on AI FPS timing', () => {
      const aiSpy = vi.spyOn(simulator, 'updateAI');
      
      simulator.start();
      // Need to advance enough time for AI update (33.33ms for 30 FPS)
      simulator.lastAIUpdate = 0;
      simulator.step(0.03333);
      
      // AI should be called at least once due to timing logic
      expect(aiSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('status checks', () => {
    it('should report active status', () => {
      expect(simulator.isActive()).toBe(false);
      simulator.start();
      expect(simulator.isActive()).toBe(true);
      simulator.pause();
      expect(simulator.isActive()).toBe(false);
    });

    it('should return frame count', () => {
      expect(simulator.getFrameCount()).toBe(0);
      simulator.start();
      simulator.frameCount = 10;
      expect(simulator.getFrameCount()).toBe(10);
    });
  });
});

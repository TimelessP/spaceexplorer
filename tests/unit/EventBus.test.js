/**
 * EventBus Unit Tests
 * Tests the pub/sub event system
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventBus } from '../../js/core/EventBus.js';

describe('EventBus', () => {
  let eventBus;

  beforeEach(() => {
    eventBus = new EventBus();
  });

  describe('on() - Event subscription', () => {
    it('should register an event listener', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      
      expect(eventBus.events.has('test:event')).toBe(true);
      expect(eventBus.events.get('test:event').length).toBe(1);
    });

    it('should allow multiple listeners for the same event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      eventBus.on('test:event', handler1);
      eventBus.on('test:event', handler2);
      
      expect(eventBus.events.get('test:event').length).toBe(2);
    });

    it('should allow duplicate listeners', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      eventBus.on('test:event', handler);
      
      // EventBus doesn't prevent duplicates, this is by design
      expect(eventBus.events.get('test:event').length).toBe(2);
    });
  });

  describe('off() - Event unsubscription', () => {
    it('should remove a registered listener', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      eventBus.off('test:event', handler);
      
      expect(eventBus.events.get('test:event').length).toBe(0);
    });

    it('should only remove the specified listener', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      eventBus.on('test:event', handler1);
      eventBus.on('test:event', handler2);
      eventBus.off('test:event', handler1);
      
      expect(eventBus.events.get('test:event').length).toBe(1);
      expect(eventBus.events.get('test:event')[0]).toBe(handler2);
    });

    it('should handle removing non-existent listeners gracefully', () => {
      const handler = vi.fn();
      
      expect(() => {
        eventBus.off('nonexistent:event', handler);
      }).not.toThrow();
    });
  });

  describe('emit() - Event emission', () => {
    it('should call registered listeners when event is emitted', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      eventBus.emit('test:event', { data: 'test' });
      
      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith({ data: 'test' });
    });

    it('should call all registered listeners', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      eventBus.on('test:event', handler1);
      eventBus.on('test:event', handler2);
      eventBus.emit('test:event', { data: 'test' });
      
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledTimes(1);
    });

    it('should not call listeners after they are removed', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      eventBus.off('test:event', handler);
      eventBus.emit('test:event', { data: 'test' });
      
      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle emitting events with no listeners', () => {
      expect(() => {
        eventBus.emit('nonexistent:event', { data: 'test' });
      }).not.toThrow();
    });
  });

  describe('clear() - Clear all listeners', () => {
    it('should remove all event listeners', () => {
      eventBus.on('event1', vi.fn());
      eventBus.on('event2', vi.fn());
      
      eventBus.clear();
      
      expect(eventBus.events.size).toBe(0);
    });

    it('should not call listeners after clearing', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      eventBus.clear();
      eventBus.emit('test:event', { data: 'test' });
      
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('Event data handling', () => {
    it('should pass complex data objects correctly', () => {
      const handler = vi.fn();
      const complexData = {
        nested: {
          value: 42,
          array: [1, 2, 3]
        },
        string: 'test'
      };
      
      eventBus.on('test:event', handler);
      eventBus.emit('test:event', complexData);
      
      expect(handler).toHaveBeenCalledWith(complexData);
    });

    it('should handle undefined data', () => {
      const handler = vi.fn();
      
      eventBus.on('test:event', handler);
      eventBus.emit('test:event');
      
      expect(handler).toHaveBeenCalledWith(undefined);
    });
  });
});

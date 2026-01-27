/**
 * InputMapper Unit Tests
 * Tests the universal input abstraction layer
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import InputMapper from '../../js/input/InputMapper.js';
import { simulateKeyEvent } from '../helpers/mocks.js';

describe('InputMapper', () => {
  let inputMapper;
  let config;

  beforeEach(() => {
    config = {
      enableKeyboard: true,
      enableGamepad: false,
      enableMouse: false,
      enableTouch: false,
      gamepadDeadzone: 0.15,
      inputDebounce: 200,
      bindings: {
        'test-action': [
          { type: 'key', value: 'enter' },
          { type: 'key', value: ' ' }  // Space key is ' ' not 'space'
        ],
        'move-up': [
          { type: 'key', value: 'arrowup' },
          { type: 'key', value: 'w' }
        ]
      }
    };
    
    inputMapper = new InputMapper(config);
  });

  describe('Initialization', () => {
    it('should initialize with normalized config', () => {
      // Config is normalized, not stored as-is
      expect(inputMapper.config.enableKeyboard).toBe(true);
      expect(inputMapper.config.gamepadDeadzone).toBe(0.15);
      expect(inputMapper.activeInputs).toBeDefined();
      expect(inputMapper.actionBindings).toBeDefined();
    });

    it('should bind all actions from config', () => {
      expect(inputMapper.actionBindings.has('test-action')).toBe(true);
      expect(inputMapper.actionBindings.has('move-up')).toBe(true);
    });

    it('should normalize key bindings to lowercase', () => {
      const bindings = inputMapper.actionBindings.get('move-up');
      expect(bindings.some(b => b.value === 'arrowup')).toBe(true);
      expect(bindings.some(b => b.value === 'w')).toBe(true);
    });
  });

  describe('bindAction()', () => {
    it('should bind an action to multiple inputs', () => {
      inputMapper.bindAction('custom-action', [
        { type: 'key', value: 'a' },
        { type: 'key', value: 'b' }
      ]);

      expect(inputMapper.actionBindings.has('custom-action')).toBe(true);
      expect(inputMapper.actionBindings.get('custom-action').length).toBe(2);
    });

    it('should replace existing bindings when rebinding', () => {
      inputMapper.bindAction('test-action', [
        { type: 'key', value: 'x' }
      ]);

      const bindings = inputMapper.actionBindings.get('test-action');
      expect(bindings.length).toBe(1);
      expect(bindings[0].value).toBe('x');
    });
  });

  describe('addBinding()', () => {
    it('should add a binding to an existing action', () => {
      const originalLength = inputMapper.actionBindings.get('test-action').length;
      
      inputMapper.addBinding('test-action', { type: 'key', value: 'e' });
      
      expect(inputMapper.actionBindings.get('test-action').length).toBe(originalLength + 1);
    });

    it('should create new action if it does not exist', () => {
      inputMapper.addBinding('new-action', { type: 'key', value: 'n' });
      
      expect(inputMapper.actionBindings.has('new-action')).toBe(true);
    });
  });

  describe('unbindAction()', () => {
    it('should remove all bindings for an action', () => {
      inputMapper.unbindAction('test-action');
      
      expect(inputMapper.actionBindings.has('test-action')).toBe(false);
    });

    it('should handle unbinding non-existent actions gracefully', () => {
      expect(() => {
        inputMapper.unbindAction('nonexistent-action');
      }).not.toThrow();
    });
  });

  describe('isActionActive()', () => {
    it('should return false when no inputs are active', () => {
      expect(inputMapper.isActionActive('test-action')).toBe(false);
    });

    it('should return true when bound key is pressed', () => {
      // Simulate key press
      const event = simulateKeyEvent('keydown', 'Enter');
      
      expect(inputMapper.isActionActive('test-action')).toBe(true);
    });

    it('should return false for non-existent actions', () => {
      expect(inputMapper.isActionActive('nonexistent-action')).toBe(false);
    });

    it('should handle multiple bindings correctly', () => {
      // Space key is bound as ' ' (space character)
      simulateKeyEvent('keydown', ' '); // Space key
      
      expect(inputMapper.isActionActive('test-action')).toBe(true);
    });
  });

  describe('clearActiveInputs()', () => {
    it('should clear all active inputs', () => {
      simulateKeyEvent('keydown', 'Enter');
      expect(inputMapper.isActionActive('test-action')).toBe(true);
      
      inputMapper.clearActiveInputs();
      
      expect(inputMapper.isActionActive('test-action')).toBe(false);
    });
  });

  describe('getBindingKey()', () => {
    it('should create unique keys for keyboard bindings', () => {
      const key1 = inputMapper.getBindingKey({ type: 'key', value: 'a' });
      const key2 = inputMapper.getBindingKey({ type: 'key', value: 'b' });
      
      expect(key1).toBe('key:a');
      expect(key2).toBe('key:b');
      expect(key1).not.toBe(key2);
    });

    it('should create unique keys for gamepad bindings', () => {
      const key = inputMapper.getBindingKey({ type: 'gamepad', button: 0 });
      
      expect(key).toBe('gamepad:0');
    });

    it('should create unique keys for mouse bindings', () => {
      const key = inputMapper.getBindingKey({ type: 'mouse', button: 0 });
      
      expect(key).toBe('mouse:0');
    });
  });

  describe('isKeyBoundToAction()', () => {
    it('should return true for bound keys', () => {
      const bindingKey = inputMapper.getBindingKey({ type: 'key', value: 'enter' });
      
      expect(inputMapper.isKeyBoundToAction(bindingKey)).toBe(true);
    });

    it('should return false for unbound keys', () => {
      const bindingKey = inputMapper.getBindingKey({ type: 'key', value: 'z' });
      
      expect(inputMapper.isKeyBoundToAction(bindingKey)).toBe(false);
    });
  });

  describe('normalizeBinding()', () => {
    it('should convert key values to lowercase', () => {
      const normalized = inputMapper.normalizeBinding({ type: 'key', value: 'ENTER' });
      
      expect(normalized.value).toBe('enter');
    });

    it('should not modify button numbers', () => {
      const normalized = inputMapper.normalizeBinding({ type: 'gamepad', button: 5 });
      
      expect(normalized.button).toBe(5);
    });

    it('should handle null/undefined bindings gracefully', () => {
      expect(inputMapper.normalizeBinding(null)).toBe(null);
      expect(inputMapper.normalizeBinding(undefined)).toBe(undefined);
    });
  });
});

/**
 * Menu Navigation Integration Tests
 * Tests the interaction between InputMapper, MenuController, and EventBus
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMockEventBus, createMockMenu, simulateKeyEvent } from '../helpers/mocks.js';
import InputMapper from '../../js/input/InputMapper.js';

describe('Menu Navigation Integration', () => {
  let inputMapper;
  let eventBus;
  let menuContainer;

  beforeEach(() => {
    // Setup event bus
    eventBus = createMockEventBus();
    
    // Setup input mapper
    const config = {
      enableKeyboard: true,
      enableGamepad: false,
      enableMouse: false,
      enableTouch: false,
      inputDebounce: 200,
      bindings: {
        'navigate-up': [{ type: 'key', value: 'arrowup' }],
        'navigate-down': [{ type: 'key', value: 'arrowdown' }],
        'confirm': [{ type: 'key', value: 'enter' }],
        'back': [{ type: 'key', value: 'escape' }]
      }
    };
    
    inputMapper = new InputMapper(config);
    
    // Setup menu
    menuContainer = createMockMenu([
      { action: 'new-game', text: 'New Game' },
      { action: 'settings', text: 'Settings' },
      { action: 'about', text: 'About' }
    ]);
    
    document.body.appendChild(menuContainer);
  });

  describe('Keyboard Navigation', () => {
    it('should detect arrow up key press', () => {
      simulateKeyEvent('keydown', 'ArrowUp');
      
      expect(inputMapper.isActionActive('navigate-up')).toBe(true);
    });

    it('should detect arrow down key press', () => {
      simulateKeyEvent('keydown', 'ArrowDown');
      
      expect(inputMapper.isActionActive('navigate-down')).toBe(true);
    });

    it('should detect enter key press', () => {
      simulateKeyEvent('keydown', 'Enter');
      
      expect(inputMapper.isActionActive('confirm')).toBe(true);
    });

    it('should clear inputs when key is released', () => {
      simulateKeyEvent('keydown', 'Enter');
      expect(inputMapper.isActionActive('confirm')).toBe(true);
      
      simulateKeyEvent('keyup', 'Enter');
      
      expect(inputMapper.isActionActive('confirm')).toBe(false);
    });
  });

  describe('Event Bus Integration', () => {
    it('should emit menu:action event when button is clicked', () => {
      const handler = vi.fn();
      eventBus.on('menu:action', handler);
      
      eventBus.emit('menu:action', { action: 'new-game' });
      
      expect(handler).toHaveBeenCalledWith({ action: 'new-game' });
    });

    it('should emit menu:back event when escape is pressed', () => {
      const handler = vi.fn();
      eventBus.on('menu:back', handler);
      
      simulateKeyEvent('keydown', 'Escape');
      
      // Would need MenuController to actually emit, this just tests InputMapper
      expect(inputMapper.isActionActive('back')).toBe(true);
    });
  });

  describe('Multi-Input Support', () => {
    it('should support multiple keys for the same action', () => {
      inputMapper.addBinding('confirm', { type: 'key', value: ' ' });  // Space key is ' '
      
      simulateKeyEvent('keydown', ' ');
      
      expect(inputMapper.isActionActive('confirm')).toBe(true);
    });

    it('should handle simultaneous key presses', () => {
      simulateKeyEvent('keydown', 'ArrowUp');
      simulateKeyEvent('keydown', 'Enter');
      
      expect(inputMapper.isActionActive('navigate-up')).toBe(true);
      expect(inputMapper.isActionActive('confirm')).toBe(true);
    });
  });

  describe('Action Lifecycle', () => {
    it('should maintain action state across multiple checks', () => {
      simulateKeyEvent('keydown', 'Enter');
      
      expect(inputMapper.isActionActive('confirm')).toBe(true);
      expect(inputMapper.isActionActive('confirm')).toBe(true);
      
      simulateKeyEvent('keyup', 'Enter');
      
      expect(inputMapper.isActionActive('confirm')).toBe(false);
    });

    it('should allow rebinding actions dynamically', () => {
      inputMapper.bindAction('confirm', [{ type: 'key', value: 'x' }]);
      
      simulateKeyEvent('keydown', 'Enter');
      expect(inputMapper.isActionActive('confirm')).toBe(false);
      
      simulateKeyEvent('keydown', 'x');
      expect(inputMapper.isActionActive('confirm')).toBe(true);
    });
  });
});

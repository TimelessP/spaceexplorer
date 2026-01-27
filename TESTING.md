# Testing Guide

This project uses **Vitest** for fast, scalable automated testing with ES6 module support.

## Test Coverage Summary

✅ **112/112 tests passing (100%)**
- **EventBus** (core/): 14 tests - Pub/sub system
- **InputMapper** (input/): 22 tests - Multi-input abstraction
- **Simulator** (core/): 18 tests - Game loop and FPS management
- **Menu Navigation** (integration): 10 tests - Menu system with focus management
- **Game Loop** (integration): 15 tests - Game lifecycle and simulator integration
- **App Integration** (integration): 33 tests - App and simulator coordination

These tests ensure that:
- Core pub/sub event system works reliably
- Input abstraction handles keyboard, gamepad, mouse, touch
- Game loop runs at correct FPS with delta time accuracy
- Physics and AI systems update at configured rates
- Menu navigation and focus management is stable
- Game state transitions (menu → playing → paused) work correctly
- Real bug fixes are validated

## Quick Start

```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests once (CI mode)
npm run test:run

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Test Structure

```
tests/
├── setup.js                         # Global test setup
├── helpers/
│   └── mocks.js                    # Reusable test utilities
├── unit/
│   ├── EventBus.test.js            # 14 tests for pub/sub system
│   ├── InputMapper.test.js         # 22 tests for input abstraction
│   └── Simulator.test.js           # 18 tests for game loop
└── integration/
    ├── menu-navigation.test.js     # 10 tests for menu system
    ├── game-loop.test.js           # 15 tests for game loop lifecycle
    └── app-game-loop.test.js       # 33 tests for app/simulator coordination
```

## Writing Tests

### Unit Test Template

```javascript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import MyModule from '../../js/path/to/MyModule.js';

describe('MyModule', () => {
  let instance;

  beforeEach(() => {
    instance = new MyModule();
  });

  describe('method()', () => {
    it('should do something', () => {
      const result = instance.method();
      expect(result).toBe(expectedValue);
    });

    it('should handle edge case', () => {
      expect(() => instance.method(null)).not.toThrow();
    });
  });
});
```

### Integration Test Template

```javascript
import { describe, it, expect, beforeEach } from 'vitest';
import { createMockEventBus } from '../helpers/mocks.js';
import ModuleA from '../../js/ModuleA.js';
import ModuleB from '../../js/ModuleB.js';

describe('Module Integration', () => {
  let moduleA, moduleB, eventBus;

  beforeEach(() => {
    eventBus = createMockEventBus();
    moduleA = new ModuleA(eventBus);
    moduleB = new ModuleB(eventBus);
  });

  it('should communicate via event bus', () => {
    moduleA.triggerEvent();
    expect(eventBus.emit).toHaveBeenCalledWith('some:event', expect.any(Object));
  });
});
```

## Testing Best Practices

### 1. Organize by Type
- **Unit tests**: Test a single module in isolation
- **Integration tests**: Test multiple modules working together
- **E2E tests** (future): Test full user workflows

### 2. Follow AAA Pattern
```javascript
it('should increment counter', () => {
  // Arrange - Setup
  const counter = new Counter();
  
  // Act - Execute
  counter.increment();
  
  // Assert - Verify
  expect(counter.value).toBe(1);
});
```

### 3. Test Behavior, Not Implementation
```javascript
// ✅ Good - Tests behavior
it('should emit event when action is triggered', () => {
  menu.handleAction('new-game');
  expect(eventBus.emit).toHaveBeenCalledWith('menu:action', { action: 'new-game' });
});

// ❌ Bad - Tests implementation details
it('should call private method', () => {
  expect(menu._privateMethod).toBeDefined();
});
```

### 4. Use Descriptive Test Names
```javascript
// ✅ Good
it('should disable Resume button when no save game exists')

// ❌ Bad
it('works')
it('test 1')
```

### 5. Test Edge Cases
```javascript
describe('divide()', () => {
  it('should divide two numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });
  
  it('should handle division by zero', () => {
    expect(() => divide(10, 0)).toThrow('Division by zero');
  });
  
  it('should handle negative numbers', () => {
    expect(divide(-10, 2)).toBe(-5);
  });
});
```

### 6. Keep Tests Focused
```javascript
// ✅ Good - One concept per test
it('should add item to cart', () => {
  cart.addItem(item);
  expect(cart.items).toContain(item);
});

it('should emit cart:updated event', () => {
  cart.addItem(item);
  expect(eventBus.emit).toHaveBeenCalledWith('cart:updated');
});

// ❌ Bad - Testing multiple things
it('should add item and emit event and update total', () => {
  // Too much in one test
});
```

## Available Test Utilities

### Mocks (from `tests/helpers/mocks.js`)

```javascript
import {
  createMockEventBus,
  createMockInputMapper,
  createMockModalManager,
  createMockButton,
  createMockMenu,
  waitFor,
  simulateKeyEvent,
  simulateClick
} from '../helpers/mocks.js';

// Example usage
const eventBus = createMockEventBus();
const button = createMockButton('new-game', 'Start Game');
simulateKeyEvent('keydown', 'Enter');
await waitFor(() => condition === true);
```

### Vitest Utilities

```javascript
import { vi } from 'vitest';

// Mock functions
const mockFn = vi.fn();
const mockFnWithReturn = vi.fn(() => 'result');

// Spy on methods
const spy = vi.spyOn(object, 'method');

// Mock timers
vi.useFakeTimers();
vi.advanceTimersByTime(1000);
vi.useRealTimers();

// Mock modules
vi.mock('../../js/Module.js', () => ({
  default: vi.fn()
}));
```

## Coverage Goals

- **Unit tests**: Aim for 80%+ coverage of core modules
- **Integration tests**: Cover major user workflows
- **Critical paths**: 100% coverage (e.g., input handling, event system)

View coverage report:
```bash
npm run test:coverage
# Open coverage/index.html in browser
```

## Running Tests in CI

Tests run automatically with:
```bash
npm run test:run
```

This exits with code 1 on first failure (fail-fast mode).

## Debugging Tests

### VS Code
Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Vitest",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["run", "test"],
  "console": "integratedTerminal"
}
```

### Console Output
Uncomment console mocks in `tests/setup.js` to see console output.

### UI Mode
```bash
npm run test:ui
```

Opens interactive test explorer in browser.

## Adding New Tests

1. **Create test file**: `tests/unit/MyModule.test.js`
2. **Import module**: `import MyModule from '../../js/MyModule.js'`
3. **Write tests**: Use describe/it/expect
4. **Run tests**: `npm test`
5. **Check coverage**: `npm run test:coverage`

## Common Patterns

### Testing Async Code
```javascript
it('should load data', async () => {
  const data = await loadData();
  expect(data).toBeDefined();
});
```

### Testing Events
```javascript
it('should emit event', () => {
  const handler = vi.fn();
  eventBus.on('test:event', handler);
  
  triggerEvent();
  
  expect(handler).toHaveBeenCalledWith(expectedData);
});
```

### Testing DOM
```javascript
it('should update button text', () => {
  const button = document.createElement('button');
  updateButton(button, 'New Text');
  
  expect(button.textContent).toBe('New Text');
});
```

### Testing Errors
```javascript
it('should throw error', () => {
  expect(() => {
    dangerousFunction();
  }).toThrow('Expected error message');
});
```

## Next Steps

- Add more unit tests for remaining modules
- Add integration tests for menu system
- Set up E2E tests with Playwright (future)
- Add visual regression tests (future)
- Integrate with CI/CD pipeline

---

**Remember**: Good tests make refactoring safe and enable confident development at scale!

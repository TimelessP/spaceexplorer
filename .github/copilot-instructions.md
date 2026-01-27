# Space Explorer - GitHub Copilot Instructions

## Project Overview

**Space Explorer** is a modular, scalable HTML5 game framework built with vanilla JavaScript (ES6 modules), CSS3, and comprehensive testing infrastructure. The project emphasizes clean architecture, event-driven design, and multi-input support (keyboard, gamepad, mouse, touch).

- **Type**: HTML5 Game Framework / Interactive Application
- **Language**: JavaScript (ES6 modules)
- **Runtime**: Modern browsers (Chrome 60+, Firefox 55+, Safari 12+, Edge 79+)
- **No build step required** for development (vanilla JS/CSS)
- **Package management**: npm (for testing and development tools)
- **Version**: 0.1.0 (stored in package.json, auto-generated to js/version.js)

## Repository Layout

### Directory Structure
```
/
├── index.html                  # Entry point
├── package.json                # NPM config, version source of truth
├── vitest.config.js            # Test configuration
├── .gitignore                  # Git ignore patterns
├── css/                        # 5 modular CSS files
│   ├── variables.css          # Custom properties (colors, spacing)
│   ├── base.css               # Global resets
│   ├── layout.css             # Flexbox/grid utilities
│   ├── components.css         # UI components
│   └── responsive.css         # Media queries
├── js/                         # 8 JavaScript modules
│   ├── config.js              # Data-driven configuration (menus, actions, input, simulator)
│   ├── app.js                 # Main orchestrator (event handling, game lifecycle)
│   ├── version.js             # AUTO-GENERATED - never edit manually
│   ├── core/
│   │   ├── EventBus.js        # Pub/sub system (named export: EventBus, eventBus)
│   │   └── Simulator.js       # Game loop coordinator (FPS throttling, delta time)
│   ├── input/
│   │   └── InputMapper.js     # Universal input abstraction
│   └── ui/
│       ├── MenuController.js  # Menu navigation, focus management
│       └── ModalManager.js    # Modal stack management
├── tests/                      # Vitest test suite (112 tests, 100% passing)
│   ├── setup.js               # Global test config, mocks
│   ├── helpers/
│   │   └── mocks.js           # Reusable test utilities
│   ├── unit/
│   │   ├── EventBus.test.js   # 14 tests
│   │   ├── InputMapper.test.js # 22 tests
│   │   └── Simulator.test.js   # 18 tests
│   └── integration/
│       ├── menu-navigation.test.js # 10 tests
│       ├── game-loop.test.js # 15 tests
│       └── app-game-loop.test.js # 33 tests
├── scripts/
│   └── validate.js            # Generates js/version.js from package.json
└── skills/                     # 9 markdown guides on best practices
```

### Key Configuration Files
- **package.json**: Version source of truth, test dependencies, npm scripts
- **vitest.config.js**: Test framework config (jsdom, coverage, parallel execution)
- **.gitignore**: Excludes node_modules, coverage, js/version.js, logs
- **.npmignore**: Excludes tests, skills, development files from npm package

## Build & Test Workflow

### Essential Commands
**ALWAYS run these in the correct order:**

1. **Install dependencies** (first time or after package.json changes):
   ```bash
   npm install
   ```

2. **Validate** (regenerates js/version.js from package.json):
   ```bash
   npm run validate
   ```
   - Run this BEFORE testing if package.json version changed
   - Never edit js/version.js manually - it's auto-generated

3. **Run tests**:
   ```bash
   npm test              # Watch mode (interactive)
   npm run test:run      # Run once (CI-friendly)
   npm run test:ui       # Interactive test explorer
   npm run test:coverage # Generate coverage report
   ```
   - 112 tests must pass (100% required)
   - Tests run in parallel with jsdom environment
   - Coverage stored in coverage/ directory

4. **Start dev server**:
   ```bash
   npm start            # Serves on http://localhost:8080
   # or
   npm run dev          # Same as npm start
   ```

5. **Local testing** (no server):
   - Open index.html directly in browser
   - Works due to ES6 module support in modern browsers

### Validation Steps Before Committing
1. Run `npm run validate` to ensure version.js is up to date
2. Run `npm run test:run` to verify all tests pass (112 tests must pass)
3. Check that no new files need to be added to .gitignore
4. Commit js/version.js - it's now tracked for GitHub Actions deployment

### GitHub Actions Deployment Pipeline
The project uses automated CI/CD with `.github/workflows/static.yml`:

**Workflow Trigger**: Every push to `main` branch

**Test Job**:
- Installs dependencies with npm cache
- Runs all 112 tests (`npm run test:run`)
- Validates version with `npm run validate`
- Must pass before deployment proceeds

**Deploy Job** (only if tests pass):
- Sets up Node.js environment
- Installs dependencies
- Generates `js/version.js` via `npm run validate`
- Uploads entire repository as Pages artifact
- Deploys to GitHub Pages at: **https://timelessp.github.io/spaceexplorer/**

**Chain of Custody**: All builds happen within GitHub Actions. The `version.js` file is generated during the deploy job, ensuring full auditability and reproducibility.

### Common Issues & Workarounds

**Issue**: Tests fail with "Cannot find module"
- **Cause**: Missing dependencies or stale node_modules
- **Fix**: `rm -rf node_modules && npm install`

**Issue**: Version mismatch between package.json and js/version.js
- **Cause**: Forgot to run validate script
- **Fix**: `npm run validate` (always run after changing package.json version)

**Issue**: Tests fail with EventBus import errors
- **Cause**: EventBus uses named exports, not default export
- **Fix**: Use `import { EventBus, eventBus } from './js/core/EventBus.js'`

**Issue**: Gamepad button 0 not working
- **Cause**: Fixed in InputMapper.getBindingKey() - button 0 treated as falsy with ||
- **Fix**: Already implemented - explicit check for `binding.button !== undefined`

**Issue**: Space key binding not working
- **Cause**: KeyboardEvent.key for space is ' ' (space character), not 'space'
- **Fix**: Already implemented - use ' ' in bindings, not 'space'

## Architecture Patterns

### Event-Driven Design
- **EventBus**: Central pub/sub system
  - Located: `js/core/EventBus.js`
  - Exports: `{ EventBus, eventBus }` (named exports)
  - Properties: `events` Map (NOT `listeners`)
  - Allows duplicate listeners by design
  - Methods: on(), off(), emit(), once(), clear()
  - Usage: `eventBus.emit('action-name', data)` to trigger, `eventBus.on('action-name', handler)` to listen

### Data-Driven Configuration
- **Config object**: `js/config.js`
  - `Config.menus`: Menu hierarchy with selectors, modalIds, parentMenu, focusKey
  - `Config.actions`: 4 action types (modal, menu, game, callback, navigation)
  - `Config.input.bindings`: Multi-binding support (multiple inputs per action)
  - `Config.simulator`: Game loop settings (targetFPS, physicsFPS, aiFPS)
  - Version removed (now in auto-generated version.js)

### Game Loop System
- **Simulator**: `js/core/Simulator.js`
  - Manages render loop with FPS throttling
  - Coordinates physics, AI, and game logic updates
  - Delta time calculation for frame-rate independent movement
  - Differential update rates (physics/AI can run at different FPS)
  - Emits frame events for subscribers
  - Methods: start(), pause(), stop(), step(deltaTime)

### Input Abstraction
- **InputMapper**: `js/input/InputMapper.js`
  - Abstracts keyboard, gamepad, mouse, touch
  - Multi-binding support (e.g., arrows + WASD + gamepad D-pad)
  - Normalizes keys to lowercase
  - **Critical**: getBindingKey() handles button:0 explicitly (not falsy)
  - preventDefault on keydown (capture phase) for bound keys

### Menu System
- **MenuController**: `js/ui/MenuController.js`
  - Registers menus with selector, modalId, actions
  - Focus management: getButtonByAction(), focusButton(), setFocusToElement()
  - 200ms debounce on update()
  - Tracks lastMainFocus, lastSettingsFocus for restoration
  - clearActiveInputs() after each action

- **ModalManager**: `js/ui/ModalManager.js`
  - Stack-based modal management
  - Methods: openModal(), closeModal(), closeTopModal(), getTopModal()
  - Each modal has separate menu registration for input isolation

### Input Bindings
```javascript
// Configured in Config.input.bindings
navigate-up: Arrow Up, W, Gamepad D-pad Up
navigate-down: Arrow Down, S, Gamepad D-pad Down
navigate-left: Arrow Left, A, Gamepad D-pad Left
navigate-right: Arrow Right, D, Gamepad D-pad Right
confirm: Enter, Space (' '), Gamepad A, Touch tap (NO mouse-left)
back: Escape, Backspace, Gamepad B
menu: Escape, Gamepad Start
```

## Testing Guidelines

### Test Structure
- **Unit tests**: Test individual modules in isolation
  - EventBus.test.js: Pub/sub system (on, off, emit, once, clear) - 14 tests
  - InputMapper.test.js: Input abstraction (bindings, normalization, multi-input) - 22 tests
  - Simulator.test.js: Game loop (start, pause, stop, FPS throttling) - 18 tests
  
- **Integration tests**: Test module interactions
  - menu-navigation.test.js: Menu navigation, focus, event bus integration - 10 tests
  - game-loop.test.js: Game loop lifecycle and event emission - 15 tests
  - app-game-loop.test.js: App and simulator coordination - 33 tests

### Test Utilities
- **tests/setup.js**: Global mocks (requestAnimationFrame, localStorage)
- **tests/helpers/mocks.js**: Reusable utilities
  - createMockEventBus(), createMockInputMapper(), createMockModalManager()
  - createMockButton(), createMockMenu()
  - simulateKeyEvent(), simulateClick()
  - waitFor() async helper

### Writing New Tests
1. Import test utilities from `tests/helpers/mocks.js`
2. Use `beforeEach()` to reset state (automatic via setup.js)
3. Test both positive and negative cases
4. Use descriptive test names: `it('should X when Y')`
5. Verify tests catch real bugs (e.g., button:0 falsy issue)

### Test Coverage Goals
- Core modules: 80%+ coverage
- Critical paths: 100% coverage
- Bug fixes: Add regression tests

## Code Style & Conventions

### JavaScript
- **ES6 modules**: Use import/export
- **Named exports**: For classes (e.g., `export { EventBus, eventBus }`)
- **Class-based**: Use classes for modules (EventBus, InputMapper, MenuController)
- **Const by default**: Use let only when reassignment needed
- **Arrow functions**: For callbacks and short functions
- **Template literals**: For string interpolation
- **Destructuring**: For object/array access where appropriate
- **Comments**: JSDoc-style for public methods, inline for complex logic

### CSS
- **Custom properties**: Define in variables.css, use throughout
- **BEM-like naming**: `.menu-item`, `.modal-content`, `.button--primary`
- **Mobile-first**: Base styles for mobile, media queries for desktop
- **No inline styles**: All styles in CSS files
- **Accessibility**: Focus indicators, prefers-reduced-motion support

### File Naming
- **JavaScript**: camelCase for files/classes (EventBus.js, menuController.js)
- **CSS**: kebab-case for files (variables.css, responsive.css)
- **Tests**: *.test.js suffix (EventBus.test.js)
- **Config**: lowercase (config.js, package.json)

## Common Tasks

### Adding a New Menu
1. Add menu config to `Config.menus` in `js/config.js`
2. Add actions to `Config.actions`
3. Create HTML structure in `index.html`
4. Register menu in `MenuController` (js/app.js)
5. Add CSS styles in `css/components.css`
6. Write tests in `tests/integration/`

### Adding a New Action
1. Add to `Config.actions` with type (modal, menu, game, callback, navigation)
2. If callback, implement handler in app.js
3. Add input bindings to `Config.input.bindings`
4. Write unit tests in `tests/unit/`

### Adding a New Input Binding
1. Add to `Config.input.bindings` in `js/config.js`
2. Use correct key values (e.g., ' ' for space, not 'space')
3. Test with keyboard, gamepad, mouse, touch
4. Write tests in `tests/unit/InputMapper.test.js`

### Fixing a Bug
1. Write a failing test that reproduces the bug
2. Fix the code
3. Verify the test passes
4. Add regression test to prevent reoccurrence
5. Document the fix if it's a common issue

### Changing Version
1. Update `version` in `package.json`
2. Run `npm run validate` to regenerate `js/version.js`
3. Never edit `js/version.js` manually
4. Commit both files together

## Critical Rules

### DO:
- ✅ Run `npm run validate` after changing package.json
- ✅ Run `npm run test:run` before committing
- ✅ Use EventBus for cross-module communication
- ✅ Add tests for new features and bug fixes
- ✅ Use explicit checks for falsy values (e.g., `!== undefined`)
- ✅ Use named exports consistently (EventBus, InputMapper)
- ✅ Follow data-driven patterns (Config.menus, Config.actions)
- ✅ Check tests/helpers/mocks.js for existing utilities before creating new ones

### DON'T:
- ❌ Edit `js/version.js` manually (auto-generated)
- ❌ Use default exports (use named exports)
- ❌ Access EventBus.listeners (property is EventBus.events)
- ❌ Use 'space' as key binding (use ' ' character)
- ❌ Treat 0 as falsy in conditions (use explicit checks)
- ❌ Add mouse-left to confirm bindings (conflicts with click navigation)
- ❌ Skip validation before running tests
- ❌ Commit node_modules or coverage directories

## Dependencies

### Runtime (Browser)
- None - pure vanilla JavaScript and CSS

### Development (npm)
- **vitest**: ^4.0.18 - Test framework
- **@vitest/ui**: ^4.0.18 - Interactive test UI
- **@vitest/coverage-v8**: ^4.0.18 - Coverage reports
- **jsdom**: ^25.0.1 - Browser environment simulation
- **http-server**: ^14.1.1 - Local dev server

### Installing New Dependencies
```bash
npm install <package> --save-dev  # For development dependencies
npm install <package>             # For runtime dependencies (rare in this project)
```

## Debugging Tips

### Test Failures
1. Check test output for specific assertion failures
2. Use `npm run test:ui` for interactive debugging
3. Check tests/setup.js for global mocks
4. Verify imports are correct (named vs default exports)
5. Check that keys match KeyboardEvent.key values (e.g., ' ' not 'space')

### Input Issues
1. Check browser console for preventDefault errors
2. Verify bindings in Config.input.bindings
3. Test with multiple input types (keyboard, gamepad, mouse, touch)
4. Use InputMapper.getActiveActions() to debug
5. Check for button:0 falsy issues (should be fixed)

### Menu Navigation Issues
1. Check focus with browser DevTools
2. Verify menu registration in MenuController
3. Check modal stack with ModalManager.getTopModal()
4. Verify event bus events with console.log in eventBus.emit()

### Version Issues
1. Run `npm run validate` to sync version.js with package.json
2. Check that both files have same version
3. Verify version.js is in .gitignore if unchanged

### Game Loop Issues
1. Check if `Config.simulator` settings are defined
2. Verify `eventBus` is available globally
3. Check browser console for errors
4. Ensure `Simulator` class is imported in app.js
5. Verify `startGame()` is called on game action
6. Check if physics/AI updates are being called with correct timing

## Additional Context

### Browser Support
- Chrome 60+ (ES6 modules, CSS custom properties)
- Firefox 55+ (ES6 modules, CSS custom properties)
- Safari 12+ (ES6 modules, CSS custom properties)
- Edge 79+ (Chromium-based)
- Mobile browsers: iOS Safari 12+, Chrome Mobile

### Accessibility
- Keyboard navigation fully supported
- Focus management and visual indicators
- prefers-reduced-motion support
- High contrast color support
- Screen reader compatible (semantic HTML)

### Performance
- No bundler overhead (vanilla JS/CSS)
- CSS custom properties for theming
- Debounced input handling (200ms)
- Parallel test execution
- Coverage reporting with v8 provider

---

**Trust these instructions first** - only search the codebase if information is incomplete or found to be in error. This documentation reflects the current state of the project as of version 0.1.0 with 112 passing tests and comprehensive testing infrastructure.

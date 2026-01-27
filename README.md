# Space Explorer

A scalable, modular HTML5 game framework with support for desktop and mobile devices, multiple input methods (keyboard, gamepad, mouse, touch), and a professional menu system.

## 📁 Project Structure

```
spaceexplorer/
├── index.html                 # Main entry point
├── package.json               # NPM dependencies and scripts
├── vitest.config.js           # Test configuration
├── .gitignore                 # Git ignore patterns
├── css/                       # Modular stylesheets
│   ├── variables.css         # CSS custom properties (colors, spacing, typography)
│   ├── base.css              # Global resets and typography
│   ├── layout.css            # Layout utilities (flexbox, grid)
│   ├── components.css        # UI components (buttons, modals, menus)
│   └── responsive.css        # Media queries and breakpoints
├── js/                        # Modular JavaScript
│   ├── config.js             # Game configuration
│   ├── app.js                # Main application orchestrator
│   ├── version.js            # Auto-generated from package.json
│   ├── core/
│   │   ├── EventBus.js       # Pub/Sub event system
│   │   └── Simulator.js      # Game loop coordinator
│   ├── input/
│   │   └── InputMapper.js    # Universal input mapping
│   └── ui/
│       ├── MenuController.js # Menu navigation and focus
│       └── ModalManager.js   # Modal dialog management
├── tests/                     # Test suite (Vitest) - 112 tests total
│   ├── setup.js              # Global test configuration
│   ├── helpers/
│   │   └── mocks.js         # Test utilities and mocks
│   ├── unit/
│   │   ├── EventBus.test.js        # 14 tests
│   │   ├── InputMapper.test.js     # 22 tests
│   │   └── Simulator.test.js       # 18 tests
│   └── integration/
│       ├── menu-navigation.test.js # 10 tests
│       ├── game-loop.test.js       # 15 tests
│       └── app-game-loop.test.js   # 33 tests
├── scripts/
│   └── validate.js           # Build validation
├── templates/                 # (Future) HTML templates
├── assets/                    # (Future) Images, icons, data files
├── skills/                    # Development best practices
│   ├── README.md
│   ├── html-game-performance.md
│   ├── responsive-mobile-design.md
│   ├── game-mechanics-patterns.md
│   ├── input-handling.md
│   ├── graphics-rendering.md
│   ├── audio-implementation.md
│   ├── network-multiplayer.md
│   └── storage-persistence.md
└── README.md                  # This file
```

## 🎮 Key Features

### Input System
- **Keyboard**: Arrow keys, WASD, Enter, Escape, Backspace
- **Gamepad**: D-pad, buttons, analog stick support with deadzone handling
- **Mouse**: Click and hover support
- **Touch**: Tap and swipe gestures
- **Fully Remappable**: Configure input bindings in `js/input/InputMapper.js`

### Menu System
- Keyboard navigation (arrow keys, enter, escape)
- Gamepad support (D-pad, buttons)
- Mouse click and hover
- Touch tap navigation
- Focus management and visual feedback
- Submenu support (Data, Settings with Graphics/Audio/Controls)

### UI Components
- Modal dialog system with stacking support
- Responsive menu system
- Flexible button styling (variants: primary, accent, success, danger)
- SVG-based icons (scalable across devices)
- Accessibility features (prefers-reduced-motion, color scheme support)

### Responsive Design
- Mobile-first approach
- Breakpoints: 480px (mobile), 768px (tablet), 1024px (desktop), 1200px (wide)
- Landscape and portrait support
- Touch-optimized hit targets
- Viewport-aware styling

## 🏗️ Architecture

### Modular Design
Each JavaScript module has a single responsibility:

- **EventBus**: Pub/sub event system for loose coupling
- **InputMapper**: Abstracts input details from UI logic
- **MenuController**: Handles menu navigation and focus
- **ModalManager**: Manages modal dialog lifecycle
- **Config**: Centralized configuration object

### CSS Architecture
- **Variables**: Color palette, spacing scale, typography scale, z-index scale
- **Base**: Global resets, accessibility, form styling
- **Layout**: Flexbox/grid utilities, container system
- **Components**: Button styles, menu styles, modal styles
- **Responsive**: Media query overrides

### Event-Driven
- Use `EventBus.emit()` to trigger actions
- Use `EventBus.on()` to listen for events
- Events decouple components and enable extensibility

## 🚀 Getting Started

### Basic Setup
1. Open `index.html` in a modern browser
2. Use arrow keys, gamepad, mouse, or touch to navigate
3. Press Enter/Space/Gamepad A to confirm
4. Press Escape/Backspace/Gamepad B to go back

### Development Workflow
1. **Install Dependencies**: `npm install`
2. **Run Tests**: `npm test` (or `npm run test:watch` for watch mode)
3. **Start Dev Server**: `npm start` (serves on http://localhost:8080)
4. **CSS Changes**: Edit files in `/css/` - no build step needed
5. **JavaScript Changes**: Edit files in `/js/` - modular ES6 classes
6. **Configuration**: Update settings in `js/config.js`
7. **Add Features**: Create new modules in appropriate directory
8. **Validate**: `npm run validate` to regenerate version.js

## 🧪 Testing

### Test Infrastructure
- **Framework**: Vitest v4.0.18 with jsdom for browser environment simulation
- **Coverage**: @vitest/coverage-v8 for code coverage reports
- **UI**: @vitest/ui for interactive test explorer
- **112 Tests**: 100% passing (14 EventBus, 22 InputMapper, 18 Simulator, 10 menu, 15 game-loop, 33 app integration)

### Running Tests
```bash
npm test              # Run tests in watch mode
npm run test:run      # Run tests once
npm run test:ui       # Open interactive test UI
npm run test:coverage # Generate coverage report
```

### Test Structure
```
tests/
├── setup.js              # Global test configuration
├── helpers/
│   └── mocks.js         # Reusable test utilities
├── unit/
│   ├── EventBus.test.js    # 14 tests
│   └── InputMapper.test.js # 22 tests
└── integration/
    └── menu-navigation.test.js # 10 tests
```

### What's Tested
- **EventBus**: Pub/sub system (on, off, emit, once, clear)
- **InputMapper**: Universal input abstraction (keyboard, gamepad, mouse, touch)
- **Integration**: Menu navigation, focus management, multi-input support
- **Real Bugs Caught**: Gamepad button 0 handling, event bus structure

See [TESTING.md](TESTING.md) for comprehensive testing guide.

## 📊 Game Configuration

Edit `js/config.js` to customize:
- Game name and version
- Display settings (fullscreen, resolution)
- Input mappings and timings
- UI animation durations
- Storage keys and data

## 🎨 Customization

### Colors & Theming
Edit `css/variables.css`:
```css
--color-primary: #4a90e2;
--color-accent: #f5a623;
--color-success: #7ed321;
--color-danger: #d0021b;
```

### Spacing Scale
Predefined: xs, sm, md, lg, xl, 2xl
```css
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
```

### Typography Scale
Predefined: xs, sm, md, lg, xl, 2xl
```css
--font-size-sm: 12px;
--font-size-md: 16px;
--font-size-lg: 24px;
```

### Input Bindings
Edit `InputMapper.initializeDefaultBindings()` to customize action mappings.

## 📱 Device Support

- ✅ Desktop browsers (Chrome, Firefox, Safari, Edge)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)
- ✅ Tablets (iPad, Android tablets)
- ✅ Gamepad support (Xbox, PlayStation controllers)
- ✅ Touch screens
- ✅ Keyboard input
- ✅ Portrait and landscape orientations

## ♿ Accessibility

- Semantic HTML structure
- Keyboard navigation support
- Focus management and visual indicators
- `prefers-reduced-motion` support (respects user preferences)
- High contrast color support
- Color-blind friendly palette
- Screen reader compatible

## 🔧 Build & Deployment

### No Build Step Required for Development
This project uses vanilla JavaScript (ES6) and CSS with no transpilation needed for modern browsers.

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### GitHub Pages Deployment

**Live Site**: https://timelessp.github.io/spaceexplorer/

This project uses a fully automated CI/CD pipeline via GitHub Actions.

**Workflow File**: `.github/workflows/static.yml`

**How it works**:
1. Push to `main` branch triggers workflow
2. **Test Job**: 
   - Installs dependencies
   - Runs all 112 tests (`npm run test:run`)
   - Validates version file (`npm run validate`)
   - Must pass before deployment proceeds
3. **Deploy Job** (only if tests pass):
   - Generates `js/version.js` via `npm run validate`
   - Uploads entire repository as GitHub Pages artifact
   - Deploys to GitHub Pages automatically

**Chain of Custody**: All builds happen within GitHub Actions. Version file is generated and included in the deployment artifact, ensuring full auditability.

**To deploy your own fork**:
1. Push code to your repository's `main` branch
2. GitHub Actions automatically runs tests
3. If all 112 tests pass, site deploys to `https://<your-username>.github.io/spaceexplorer/`
4. Check repository "Settings > Pages" to verify deployment status

**Test Locally Before Pushing**:
```bash
# Install dependencies
npm install

# Run all tests (112 tests must pass)
npm run test:run

# Generate version file
npm run validate

# Start dev server
npm start
```

### Key Points
- ✅ All 112 tests must pass before deployment
- ✅ No manual builds - fully automated in GitHub Actions
- ✅ Version file auto-generated during deploy job
- ✅ Zero console errors on live site
- ✅ Static HTML deployment (no Jekyll or build tools)

## 📚 Learning Resources

See `/skills/` directory for detailed best practices on:
- HTML5 game performance optimization
- Responsive and mobile design
- Game mechanics and patterns
- Input handling systems
- Graphics and rendering
- Audio implementation
- Network and multiplayer features
- Data storage and persistence

## 🎯 Future Enhancements

- [x] ~~Comprehensive test suite~~ (46 tests, 100% passing)
- [x] ~~NPM package setup with version management~~
- [ ] Canvas rendering system
- [ ] Game state management (save/load)
- [ ] Asset loading system
- [ ] Scene/view transitions
- [ ] Particle effects
- [ ] Sound effects and music
- [ ] Additional test coverage (MenuController, ModalManager)
- [ ] E2E tests with Playwright
- [ ] Leaderboard/analytics
- [ ] Multiplayer support

## 📝 License

MIT License - Feel free to use this template for your projects!

## 🤝 Contributing

To extend Space Explorer:

1. **Add new features**: Create modules in appropriate `/js/` subdirectory
2. **Add new styles**: Add to appropriate `/css/` file
3. **Add new pages**: Create templates in `/templates/`
4. **Update assets**: Place in `/assets/`
5. **Follow patterns**: Use EventBus for events, separate concerns

## 📞 Support

For issues or questions, refer to the skills documentation or examine the modular code structure.

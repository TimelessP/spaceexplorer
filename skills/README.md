# HTML Game Development Skills Directory

This directory contains agentic skills for developing high-quality HTML games for both desktop and mobile platforms. Each skill file provides detailed best practices, code examples, and implementation patterns.

## Skills Overview

### 1. **Performance Optimization** (`html-game-performance.md`)
Core performance principles for maintaining smooth gameplay across devices.
- Frame rate management (60 FPS target)
- Memory optimization and garbage collection
- Rendering efficiency
- Asset optimization
- JavaScript performance tips

### 2. **Responsive & Mobile Design** (`responsive-mobile-design.md`)
Techniques for creating games that work seamlessly on all devices.
- Dynamic canvas sizing and aspect ratio handling
- Touch input implementation
- Accelerometer and device orientation
- Virtual joystick controls
- Mobile-specific optimizations

### 3. **Game Mechanics & Design Patterns** (`game-mechanics-patterns.md`)
Architectural patterns and proven approaches for game development.
- Game loop implementation
- Entity Component System (ECS)
- Object pooling for performance
- State machine pattern
- Collision detection algorithms

### 4. **Input Handling** (`input-handling.md`)
Comprehensive input system supporting multiple input methods.
- Keyboard input handling
- Mouse and click detection
- Touch and multi-touch support
- Gamepad/Controller API
- Unified input manager pattern

### 5. **Graphics & Rendering** (`graphics-rendering.md`)
Rendering techniques and optimization strategies.
- Canvas 2D rendering patterns
- Sprite sheets and texture atlases
- Animation systems
- Particle effects
- Camera systems
- WebGL for advanced graphics

### 6. **Audio Implementation** (`audio-implementation.md`)
Sound effects and music integration.
- Web Audio API fundamentals
- HTML5 Audio tag approach
- Sound effect pooling
- 3D positional audio
- Layered music systems

### 7. **Network & Multiplayer** (`network-multiplayer.md`)
Building multiplayer games with real-time synchronization.
- WebSocket communication
- WebRTC peer-to-peer gaming
- Client-side prediction
- Server reconciliation
- Latency compensation

### 8. **Storage & Persistence** (`storage-persistence.md`)
Saving and loading game data.
- LocalStorage for simple data
- IndexedDB for complex data
- Cloud save implementation
- Save validation and checksums
- Autosave functionality

## Getting Started

Each skill file contains:
- **Overview**: High-level explanation of the skill
- **Key Principles**: Core concepts to understand
- **Code Examples**: Ready-to-use implementations
- **Best Practices**: Tips and recommendations
- **Common Patterns**: Reusable architectural approaches

## Skill Usage in Agentic Workflows

These skills are designed to be referenced and applied during game development tasks:

### For AI Code Assistants
Assistants can use these skills to:
- Generate code following best practices
- Suggest optimizations based on specific scenarios
- Implement features using proven patterns
- Debug common game development issues
- Advise on performance and architectural decisions

### For Game Developers
Developers can reference these skills to:
- Learn best practices for specific aspects
- Copy code patterns and adapt them
- Understand architectural decisions
- Implement features correctly
- Optimize existing code

## Code Examples Structure

All code examples follow these patterns:
- **ES6 Classes**: Modern JavaScript with class-based architecture
- **Type Comments**: JSDoc annotations for clarity
- **Error Handling**: Proper try-catch and error management
- **Performance**: Optimized patterns without premature optimization
- **Browser Compatibility**: Works across modern browsers

## Cross-Skill Integration

These skills work together:
- **Performance** + **Rendering** → Optimized visual output
- **Input** + **Game Mechanics** → Responsive controls
- **Mobile Design** + **Performance** → Mobile optimization
- **Network** + **Storage** → Online multiplayer with persistence
- **Audio** + **Game Mechanics** → Complete game experience

## Browser Support

Target modern browsers with these features:
- Canvas API
- Web Audio API
- WebSocket / WebRTC
- localStorage / IndexedDB
- Gamepad API
- Touch Events
- requestAnimationFrame

## Performance Targets

General targets by platform:
- **Desktop**: 60 FPS, <200KB initial load
- **Mobile**: 30-60 FPS, <150KB initial load
- **Low-end Mobile**: 30 FPS, <100KB initial load

## Further Resources

- [MDN Game Development](https://developer.mozilla.org/en-US/docs/Games)
- [Phaser Documentation](https://docs.phaser.io/)
- [Canvas API Reference](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [Game Programming Patterns](https://gameprogrammingpatterns.com/)

## Updates & Contributions

This skills directory should be updated when:
- New best practices emerge
- Browser APIs are deprecated
- Performance optimization techniques improve
- Frameworks become more relevant
- Community feedback indicates improvements needed

---

**Last Updated**: January 2026  
**Version**: 1.0

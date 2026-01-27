# HTML Game Development: Performance Optimization

## Overview
Performance is critical for HTML game development. Games must maintain smooth frame rates (60 FPS target) across both desktop and mobile devices.

## Key Principles

### 1. **Frame Rate Management**
- Target 60 FPS (16.67ms per frame)
- Use `requestAnimationFrame()` for optimal timing
- Implement frame rate monitoring and throttling if needed
- Mobile devices may need 30 FPS fallback

### 2. **Memory Optimization**
- Minimize garbage collection pauses by object pooling
- Reuse game objects instead of creating/destroying
- Profile memory usage regularly
- Limit simultaneous active entities

### 3. **Rendering Performance**
- Use Canvas 2D for 2D games (simpler, faster for many cases)
- Use WebGL for complex 3D scenes or intensive graphics
- Batch draw calls together
- Disable anti-aliasing for pixel-art games: `context.imageSmoothingEnabled = false`
- Use sprite sheets instead of multiple image files

### 4. **Asset Optimization**
- Compress images (PNG for transparency, WebP for modern browsers)
- Use CSS sprites or texture atlases
- Lazy-load assets that aren't immediately needed
- Pre-cache audio files to reduce loading latency

### 5. **JavaScript Optimization**
- Minimize DOM manipulation during gameplay
- Use typed arrays for large data structures
- Avoid frequent string concatenation
- Use efficient collision detection algorithms
- Cache frequently accessed values

## Testing & Profiling
- Use Chrome DevTools Performance tab to identify bottlenecks
- Monitor FPS using `performance.now()`
- Test on actual target devices (especially mobile)
- Use Web Workers for non-rendering computations

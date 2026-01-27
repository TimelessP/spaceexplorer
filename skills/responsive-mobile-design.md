# HTML Game Development: Responsive & Mobile Design

## Overview
Modern games must work seamlessly across desktop, tablet, and mobile platforms with different screen sizes, aspect ratios, and input methods.

## Responsive Canvas Sizing

### Dynamic Sizing Strategy
```javascript
// Set canvas to fill window while maintaining aspect ratio
function resizeCanvas() {
  const canvas = document.getElementById('gameCanvas');
  const width = window.innerWidth;
  const height = window.innerHeight;
  
  const aspectRatio = 16 / 9; // Your target ratio
  
  if (width / height > aspectRatio) {
    canvas.width = height * aspectRatio;
    canvas.height = height;
  } else {
    canvas.width = width;
    canvas.height = width / aspectRatio;
  }
  
  // Center canvas in viewport
  canvas.style.display = 'block';
  canvas.style.margin = 'auto';
}

window.addEventListener('resize', resizeCanvas);
```

## Mobile Input Handling

### Touch Events
- Use `touchstart`, `touchmove`, `touchend` for multi-touch support
- Handle both single and multi-touch gestures
- Account for touch delay (typically 100-300ms)
- Implement visual feedback for touch input

### Accelerometer & Device Orientation
- Use DeviceOrientationEvent for tilt controls
- Request permission in iOS 13+
- Provide fallback keyboard/touch controls

### Virtual Joystick
- Consider on-screen controls for mobile games
- Use overlay buttons for action inputs
- Ensure buttons are appropriately sized (minimum 40x40px)

## Performance Considerations

### Mobile-Specific Optimizations
- Reduce draw distance and entity count on lower-end devices
- Implement LOD (Level of Detail) systems
- Disable non-essential visual effects on mobile
- Monitor battery usage and thermal throttling
- Use lower resolution textures for mobile

### Screen Orientation
- Lock orientation when appropriate
- Handle orientation change gracefully
- Test both portrait and landscape modes
- Use CSS media queries for responsive UI

## Device Detection
```javascript
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry/i.test(navigator.userAgent);
const isTablet = /iPad|Android/.test(navigator.userAgent) && !isMobile;

// Adjust game settings based on device type
if (isMobile) {
  maxEntities = 50;
  enableParticles = false;
} else {
  maxEntities = 200;
  enableParticles = true;
}
```

## Testing Best Practices
- Test on actual devices, not just browser emulation
- Check performance on 2-3 year old devices
- Verify touch input responsiveness
- Test battery impact and heat generation
- Consider network conditions for online games

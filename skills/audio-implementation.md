# HTML Game Development: Audio Implementation

## Overview
Sound effects and music are essential for game atmosphere and feedback. Web Audio API provides powerful audio capabilities.

## Web Audio API Basics

### Audio Context Setup
```javascript
class AudioManager {
  constructor() {
    // Create audio context (resume on first user interaction)
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.sounds = new Map();
    this.music = null;
    
    // Resume audio context on user interaction (required by browsers)
    document.addEventListener('click', () => {
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
    });
  }

  async loadSound(name, url) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      this.sounds.set(name, audioBuffer);
    } catch (error) {
      console.error(`Failed to load sound: ${name}`, error);
    }
  }

  playSound(name, volume = 1.0) {
    const buffer = this.sounds.get(name);
    if (!buffer) {
      console.warn(`Sound not found: ${name}`);
      return;
    }

    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();

    source.buffer = buffer;
    gainNode.gain.value = volume;

    source.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    source.start(0);

    // Don't hold reference to prevent memory issues
    source.onended = () => {
      source.disconnect();
      gainNode.disconnect();
    };
  }
}
```

## Audio Elements (HTML5 Audio Tag)

### Simple Audio Tag Approach
```javascript
class SimpleAudioManager {
  constructor() {
    this.sounds = new Map();
    this.music = null;
  }

  loadSound(name, url) {
    const audio = new Audio(url);
    audio.preload = 'auto';
    this.sounds.set(name, audio);
  }

  playSound(name, volume = 1.0) {
    const audio = this.sounds.get(name);
    if (!audio) {
      console.warn(`Sound not found: ${name}`);
      return;
    }

    const clone = audio.cloneNode();
    clone.volume = volume;
    clone.play().catch(err => console.error('Audio play failed:', err));
  }

  playMusic(url, loop = true) {
    // Stop previous music
    if (this.music) {
      this.music.pause();
    }

    this.music = new Audio(url);
    this.music.loop = loop;
    this.music.volume = 0.5;
    this.music.play();
  }

  stopMusic() {
    if (this.music) {
      this.music.pause();
      this.music.currentTime = 0;
      this.music = null;
    }
  }
}
```

## Sound Effects Management

### Pooled Sound Playback
```javascript
class SoundEffectPool {
  constructor(maxSounds = 32) {
    this.sounds = [];
    this.maxSounds = maxSounds;

    for (let i = 0; i < maxSounds; i++) {
      const audio = new Audio();
      this.sounds.push({
        element: audio,
        inUse: false
      });
    }
  }

  play(src, volume = 1.0) {
    // Find available sound
    let sound = this.sounds.find(s => !s.inUse);
    
    if (!sound) {
      // Stop oldest sound if pool full
      sound = this.sounds[0];
      sound.element.pause();
    }

    sound.element.src = src;
    sound.element.volume = volume;
    sound.element.currentTime = 0;
    sound.inUse = true;

    sound.element.play().catch(err => console.error('Play failed:', err));

    sound.element.onended = () => {
      sound.inUse = false;
    };
  }
}
```

## 3D Positional Audio

```javascript
class Positional3DSound {
  constructor(audioContext) {
    this.audioContext = audioContext;
    this.panner = audioContext.createPanner();
    this.panner.connect(audioContext.destination);
    
    // Configure panning model
    this.panner.panningModel = 'HRTF';
    this.panner.distanceModel = 'inverse';
    this.panner.refDistance = 1;
    this.panner.maxDistance = 10000;
    this.panner.rolloffFactor = 1;
  }

  setPosition(x, y, z) {
    this.panner.setPosition(x, y, z);
  }

  setListenerPosition(x, y, z) {
    this.audioContext.listener.setPosition(x, y, z);
  }

  play(buffer) {
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.panner);
    source.start(0);
    return source;
  }
}
```

## Music & Ambience

### Layered Music System
```javascript
class LayeredMusic {
  constructor() {
    this.layers = new Map();
    this.activeLayers = new Set();
  }

  addLayer(name, audioElement) {
    this.layers.set(name, {
      element: audioElement,
      active: false
    });
  }

  activateLayer(name, fadeInTime = 1) {
    const layer = this.layers.get(name);
    if (!layer || layer.active) return;

    layer.element.volume = 0;
    layer.element.play();
    layer.active = true;
    this.activeLayers.add(name);

    // Fade in
    const step = 0.05 / fadeInTime;
    const interval = setInterval(() => {
      layer.element.volume = Math.min(1, layer.element.volume + step);
      if (layer.element.volume >= 1) clearInterval(interval);
    }, 50);
  }

  deactivateLayer(name, fadeOutTime = 1) {
    const layer = this.layers.get(name);
    if (!layer || !layer.active) return;

    const step = 0.05 / fadeOutTime;
    const interval = setInterval(() => {
      layer.element.volume = Math.max(0, layer.element.volume - step);
      if (layer.element.volume <= 0) {
        layer.element.pause();
        layer.active = false;
        this.activeLayers.delete(name);
        clearInterval(interval);
      }
    }, 50);
  }
}
```

## Best Practices
- Resume AudioContext on first user interaction (browser requirement)
- Pool audio instances to avoid memory leaks
- Provide mute/volume controls
- Use compressed audio formats (MP3, OGG)
- Lazy-load audio files
- Implement audio ducking (lower music when SFX play)
- Test audio latency on target devices
- Provide accessibility options to disable autoplay audio
- Monitor total active audio streams
- Use spatial audio for immersive 3D games

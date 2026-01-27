# HTML Game Development: Network & Multiplayer

## Overview
Building multiplayer games for the web requires understanding networking concepts and choosing appropriate communication protocols.

## WebSocket Communication

### Real-Time Multiplayer with WebSocket
```javascript
class GameNetworkManager {
  constructor(serverUrl) {
    this.socket = new WebSocket(serverUrl);
    this.playerId = null;
    this.remotePlayers = new Map();
    this.messageHandlers = new Map();

    this.setupSocketListeners();
    this.registerDefaultHandlers();
  }

  setupSocketListeners() {
    this.socket.addEventListener('open', () => {
      console.log('Connected to server');
      this.emit('ready');
    });

    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      const handler = this.messageHandlers.get(message.type);
      if (handler) {
        handler(message.payload);
      }
    });

    this.socket.addEventListener('close', () => {
      console.log('Disconnected from server');
      this.remotePlayers.clear();
    });

    this.socket.addEventListener('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  registerDefaultHandlers() {
    this.on('playerId', (id) => {
      this.playerId = id;
    });

    this.on('playerJoined', (data) => {
      this.remotePlayers.set(data.id, {
        id: data.id,
        x: data.x,
        y: data.y,
        rotation: data.rotation
      });
    });

    this.on('playerMoved', (data) => {
      const player = this.remotePlayers.get(data.id);
      if (player) {
        player.x = data.x;
        player.y = data.y;
        player.rotation = data.rotation;
      }
    });

    this.on('playerLeft', (data) => {
      this.remotePlayers.delete(data.id);
    });
  }

  on(messageType, handler) {
    this.messageHandlers.set(messageType, handler);
  }

  emit(messageType, payload = {}) {
    const message = {
      type: messageType,
      payload: payload
    };
    this.socket.send(JSON.stringify(message));
  }

  sendPlayerState(x, y, rotation) {
    this.emit('playerState', {
      x: Math.round(x),
      y: Math.round(y),
      rotation: rotation
    });
  }

  getRemotePlayers() {
    return Array.from(this.remotePlayers.values());
  }

  isConnected() {
    return this.socket.readyState === WebSocket.OPEN;
  }
}
```

## WebRTC for Peer-to-Peer Gaming

```javascript
class P2PGameConnection {
  constructor(signalingServerUrl) {
    this.signalingSocket = new WebSocket(signalingServerUrl);
    this.peerConnections = new Map();
    this.dataChannels = new Map();
    this.localStream = null;

    this.peerConfig = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };
  }

  async createPeerConnection(peerId) {
    const peerConnection = new RTCPeerConnection(this.peerConfig);

    // Create data channel for game state
    const dataChannel = peerConnection.createDataChannel('gameState');
    this.setupDataChannel(peerId, dataChannel);

    // Handle remote data channels
    peerConnection.ondatachannel = (event) => {
      this.setupDataChannel(peerId, event.channel);
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.signalingSocket.send(JSON.stringify({
          type: 'ice-candidate',
          candidate: event.candidate,
          peerId: peerId
        }));
      }
    };

    this.peerConnections.set(peerId, peerConnection);
    return peerConnection;
  }

  setupDataChannel(peerId, dataChannel) {
    dataChannel.onopen = () => {
      console.log(`Data channel open with ${peerId}`);
    };

    dataChannel.onmessage = (event) => {
      const message = JSON.parse(event.data);
      // Handle incoming game state
      console.log(`Received from ${peerId}:`, message);
    };

    dataChannel.onclose = () => {
      console.log(`Data channel closed with ${peerId}`);
    };

    this.dataChannels.set(peerId, dataChannel);
  }

  sendGameState(peerId, state) {
    const channel = this.dataChannels.get(peerId);
    if (channel && channel.readyState === 'open') {
      channel.send(JSON.stringify(state));
    }
  }

  broadcastGameState(state) {
    for (let [peerId, channel] of this.dataChannels) {
      if (channel.readyState === 'open') {
        channel.send(JSON.stringify(state));
      }
    }
  }
}
```

## State Synchronization

### Client-Side Prediction & Server Reconciliation
```javascript
class NetworkPlayer {
  constructor(id) {
    this.id = id;
    this.serverState = { x: 0, y: 0, rotation: 0 };
    this.clientState = { x: 0, y: 0, rotation: 0 };
    this.lastUpdateTime = 0;
    this.inputSequence = 0;
  }

  applyInput(input) {
    // Simulate input locally (client-side prediction)
    this.clientState.x += input.vx * 0.016;
    this.clientState.y += input.vy * 0.016;
  }

  receiveServerUpdate(state, timestamp) {
    const timeSinceUpdate = Date.now() - timestamp;
    
    // Interpolate between server state and predicted state
    const interpolation = Math.min(timeSinceUpdate / 100, 1);
    
    this.serverState = state;
    this.lastUpdateTime = Date.now();

    return {
      x: this.serverState.x + (this.clientState.x - this.serverState.x) * interpolation,
      y: this.serverState.y + (this.clientState.y - this.serverState.y) * interpolation
    };
  }

  reconcile(serverState) {
    // If large discrepancy, snap to server state
    const dx = this.clientState.x - serverState.x;
    const dy = this.clientState.y - serverState.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 50) {
      // Large discrepancy, snap to server
      this.clientState = { ...serverState };
    } else {
      // Small discrepancy, smoothly correct
      this.clientState.x += (serverState.x - this.clientState.x) * 0.1;
      this.clientState.y += (serverState.y - this.clientState.y) * 0.1;
    }
  }
}
```

## Latency Handling

```javascript
class LatencyCompensation {
  constructor() {
    this.latency = 0;
    this.latencyHistory = [];
    this.maxHistorySize = 10;
  }

  measureLatency(sendTime, receiveTime) {
    const roundTripTime = receiveTime - sendTime;
    this.latency = roundTripTime / 2; // One-way latency

    this.latencyHistory.push(this.latency);
    if (this.latencyHistory.length > this.maxHistorySize) {
      this.latencyHistory.shift();
    }
  }

  getAverageLatency() {
    if (this.latencyHistory.length === 0) return 0;
    return this.latencyHistory.reduce((a, b) => a + b) / this.latencyHistory.length;
  }

  // Extrapolate position based on velocity and latency
  extrapolatePosition(entity, latency) {
    const timeOffsetMs = latency;
    const timeOffsetSecs = timeOffsetMs / 1000;

    return {
      x: entity.x + entity.vx * timeOffsetSecs,
      y: entity.y + entity.vy * timeOffsetSecs
    };
  }
}
```

## Best Practices
- Implement client-side prediction for responsive controls
- Use server authority for authoritative game logic
- Compress network messages to reduce bandwidth
- Implement proper connection state management
- Handle packet loss gracefully with retransmission
- Throttle network updates (20-30 updates per second typical)
- Implement lag compensation and extrapolation
- Monitor network latency and adapt update frequency
- Validate all client actions on server
- Implement session persistence for reconnection

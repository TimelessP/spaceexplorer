# HTML Game Development: Storage & Persistence

## Overview
Saving game progress, settings, and achievements across sessions using browser storage APIs.

## LocalStorage for Simple Data

### Game Settings & Progress
```javascript
class GameStorage {
  constructor(namespace = 'game') {
    this.namespace = namespace;
  }

  setItem(key, value) {
    const fullKey = `${this.namespace}_${key}`;
    try {
      localStorage.setItem(fullKey, JSON.stringify(value));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn('LocalStorage quota exceeded');
      }
    }
  }

  getItem(key, defaultValue = null) {
    const fullKey = `${this.namespace}_${key}`;
    try {
      const value = localStorage.getItem(fullKey);
      return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return defaultValue;
    }
  }

  removeItem(key) {
    const fullKey = `${this.namespace}_${key}`;
    localStorage.removeItem(fullKey);
  }

  clear() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(`${this.namespace}_`)) {
        localStorage.removeItem(key);
      }
    });
  }

  getAllItems() {
    const items = {};
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(`${this.namespace}_`)) {
        const itemKey = key.replace(`${this.namespace}_`, '');
        items[itemKey] = this.getItem(itemKey);
      }
    });
    return items;
  }
}

// Usage
const storage = new GameStorage('spaceExplorer');

// Save game state
storage.setItem('playerStats', {
  level: 10,
  score: 5000,
  lastPlayedAt: Date.now()
});

// Load game state
const stats = storage.getItem('playerStats', {
  level: 1,
  score: 0,
  lastPlayedAt: null
});
```

## IndexedDB for Large Data

### Complex Game Data Storage
```javascript
class GameDatabase {
  constructor(dbName = 'gameDB', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
  }

  async initialize() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create object stores
        if (!db.objectStoreNames.contains('saves')) {
          const saveStore = db.createObjectStore('saves', {
            keyPath: 'id',
            autoIncrement: true
          });
          saveStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('achievements')) {
          const achieveStore = db.createObjectStore('achievements', {
            keyPath: 'id'
          });
          achieveStore.createIndex('unlocked', 'unlocked', { unique: false });
        }
      };
    });
  }

  async saveGame(gameState) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['saves'], 'readwrite');
      const store = transaction.objectStore('saves');

      const saveData = {
        ...gameState,
        timestamp: Date.now()
      };

      const request = store.add(saveData);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async loadGame(saveId) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['saves'], 'readonly');
      const store = transaction.objectStore('saves');
      const request = store.get(saveId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async getAllSaves() {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['saves'], 'readonly');
      const store = transaction.objectStore('saves');
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async deleteGame(saveId) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['saves'], 'readwrite');
      const store = transaction.objectStore('saves');
      const request = store.delete(saveId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async unlockAchievement(achievementId, name, description) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['achievements'], 'readwrite');
      const store = transaction.objectStore('achievements');

      const achievement = {
        id: achievementId,
        name: name,
        description: description,
        unlocked: true,
        unlockedAt: Date.now()
      };

      const request = store.put(achievement);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getAchievements(unlockedOnly = false) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['achievements'], 'readonly');
      const store = transaction.objectStore('achievements');

      let request;
      if (unlockedOnly) {
        const index = store.index('unlocked');
        request = index.getAll(true);
      } else {
        request = store.getAll();
      }

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }
}

// Usage
const db = new GameDatabase('spaceExplorer', 1);

await db.initialize();

// Save game state
await db.saveGame({
  playerPos: { x: 100, y: 200 },
  inventory: ['sword', 'shield'],
  health: 100,
  level: 5
});

// Get all saves
const saves = await db.getAllSaves();
console.log('Available saves:', saves);

// Unlock achievement
await db.unlockAchievement('first-boss', 'First Boss Defeated', 'Defeat the first boss');
```

## Cloud Save with Server

```javascript
class CloudGameStorage {
  constructor(apiUrl, userId) {
    this.apiUrl = apiUrl;
    this.userId = userId;
  }

  async uploadSave(gameState) {
    try {
      const response = await fetch(`${this.apiUrl}/saves`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.userId}`
        },
        body: JSON.stringify({
          data: gameState,
          timestamp: Date.now(),
          version: 1
        })
      });

      if (!response.ok) throw new Error('Upload failed');
      return await response.json();
    } catch (error) {
      console.error('Failed to upload save:', error);
      throw error;
    }
  }

  async downloadSave(saveId) {
    try {
      const response = await fetch(`${this.apiUrl}/saves/${saveId}`, {
        headers: {
          'Authorization': `Bearer ${this.userId}`
        }
      });

      if (!response.ok) throw new Error('Download failed');
      return await response.json();
    } catch (error) {
      console.error('Failed to download save:', error);
      throw error;
    }
  }

  async listSaves() {
    try {
      const response = await fetch(`${this.apiUrl}/saves`, {
        headers: {
          'Authorization': `Bearer ${this.userId}`
        }
      });

      if (!response.ok) throw new Error('List failed');
      return await response.json();
    } catch (error) {
      console.error('Failed to list saves:', error);
      return [];
    }
  }

  async syncToCloud(localSave) {
    // Upload and sync with server
    const cloudSave = await this.uploadSave(localSave);
    return cloudSave;
  }

  async syncFromCloud(saveId) {
    // Download and sync from server
    const cloudSave = await this.downloadSave(saveId);
    return cloudSave.data;
  }
}
```

## Best Practices
- Always validate data before saving
- Implement compression for large saves
- Add checksums to detect corrupted saves
- Support multiple save slots
- Provide save/load feedback to player
- Handle storage quota exceeded gracefully
- Implement autosave functionality
- Support cloud sync for cross-device play
- Encrypt sensitive save data if needed
- Test save/load on various devices and browsers

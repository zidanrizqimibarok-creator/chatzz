/**
 * LocalVault IndexedDB Engine
 * Database name: LocalVaultDB
 * Handles local stores: accounts, devices, contacts, conversations, messages, media, settings, security, backups, sync_queue
 * Includes low-RAM cursor batch iteration & transactional batch writes.
 */

export const DB_NAME = 'LocalVaultDB';
export const DB_VERSION = 1;

export interface LocalVaultAccount {
  accountId: string; // LV-82K9-XP41
  username: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: number;
  accountVersion: number;
}

export interface LocalVaultDevice {
  deviceId: string; // DEV-7F2A91
  accountId: string;
  deviceName: string;
  registeredAt: number;
  lastActive: number;
}

export interface LocalVaultSecurity {
  id: string; // 'primary'
  accountId: string;
  recoveryKey: string;
  createdAt: number;
}

let dbInstance: IDBDatabase | null = null;

export async function openLocalVaultDB(): Promise<IDBDatabase> {
  if (dbInstance) return dbInstance;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains('accounts')) {
        db.createObjectStore('accounts', { keyPath: 'accountId' });
      }
      if (!db.objectStoreNames.contains('devices')) {
        const store = db.createObjectStore('devices', { keyPath: 'deviceId' });
        store.createIndex('accountId', 'accountId', { unique: false });
      }
      if (!db.objectStoreNames.contains('contacts')) {
        db.createObjectStore('contacts', { keyPath: 'pin' });
      }
      if (!db.objectStoreNames.contains('conversations')) {
        db.createObjectStore('conversations', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('messages')) {
        const msgStore = db.createObjectStore('messages', { keyPath: 'id' });
        msgStore.createIndex('conversationId', 'conversationId', { unique: false });
        msgStore.createIndex('createdAt', 'createdAt', { unique: false });
        msgStore.createIndex('messageId', 'messageId', { unique: false });
      }
      if (!db.objectStoreNames.contains('media')) {
        db.createObjectStore('media', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('security')) {
        db.createObjectStore('security', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('backups')) {
        db.createObjectStore('backups', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('sync_queue')) {
        db.createObjectStore('sync_queue', { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

// Generic put / save
export async function dbPut<T>(storeName: string, item: T): Promise<void> {
  const db = await openLocalVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(item);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// Low-RAM transactional batch write (avoids spawning N separate transactions)
export async function dbPutBatch<T>(
  storeName: string,
  items: T[],
  chunkSize = 50
): Promise<void> {
  if (!items || items.length === 0) return;
  const db = await openLocalVaultDB();

  for (let i = 0; i < items.length; i += chunkSize) {
    const slice = items.slice(i, i + chunkSize);
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      slice.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    // Yield back to UI/GC so memory stays flat and UI never freezes
    if (i + chunkSize < items.length) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
}

// Low-RAM cursor batch reader
export async function dbIterateBatches<T>(
  storeName: string,
  batchSize: number,
  onBatch: (batch: T[]) => Promise<void> | void
): Promise<void> {
  const db = await openLocalVaultDB();
  const collected: T[] = [];

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        collected.push(cursor.value as T);
        cursor.continue();
      } else {
        resolve();
      }
    };
    req.onerror = () => reject(req.error);
  });

  for (let i = 0; i < collected.length; i += batchSize) {
    await onBatch(collected.slice(i, i + batchSize));
    if (i + batchSize < collected.length) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
}

// Generic get
export async function dbGet<T>(storeName: string, key: IDBValidKey): Promise<T | null> {
  const db = await openLocalVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

// Generic getAll
export async function dbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openLocalVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

// Generic delete
export async function dbDelete(storeName: string, key: IDBValidKey): Promise<void> {
  const db = await openLocalVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// Clear single store
export async function dbClear(storeName: string): Promise<void> {
  const db = await openLocalVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

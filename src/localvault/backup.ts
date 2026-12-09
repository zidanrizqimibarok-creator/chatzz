/**
 * LocalVault Backup Engine
 * - Automatic incremental change tracking in sync_queue & backups
 * - Encrypted file backup export & restore via AES-256-GCM
 */

import {
  dbGetAll,
  dbPut,
  dbClear,
  LocalVaultAccount,
  LocalVaultDevice,
} from './database';
import { encryptData, decryptData, generateDeviceId, EncryptedDataPackage } from './crypto';

export interface VaultBackupSnapshot {
  version: number;
  exportedAt: number;
  accountId: string;
  account: LocalVaultAccount;
  devices: LocalVaultDevice[];
  contacts: any[];
  conversations: any[];
  messages: any[];
  settings: any[];
}

export interface EncryptedVaultFile {
  app: 'LocalVault';
  fileType: 'encrypted-backup';
  version: 1;
  accountId: string;
  exportedAt: number;
  payload: EncryptedDataPackage;
}

/**
 * Record an incremental change in LocalVault
 */
export async function trackVaultChange(entity: string, action: 'create' | 'update' | 'delete', entityId: string): Promise<void> {
  try {
    await dbPut('sync_queue', {
      entity,
      action,
      entityId,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.warn('[LocalVault] Failed to track change:', err);
  }
}

/**
 * Create an Encrypted Local Backup (.vault file)
 */
export async function exportEncryptedBackup(password: string): Promise<string> {
  const accounts = await dbGetAll<LocalVaultAccount>('accounts');
  if (accounts.length === 0) throw new Error('Tidak ada akun yang ditemukan untuk dicadangkan.');

  const account = accounts[0];
  const devices = await dbGetAll<LocalVaultDevice>('devices');
  const contacts = await dbGetAll<any>('contacts');
  const conversations = await dbGetAll<any>('conversations');
  const messages = await dbGetAll<any>('messages');
  const settings = await dbGetAll<any>('settings');

  const snapshot: VaultBackupSnapshot = {
    version: 1,
    exportedAt: Date.now(),
    accountId: account.accountId,
    account,
    devices,
    contacts,
    conversations,
    messages,
    settings,
  };

  // Encrypt with user's password using AES-256-GCM
  const encryptedPayload = await encryptData(snapshot, password);

  const vaultFile: EncryptedVaultFile = {
    app: 'LocalVault',
    fileType: 'encrypted-backup',
    version: 1,
    accountId: account.accountId,
    exportedAt: Date.now(),
    payload: encryptedPayload,
  };

  const fileJson = JSON.stringify(vaultFile, null, 2);

  // Trigger browser download
  const blob = new Blob([fileJson], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `LocalVault_${account.accountId}_${new Date().toISOString().slice(0, 10)}.vault`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  // Record in backups store
  await dbPut('backups', {
    id: `snap_${Date.now()}`,
    accountId: account.accountId,
    createdAt: Date.now(),
    messageCount: messages.length,
    contactCount: contacts.length,
  });

  return vaultFile.accountId;
}

/**
 * Restore from an Encrypted Backup file
 */
export async function restoreEncryptedBackup(fileContent: string, password: string): Promise<VaultBackupSnapshot> {
  let parsedFile: EncryptedVaultFile;
  try {
    parsedFile = JSON.parse(fileContent);
  } catch {
    throw new Error('Berkas cadangan tidak valid (bukan JSON terenkripsi).');
  }

  if (parsedFile.app !== 'LocalVault' || !parsedFile.payload) {
    throw new Error('Format berkas cadangan tidak cocok dengan LocalVault.');
  }

  // Decrypt payload with AES-256-GCM
  let snapshot: VaultBackupSnapshot;
  try {
    snapshot = await decryptData<VaultBackupSnapshot>(parsedFile.payload, password);
  } catch {
    throw new Error('Gagal mendekripsi cadangan. Kata sandi salah atau berkas rusak.');
  }

  if (!snapshot.account || !snapshot.accountId) {
    throw new Error('Data akun dalam cadangan tidak lengkap.');
  }

  // Restore into IndexedDB (strictly 1 account per device)
  await dbClear('accounts');
  await dbClear('devices');
  await dbPut('accounts', snapshot.account);

  const now = Date.now();
  const deviceRecord: LocalVaultDevice =
    snapshot.devices && snapshot.devices.length > 0
      ? { ...snapshot.devices[0], accountId: snapshot.account.accountId, lastActive: now }
      : {
          deviceId: generateDeviceId(),
          accountId: snapshot.account.accountId,
          deviceName: typeof navigator !== 'undefined' && navigator.userAgent.includes('Mobile') ? 'Smartphone' : 'PC Browser',
          registeredAt: now,
          lastActive: now,
        };
  await dbPut('devices', deviceRecord);

  await dbClear('contacts');
  if (snapshot.contacts && snapshot.contacts.length > 0) {
    for (const c of snapshot.contacts) {
      await dbPut('contacts', c);
    }
  }

  await dbClear('messages');
  if (snapshot.messages && snapshot.messages.length > 0) {
    for (const m of snapshot.messages) {
      await dbPut('messages', m);
    }
  }

  if (snapshot.settings && snapshot.settings.length > 0) {
    for (const s of snapshot.settings) {
      await dbPut('settings', s);
    }
  }

  try {
    localStorage.removeItem('chatzz_user_contacts');
    const staleKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('chatzz_msg_')) staleKeys.push(k);
    }
    staleKeys.forEach((k) => localStorage.removeItem(k));
  } catch {}

  sessionStorage.setItem(
    'localvault_active_session',
    JSON.stringify({
      accountId: snapshot.account.accountId,
      username: snapshot.account.username,
      deviceId: deviceRecord.deviceId,
      deviceName: deviceRecord.deviceName,
      unlockedAt: now,
    })
  );

  return snapshot;
}

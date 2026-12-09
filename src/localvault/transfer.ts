/**
 * LocalVault Account Transfer Engine (ID Code + QR Code)
 * 
 * PENTING:
 * - ID Nomor Kontak (Account ID, misal: LV-82K9-XP41) bersifat PERMANEN untuk chatting & kontak.
 * - ID Sesi Perpindahan Akun (Transfer ID, misal: TRF-8392-1094) bersifat SEMENTARA (10 menit)
 *   dan hanya digunakan saat proses migrasi antar-HP!
 */

import {
  dbGetAll,
  dbPut,
  dbClear,
  LocalVaultAccount,
  LocalVaultDevice,
} from './database';
import {
  generateTransferId,
  generateDeviceId,
  encryptData,
  decryptData,
  EncryptedDataPackage,
} from './crypto';
import { VaultBackupSnapshot } from './backup';

export interface TransferPackage {
  transferVersion: 1;
  accountId: string; // ID Kontak Permanen: LV-XXXX-XXXX
  transferId: string; // ID Sesi Transfer Sementara: TRF-XXXX-XXXX
  expiresAt: number; // Kadaluarsa dalam 10 menit
  encryption: 'AES-GCM';
  encryptedData: EncryptedDataPackage;
}

/**
 * Buat Sesi Transfer Akun pada HP Lama
 * Menghasilkan Transfer ID sementara dan paket QR terenkripsi
 */
export async function createTransferSession(password: string): Promise<{
  transferId: string; // TRF-XXXX-XXXX
  accountId: string; // LV-XXXX-XXXX
  expiresAt: number;
  qrPayload: string;
}> {
  const accounts = await dbGetAll<LocalVaultAccount>('accounts');
  if (accounts.length === 0) throw new Error('Tidak ada akun aktif di perangkat ini.');

  const account = accounts[0];
  const contacts = await dbGetAll<any>('contacts');
  const conversations = await dbGetAll<any>('conversations');
  const messages = await dbGetAll<any>('messages');
  const settings = await dbGetAll<any>('settings');

  const snapshot: VaultBackupSnapshot = {
    version: 1,
    exportedAt: Date.now(),
    accountId: account.accountId,
    account,
    devices: [],
    contacts,
    conversations,
    messages,
    settings,
  };

  // Encrypt with password via AES-256-GCM
  const encryptedData = await encryptData(snapshot, password);
  const transferId = generateTransferId(); // TRF-XXXX-XXXX
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 menit

  const pkg: TransferPackage = {
    transferVersion: 1,
    accountId: account.accountId,
    transferId,
    expiresAt,
    encryption: 'AES-GCM',
    encryptedData,
  };

  const qrPayload = JSON.stringify(pkg);

  return {
    transferId,
    accountId: account.accountId,
    expiresAt,
    qrPayload,
  };
}

/**
 * Impor & Pulihkan Akun pada HP Baru via QR Code / Kode Transfer
 */
export async function importTransferSession(
  packageJson: string,
  password: string,
  newDeviceName = 'Perangkat Baru'
): Promise<{
  account: LocalVaultAccount;
  newDevice: LocalVaultDevice;
}> {
  let pkg: TransferPackage;
  try {
    pkg = JSON.parse(packageJson);
  } catch {
    throw new Error('Kode transfer tidak valid. Pastikan Anda memindai QR resmi LocalVault.');
  }

  if (pkg.transferVersion !== 1 || !pkg.transferId || !pkg.encryptedData) {
    throw new Error('Format sesi transfer tidak sesuai dengan LocalVault.');
  }

  // Periksa masa berlaku sesi transfer (10 menit)
  if (Date.now() > pkg.expiresAt) {
    throw new Error('Sesi transfer telah kadaluarsa (>10 menit). Silakan buat sesi baru di HP lama.');
  }

  // Dekripsi data menggunakan kata sandi akun
  let snapshot: VaultBackupSnapshot;
  try {
    snapshot = await decryptData<VaultBackupSnapshot>(pkg.encryptedData, password);
  } catch {
    throw new Error('Kata sandi salah atau paket transfer rusak.');
  }

  if (!snapshot.account || snapshot.accountId !== pkg.accountId) {
    throw new Error('Verifikasi data akun gagal.');
  }

  // 1. Simpan akun tunggal (Account ID tetap sama: LV-XXXX-XXXX)
  await dbClear('accounts');
  await dbClear('devices');
  await dbPut('accounts', snapshot.account);

  // 2. Buat Device ID baru untuk HP baru (DEV-XXXXXX)
  const newDeviceId = generateDeviceId();
  const now = Date.now();
  const newDevice: LocalVaultDevice = {
    deviceId: newDeviceId,
    accountId: snapshot.account.accountId,
    deviceName: newDeviceName,
    registeredAt: now,
    lastActive: now,
  };
  await dbPut('devices', newDevice);

  // 3. Impor kontak (selalu bersihkan sisa data lama)
  await dbClear('contacts');
  if (snapshot.contacts && snapshot.contacts.length > 0) {
    for (const c of snapshot.contacts) {
      await dbPut('contacts', c);
    }
  }

  // 4. Impor pesan & percakapan (selalu bersihkan sisa data lama)
  await dbClear('messages');
  if (snapshot.messages && snapshot.messages.length > 0) {
    for (const m of snapshot.messages) {
      await dbPut('messages', m);
    }
  }

  // 5. Bersihkan cache pesan lokal lama agar sinkron dengan data transfer
  try {
    localStorage.removeItem('chatzz_user_contacts');
    const staleKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('chatzz_msg_')) staleKeys.push(k);
    }
    staleKeys.forEach((k) => localStorage.removeItem(k));
  } catch {}

  // 6. Impor pengaturan
  if (snapshot.settings && snapshot.settings.length > 0) {
    for (const s of snapshot.settings) {
      await dbPut('settings', s);
    }
  }

  // Simpan sesi aktif baru
  sessionStorage.setItem(
    'localvault_active_session',
    JSON.stringify({
      accountId: snapshot.account.accountId,
      username: snapshot.account.username,
      deviceId: newDeviceId,
      deviceName: newDeviceName,
      unlockedAt: now,
    })
  );

  return { account: snapshot.account, newDevice };
}

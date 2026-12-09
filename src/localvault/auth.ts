/**
 * LocalVault Auth Engine (Strict Single-Account Mode)
 * - Strictly 1 bound account per device/browser
 * - PBKDF2 password hashing & verification
 * - Brute-force lockout protection (5 failed attempts -> 30s lock)
 */

import {
  LocalVaultAccount,
  LocalVaultDevice,
  LocalVaultSecurity,
  dbGet,
  dbPut,
  dbGetAll,
} from './database';
import {
  generateAccountId,
  generateDeviceId,
  generateSalt,
  generateRecoveryKey,
  hashPassword,
  verifyPassword,
} from './crypto';

export interface LocalVaultSession {
  accountId: string;
  username: string;
  deviceId: string;
  deviceName: string;
  unlockedAt: number;
}

const SESSION_STORAGE_KEY = 'localvault_active_session';
const FAIL_COUNT_KEY = 'lumo_lv_fail_count';
const LOCK_UNTIL_KEY = 'lumo_lv_lock_until';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 30 * 1000;

export function getLoginLockRemainingSeconds(): number {
  try {
    const lockUntil = Number(localStorage.getItem(LOCK_UNTIL_KEY) || '0');
    if (!lockUntil) return 0;
    const diff = lockUntil - Date.now();
    if (diff <= 0) {
      localStorage.removeItem(LOCK_UNTIL_KEY);
      localStorage.removeItem(FAIL_COUNT_KEY);
      return 0;
    }
    return Math.ceil(diff / 1000);
  } catch {
    return 0;
  }
}

export function validateStrictPassword(password: string): string | null {
  if (password.length < 6) {
    return 'Kata sandi wajib minimal 6 karakter.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Kata sandi harus mengandung kombinasi huruf dan angka demi keamanan.';
  }
  return null;
}

/**
 * Sign up a new local account (Strictly 1 account allowed per device)
 */
export async function signUp(username: string, password: string, deviceName = 'Browser Device'): Promise<{
  account: LocalVaultAccount;
  device: LocalVaultDevice;
  recoveryKey: string;
  session: LocalVaultSession;
}> {
  const existing = await getExistingAccount();
  if (existing) {
    throw new Error(
      `Perangkat ini sudah terikat dengan akun ${existing.accountId}. Satu perangkat hanya boleh memiliki satu akun.`
    );
  }

  const trimmedUser = username.trim();
  if (!trimmedUser || trimmedUser.length < 3) {
    throw new Error('Username minimal 3 karakter.');
  }

  const pwdError = validateStrictPassword(password);
  if (pwdError) throw new Error(pwdError);

  const accountId = generateAccountId();
  const deviceId = generateDeviceId();
  const salt = generateSalt(16);
  const passwordHash = await hashPassword(password, salt);
  const recoveryKey = generateRecoveryKey();
  const now = Date.now();

  const account: LocalVaultAccount = {
    accountId,
    username: trimmedUser,
    passwordHash,
    passwordSalt: salt,
    createdAt: now,
    accountVersion: 1,
  };

  const device: LocalVaultDevice = {
    deviceId,
    accountId,
    deviceName,
    registeredAt: now,
    lastActive: now,
  };

  const security: LocalVaultSecurity = {
    id: 'primary',
    accountId,
    recoveryKey,
    createdAt: now,
  };

  await dbPut('accounts', account);
  await dbPut('devices', device);
  await dbPut('security', security);

  const session: LocalVaultSession = {
    accountId,
    username: trimmedUser,
    deviceId,
    deviceName,
    unlockedAt: now,
  };

  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));

  return { account, device, recoveryKey, session };
}

/**
 * Login with bound Account ID or Username + Password (with brute-force lockout)
 */
export async function login(accountIdOrUsername: string, password: string): Promise<LocalVaultSession> {
  const remainingLock = getLoginLockRemainingSeconds();
  if (remainingLock > 0) {
    throw new Error(`Terlalu banyak percobaan gagal. Coba lagi dalam ${remainingLock} detik.`);
  }

  const query = accountIdOrUsername.trim().toUpperCase();
  if (!query) throw new Error('Masukkan ID Akun atau Username Anda.');

  const allAccounts = await dbGetAll<LocalVaultAccount>('accounts');
  if (allAccounts.length === 0) {
    throw new Error('Belum ada akun terdaftar pada perangkat ini.');
  }

  // Strictly bind to the single primary account on device
  const primaryAccount = allAccounts[0];
  if (
    primaryAccount.accountId.toUpperCase() !== query &&
    primaryAccount.username.toUpperCase() !== query
  ) {
    throw new Error('ID Akun tidak sesuai dengan akun tunggal yang terikat di perangkat ini.');
  }

  // Verify PBKDF2 password
  const isMatch = await verifyPassword(password, primaryAccount.passwordSalt, primaryAccount.passwordHash);
  if (!isMatch) {
    const prevFails = Number(localStorage.getItem(FAIL_COUNT_KEY) || '0') + 1;
    localStorage.setItem(FAIL_COUNT_KEY, String(prevFails));

    if (prevFails >= MAX_LOGIN_ATTEMPTS) {
      const lockUntil = Date.now() + LOCK_DURATION_MS;
      localStorage.setItem(LOCK_UNTIL_KEY, String(lockUntil));
      throw new Error('Kata sandi salah 5x. Akses dikunci selama 30 detik.');
    }

    const left = MAX_LOGIN_ATTEMPTS - prevFails;
    throw new Error(`Kata sandi salah. Sisa percobaan: ${left}x.`);
  }

  // Reset failed attempts on success
  localStorage.removeItem(FAIL_COUNT_KEY);
  localStorage.removeItem(LOCK_UNTIL_KEY);

  // Fetch or create Device ID for this browser
  const devices = await dbGetAll<LocalVaultDevice>('devices');
  let currentDevice = devices.find((d) => d.accountId === primaryAccount.accountId);

  const now = Date.now();
  if (!currentDevice) {
    currentDevice = {
      deviceId: generateDeviceId(),
      accountId: primaryAccount.accountId,
      deviceName: navigator.userAgent.includes('Mobile') ? 'Smartphone' : 'PC Browser',
      registeredAt: now,
      lastActive: now,
    };
  } else {
    currentDevice.lastActive = now;
  }

  await dbPut('devices', currentDevice);

  const session: LocalVaultSession = {
    accountId: primaryAccount.accountId,
    username: primaryAccount.username,
    deviceId: currentDevice.deviceId,
    deviceName: currentDevice.deviceName,
    unlockedAt: now,
  };

  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  return session;
}

/**
 * Check if the single bound account is registered in LocalVaultDB
 */
export async function getExistingAccount(): Promise<LocalVaultAccount | null> {
  const all = await dbGetAll<LocalVaultAccount>('accounts');
  return all.length > 0 ? all[0] : null;
}

/**
 * Get current active session
 */
export function getCurrentSession(): LocalVaultSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Logout / lock local session
 */
export function logout(): void {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

/**
 * Get Master Recovery Key
 */
export async function getRecoveryKey(): Promise<string | null> {
  const sec = await dbGet<LocalVaultSecurity>('security', 'primary');
  return sec?.recoveryKey || null;
}

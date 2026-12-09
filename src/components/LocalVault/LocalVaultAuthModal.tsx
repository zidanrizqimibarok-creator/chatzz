import React, { useState, useEffect } from 'react';
import {
  signUp,
  login,
  LocalVaultSession,
  getLoginLockRemainingSeconds,
  validateStrictPassword,
} from '../../localvault/auth';
import { LocalVaultAccount } from '../../localvault/database';
import { LumoLogo } from '../LumoLogo';

interface Props {
  isOpen: boolean;
  existingAccount: LocalVaultAccount | null;
  onAuthSuccess: (session: LocalVaultSession) => void;
  onOpenTransferModal: () => void;
  onOpenBackupModal: () => void;
}

export const LocalVaultAuthModal: React.FC<Props> = ({
  isOpen,
  existingAccount,
  onAuthSuccess,
  onOpenTransferModal,
  onOpenBackupModal,
}) => {
  const [isLoginMode, setIsLoginMode] = useState<boolean>(!!existingAccount);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deviceName, setDeviceName] = useState(() => {
    if (typeof navigator !== 'undefined' && navigator.userAgent.includes('Mobile')) {
      return 'Smartphone';
    }
    return 'PC Browser';
  });

  const [lockSeconds, setLockSeconds] = useState<number>(() => getLoginLockRemainingSeconds());
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [createdInfo, setCreatedInfo] = useState<{
    accountId: string;
    recoveryKey: string;
    session: LocalVaultSession;
  } | null>(null);

  useEffect(() => {
    if (existingAccount) {
      setIsLoginMode(true);
    }
  }, [existingAccount]);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      const left = getLoginLockRemainingSeconds();
      setLockSeconds(left);
      if (left <= 0) {
        setErrorMsg('');
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  if (!isOpen) return null;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (existingAccount) {
      setErrorMsg('Perangkat ini sudah terikat dengan 1 akun.');
      setIsLoginMode(true);
      return;
    }

    if (!username.trim() || username.trim().length < 3) {
      setErrorMsg('Username minimal 3 karakter.');
      return;
    }

    const pwdErr = validateStrictPassword(password);
    if (pwdErr) {
      setErrorMsg(pwdErr);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await signUp(username, password, deviceName);
      setCreatedInfo({
        accountId: res.account.accountId,
        recoveryKey: res.recoveryKey,
        session: res.session,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mendaftarkan akun.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const currentLock = getLoginLockRemainingSeconds();
    if (currentLock > 0) {
      setLockSeconds(currentLock);
      setErrorMsg(`Terlalu banyak percobaan gagal. Tunggu ${currentLock} detik.`);
      return;
    }

    if (!password) {
      setErrorMsg('Masukkan kata sandi akun.');
      return;
    }

    const accountQuery = existingAccount ? existingAccount.accountId : username;
    if (!accountQuery.trim()) {
      setErrorMsg('ID Akun atau Username harus diisi.');
      return;
    }

    try {
      setIsLoading(true);
      const session = await login(accountQuery, password);
      setPassword('');
      onAuthSuccess(session);
    } catch (err: any) {
      setLockSeconds(getLoginLockRemainingSeconds());
      setErrorMsg(err.message || 'Gagal masuk akun.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#f2f2f7]/90 backdrop-blur-xl z-50 flex items-end sm:items-center justify-center sm:p-4 select-none animate-fade-in">
      <div className="ios-sheet p-6 overflow-y-auto">
        <div className="w-10 h-1 bg-[#d1d1d6] rounded-full mx-auto sm:hidden -mt-2 mb-4"></div>

        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-5">
          <LumoLogo size="lg" className="mb-3" />
          <h2 className="text-lg font-bold tracking-tight text-[#1c1c1e]">Lumo by Lynq</h2>
          <p className="text-xs text-[#8e8e93] mt-0.5">
            {existingAccount
              ? 'Akun Terikat · Mode 1 Akun Ketat'
              : 'Identitas Lokal Aman · 1 Akun per Perangkat'}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-[#ff3b30]/10 border border-[#ff3b30]/20 text-[#ff3b30] text-xs p-3 rounded-xl mb-4 font-medium flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation shrink-0"></i>
            <span>{errorMsg}</span>
          </div>
        )}

        {createdInfo ? (
          <div className="space-y-3.5">
            <div className="bg-[#34c759]/10 p-4 rounded-2xl space-y-1 text-center">
              <div className="w-9 h-9 rounded-full bg-[#34c759] text-white flex items-center justify-center mx-auto text-sm">
                <i className="fa-solid fa-check"></i>
              </div>
              <h3 className="font-bold text-sm text-[#1c1c1e] pt-1">Akun Siap Digunakan</h3>
              <p className="text-[11px] text-[#3c3c43]">
                Akun ini terikat secara eksklusif di perangkat ini.
              </p>
            </div>

            <div className="bg-[#f2f2f7] p-3.5 rounded-2xl space-y-1">
              <span className="text-[11px] text-[#8e8e93] font-medium block">
                ID Kontak Permanen
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold text-[#007aff]">
                  {createdInfo.accountId}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(createdInfo.accountId);
                    setCopiedId(true);
                    setTimeout(() => setCopiedId(false), 2000);
                  }}
                  className="px-3 py-1.5 bg-white hover:bg-[#e5e5ea] text-[#1c1c1e] rounded-full text-xs font-semibold transition"
                >
                  {copiedId ? 'Tersalin ✓' : 'Salin'}
                </button>
              </div>
            </div>

            <div className="bg-[#ff9500]/10 p-3.5 rounded-2xl space-y-1">
              <span className="text-[11px] text-[#c26d00] font-semibold block">
                Kunci Pemulihan Darurat (Simpan Baik-Baik)
              </span>
              <div className="font-mono text-xs text-[#1c1c1e] bg-white/80 p-2.5 rounded-xl break-all">
                {createdInfo.recoveryKey}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAuthSuccess(createdInfo.session)}
              className="ios-btn-primary w-full"
            >
              Masuk ke Lumo
            </button>
          </div>
        ) : isLoginMode || existingAccount ? (
          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-[#8e8e93] block mb-1 px-1">
                Akun Terikat
              </label>
              {existingAccount ? (
                <div className="bg-[#f2f2f7] px-3.5 py-2.5 rounded-xl text-xs text-[#1c1c1e] flex items-center justify-between">
                  <span className="font-mono font-bold text-[#007aff]">{existingAccount.accountId}</span>
                  <span className="text-[#3c3c43] font-medium truncate max-w-[140px]">
                    {existingAccount.username}
                  </span>
                </div>
              ) : (
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="LV-XXXX-XXXX atau username"
                  className="ios-input font-mono"
                />
              )}
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8e8e93] block mb-1 px-1">
                Kata Sandi
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                disabled={lockSeconds > 0}
                className="ios-input disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || lockSeconds > 0}
              className="ios-btn-primary w-full mt-1"
            >
              {lockSeconds > 0
                ? `Terkunci (${lockSeconds}s)`
                : isLoading
                ? 'Memverifikasi...'
                : 'Buka Kunci Akun'}
            </button>

            {!existingAccount && (
              <div className="pt-3 border-t border-black/[0.06] space-y-2 text-center">
                <button
                  type="button"
                  onClick={onOpenTransferModal}
                  className="text-xs text-[#007aff] font-semibold block w-full py-1 hover:underline"
                >
                  Pindah Akun dari Perangkat Lain (QR)
                </button>
                <button
                  type="button"
                  onClick={onOpenBackupModal}
                  className="text-xs text-[#8e8e93] hover:text-[#1c1c1e] font-medium block w-full py-1"
                >
                  Pulihkan dari Cadangan (.vault)
                </button>
                <button
                  type="button"
                  onClick={() => setIsLoginMode(false)}
                  className="text-xs text-[#1c1c1e] font-semibold block w-full py-1"
                >
                  Buat Akun Baru
                </button>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-[#8e8e93] block mb-1 px-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Minimal 3 karakter..."
                maxLength={24}
                className="ios-input"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8e8e93] block mb-1 px-1">
                Kata Sandi (Min. 6 huruf & angka)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contoh: Lumo2026"
                className="ios-input"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8e8e93] block mb-1 px-1">
                Konfirmasi Kata Sandi
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi..."
                className="ios-input"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8e8e93] block mb-1 px-1">
                Nama Perangkat
              </label>
              <input
                type="text"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="Contoh: Ponsel Utama"
                className="ios-input"
              />
            </div>

            <p className="text-[11px] text-[#8e8e93] leading-normal px-1">
              Keamanan ketat: Perangkat ini hanya mengizinkan satu akun terikat secara lokal.
            </p>

            <button type="submit" disabled={isLoading} className="ios-btn-primary w-full">
              {isLoading ? 'Mengamankan Akun...' : 'Buat Akun Tunggal'}
            </button>

            <div className="pt-3 border-t border-black/[0.06] text-center space-y-2">
              <button
                type="button"
                onClick={onOpenTransferModal}
                className="text-xs text-[#007aff] font-semibold block w-full py-1 hover:underline"
              >
                Pindah Akun dari Perangkat Lain (QR)
              </button>
              <button
                type="button"
                onClick={onOpenBackupModal}
                className="text-xs text-[#8e8e93] hover:text-[#1c1c1e] font-medium block w-full py-1"
              >
                Pulihkan Cadangan (.vault)
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

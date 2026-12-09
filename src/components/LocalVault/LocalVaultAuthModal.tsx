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
  // Strictly lock to login mode if an account already exists on this device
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
      setErrorMsg('Perangkat ini sudah terikat dengan 1 akun. Tidak dapat membuat akun kedua.');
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
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl text-white p-6 relative flex flex-col max-h-[92vh] overflow-y-auto">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-5">
          <LumoLogo size="lg" className="mb-3 ring-1 ring-white/15 shadow-lg" />
          <h2 className="text-lg font-extrabold tracking-tight text-white">Lumo by Lynq</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {existingAccount
              ? 'Akun Terikat · Mode 1 Akun Ketat'
              : 'Identitas Lokal Aman · 1 Akun per Perangkat'}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs p-3 rounded-2xl mb-4 font-medium flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation text-red-400 shrink-0"></i>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step: Newly Created Account Confirmation */}
        {createdInfo ? (
          <div className="space-y-4">
            <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-2xl space-y-1.5 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-base">
                <i className="fa-solid fa-check"></i>
              </div>
              <h3 className="font-bold text-sm text-emerald-300">Akun Lumo Siap Digunakan</h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Akun ini terikat secara eksklusif di perangkat ini.
              </p>
            </div>

            {/* Permanent Account ID */}
            <div className="bg-slate-800/70 border border-slate-700 p-3.5 rounded-2xl space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold block">
                ID Kontak Permanen Anda
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold text-sky-400">
                  {createdInfo.accountId}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(createdInfo.accountId);
                    setCopiedId(true);
                    setTimeout(() => setCopiedId(false), 2000);
                  }}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-semibold transition"
                >
                  {copiedId ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            </div>

            {/* Master Recovery Key */}
            <div className="bg-amber-950/30 border border-amber-500/30 p-3 rounded-2xl space-y-1">
              <span className="text-[11px] text-amber-300 font-semibold block">
                Kunci Pemulihan Darurat (Simpan Baik-Baik)
              </span>
              <div className="font-mono text-xs text-amber-200 bg-black/40 p-2.5 rounded-xl break-all">
                {createdInfo.recoveryKey}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAuthSuccess(createdInfo.session)}
              className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-2xl text-xs font-bold transition shadow-md"
            >
              Masuk ke Lumo
            </button>
          </div>
        ) : isLoginMode || existingAccount ? (
          /* Strict Single-Account Unlock Form */
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Akun Terikat
              </label>
              {existingAccount ? (
                <div className="bg-slate-800/90 border border-slate-700 px-3.5 py-2.5 rounded-2xl text-xs text-white flex items-center justify-between">
                  <span className="font-mono font-bold text-sky-400">{existingAccount.accountId}</span>
                  <span className="text-slate-300 font-medium truncate max-w-[130px]">
                    {existingAccount.username}
                  </span>
                </div>
              ) : (
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="LV-XXXX-XXXX atau username"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-sky-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none font-mono transition"
                />
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Kata Sandi</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                disabled={lockSeconds > 0}
                className="w-full bg-slate-800 border border-slate-700 focus:border-sky-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none transition disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || lockSeconds > 0}
              className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-2xl text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-50"
            >
              {lockSeconds > 0
                ? `Terkunci (${lockSeconds}s)`
                : isLoading
                ? 'Memverifikasi...'
                : 'Buka Kunci Akun'}
            </button>

            {!existingAccount && (
              <div className="pt-2 border-t border-slate-800 space-y-2 text-center">
                <button
                  type="button"
                  onClick={onOpenTransferModal}
                  className="text-xs text-sky-400 hover:text-sky-300 font-semibold block w-full text-center transition"
                >
                  Pindah Akun dari Perangkat Lain (QR / Kode)
                </button>

                <button
                  type="button"
                  onClick={onOpenBackupModal}
                  className="text-xs text-slate-400 hover:text-slate-300 font-medium block w-full text-center transition"
                >
                  Pulihkan dari Berkas Cadangan (.vault)
                </button>

                <button
                  type="button"
                  onClick={() => setIsLoginMode(false)}
                  className="text-xs text-slate-300 hover:text-white font-semibold block w-full text-center transition pt-1"
                >
                  Buat Akun Baru
                </button>
              </div>
            )}
          </form>
        ) : (
          /* First-Time Single Account Sign Up Form */
          <form onSubmit={handleSignUp} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Minimal 3 karakter..."
                maxLength={24}
                className="w-full bg-slate-800 border border-slate-700 focus:border-sky-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Kata Sandi (Min. 6 huruf & angka)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contoh: Lumo2026"
                className="w-full bg-slate-800 border border-slate-700 focus:border-sky-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Konfirmasi Kata Sandi
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi..."
                className="w-full bg-slate-800 border border-slate-700 focus:border-sky-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Nama Perangkat
              </label>
              <input
                type="text"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="Contoh: Ponsel Utama"
                className="w-full bg-slate-800 border border-slate-700 focus:border-sky-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none transition"
              />
            </div>

            <p className="text-[11px] text-slate-400 leading-normal px-1">
              Keamanan ketat: Perangkat ini hanya mengizinkan satu akun terikat secara lokal.
            </p>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-2xl text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Mengamankan Akun...' : 'Buat Akun Tunggal'}
            </button>

            <div className="pt-2 border-t border-slate-800 text-center space-y-2">
              <button
                type="button"
                onClick={onOpenTransferModal}
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold block w-full transition"
              >
                Pindah Akun dari Perangkat Lain (QR / Kode)
              </button>
              <button
                type="button"
                onClick={onOpenBackupModal}
                className="text-xs text-slate-400 hover:text-slate-300 font-medium block w-full transition"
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

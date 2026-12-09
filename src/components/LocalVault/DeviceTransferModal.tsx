import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { createTransferSession, importTransferSession } from '../../localvault/transfer';

interface Props {
  isOpen: boolean;
  currentAccountId: string;
  onClose: () => void;
  onTransferSuccess: () => void;
}

export const DeviceTransferModal: React.FC<Props> = ({
  isOpen,
  currentAccountId,
  onClose,
  onTransferSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'send' | 'receive'>('send');
  const [password, setPassword] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('Perangkat Baru');
  const [transferPayloadInput, setTransferPayloadInput] = useState('');

  const [transferSessionData, setTransferSessionData] = useState<{
    transferId: string;
    accountId: string;
    expiresAt: number;
    qrPayload: string;
  } | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(600);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!transferSessionData) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((transferSessionData.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        setTransferSessionData(null);
        setErrorMsg('Sesi transfer kadaluarsa. Silakan buat sesi baru.');
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [transferSessionData]);

  if (!isOpen) return null;

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!password) {
      setErrorMsg('Masukkan kata sandi akun untuk mengamankan data transfer.');
      return;
    }

    try {
      setIsLoading(true);
      const session = await createTransferSession(password);
      setTransferSessionData(session);

      const url = await QRCode.toDataURL(session.qrPayload, {
        width: 240,
        margin: 2,
        color: { dark: '#1c1c1e', light: '#ffffff' },
      });
      setQrDataUrl(url);
      setSuccessMsg('Sesi transfer aktif. Pindai QR ini di perangkat baru Anda.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal membuat sesi transfer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!transferPayloadInput.trim()) {
      setErrorMsg('Tempelkan data transfer atau hasil pindai QR.');
      return;
    }
    if (!password) {
      setErrorMsg('Masukkan kata sandi akun.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await importTransferSession(transferPayloadInput.trim(), password, newDeviceName);
      setSuccessMsg(`Berhasil memindahkan akun ${res.account.accountId}!`);
      setTimeout(() => {
        onTransferSuccess();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memulihkan akun dari sesi transfer.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet-wide p-5">
        <div className="w-10 h-1.5 bg-slate-400/30 rounded-full mx-auto sm:hidden -mt-2 mb-3"></div>

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/40">
          <div>
            <h3 className="font-bold text-sm">Pindah Akun Antar Perangkat</h3>
            <p className="text-[11px] opacity-65">Migrasi lokal langsung tanpa server pusat</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full jelly-glass flex items-center justify-center text-sm font-semibold jelly-press"
          >
            &times;
          </button>
        </div>

        {/* Info Note */}
        <div className="jelly-glass rounded-[22px] p-3 my-3 text-[11px] leading-relaxed">
          <div className="font-semibold mb-1">
            ID Kontak ({currentAccountId || 'LV-XXXX'}) vs ID Transfer
          </div>
          <p className="opacity-70">
            ID Kontak bersifat permanen untuk chat. Sesi Transfer berlaku 10 menit untuk memindahkan akun ke perangkat baru.
          </p>
        </div>

        {/* Liquid Glass Segmented Control */}
        <div className="grid grid-cols-2 jelly-glass p-1 rounded-full mb-3 shrink-0 gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('send');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-full text-xs font-semibold transition ${
              activeTab === 'send'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Kirim dari Perangkat Ini
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('receive');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-full text-xs font-semibold transition ${
              activeTab === 'receive'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Terima di Perangkat Baru
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/12 border border-rose-400/25 text-rose-600 text-xs p-3 rounded-[18px] mb-3 font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/12 border border-emerald-400/25 text-emerald-600 text-xs p-3 rounded-[18px] mb-3 font-medium">
            {successMsg}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-3">
          {activeTab === 'send' ? (
            transferSessionData ? (
              <div className="space-y-3 text-center">
                <div className="bg-white p-3 rounded-[24px] border border-white/70 shadow-sm inline-block">
                  {qrDataUrl && (
                    <img src={qrDataUrl} alt="QR Transfer Akun" className="w-44 h-44 mx-auto" />
                  )}
                </div>

                <div className="text-xs opacity-75">
                  Sesi berlaku:{' '}
                  <span className="font-mono font-bold text-amber-500">
                    {formatTimer(timeLeft)}
                  </span>
                </div>

                <div className="jelly-glass p-3 rounded-[22px] text-left flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] opacity-65 block">ID Sesi Transfer</span>
                    <span className="font-mono text-xs font-bold text-sky-600">
                      {transferSessionData.transferId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(transferSessionData.qrPayload);
                      setSuccessMsg('Data transfer disalin!');
                    }}
                    className="ios-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs shrink-0"
                  >
                    Salin Data
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateSession} className="space-y-3">
                <p className="text-xs opacity-70 leading-relaxed">
                  Akun &amp; riwayat dienkripsi lokal menggunakan AES-256-GCM sebelum dipindahkan.
                </p>
                <div>
                  <label className="text-[11px] font-semibold opacity-70 block mb-1 px-2">
                    Kata Sandi Akun
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi..."
                    className="ios-input"
                  />
                </div>
                <button type="submit" disabled={isLoading} className="ios-btn-primary w-full">
                  {isLoading ? 'Menyiapkan...' : 'Buat QR & Kode Transfer'}
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleImportSession} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold opacity-70 block mb-1 px-2">
                  Data Transfer / Hasil Scan QR
                </label>
                <textarea
                  value={transferPayloadInput}
                  onChange={(e) => setTransferPayloadInput(e.target.value)}
                  placeholder="Tempelkan kode transfer dari perangkat lama..."
                  rows={3}
                  className="ios-input font-mono resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold opacity-70 block mb-1 px-2">
                  Kata Sandi Akun
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kata sandi akun..."
                  className="ios-input"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold opacity-70 block mb-1 px-2">
                  Nama Perangkat Baru
                </label>
                <input
                  type="text"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="Contoh: Ponsel Baru"
                  className="ios-input"
                />
              </div>

              <button type="submit" disabled={isLoading} className="ios-btn-primary w-full">
                {isLoading ? 'Memulihkan...' : 'Impor Akun ke Perangkat Ini'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

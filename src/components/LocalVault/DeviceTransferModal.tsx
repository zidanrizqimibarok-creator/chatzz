import React, { useState, useEffect, useRef } from 'react';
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
  const [timeLeft, setTimeLeft] = useState<number>(600); // 10 minutes in seconds
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Countdown timer for transfer session
  useEffect(() => {
    if (!transferSessionData) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((transferSessionData.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        setTransferSessionData(null);
        setErrorMsg('Sesi transfer telah kadaluarsa. Silakan buat sesi baru.');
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

      // Generate visual QR Code
      const url = await QRCode.toDataURL(session.qrPayload, {
        width: 250,
        margin: 2,
        color: { dark: '#020617', light: '#ffffff' },
      });
      setQrDataUrl(url);
      setSuccessMsg('Sesi transfer aktif! Pindai QR ini di HP baru Anda.');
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
      setErrorMsg('Tempelkan teks data transfer atau hasil scan QR.');
      return;
    }
    if (!password) {
      setErrorMsg('Masukkan kata sandi akun.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await importTransferSession(transferPayloadInput.trim(), password, newDeviceName);
      setSuccessMsg(`Berhasil memindahkan akun ${res.account.accountId}! Device ID baru dibuat.`);
      setTimeout(() => {
        onTransferSuccess();
      }, 1200);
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
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-md shadow-2xl text-white p-5 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center text-sm border border-purple-500/30">
              <i className="fa-solid fa-mobile-screen-button"></i>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white leading-tight">Pindah Akun Antar-HP</h3>
              <p className="text-[10px] text-slate-400">Migrasi akun & chat tanpa server cloud</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm"
          >
            &times;
          </button>
        </div>

        {/* Vital Note Highlighting Distinction Between Account ID and Transfer ID */}
        <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-2.5 my-3 text-[11px] leading-relaxed text-amber-200">
          <div className="font-bold flex items-center gap-1.5 text-amber-300 mb-1">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>PENTING: Perbedaan ID Kontak vs ID Transfer</span>
          </div>
          <ul className="space-y-1 text-[10px] text-slate-300">
            <li>
              • <strong className="text-sky-300">ID Nomor Kontak ({currentAccountId || 'LV-XXXX'})</strong>: Bersifat <strong>PERMANEN</strong> untuk saling berkirim pesan dengan teman.
            </li>
            <li>
              • <strong className="text-purple-300">ID Sesi Transfer (TRF-XXXX)</strong>: Bersifat <strong>SEMENTARA (10 Menit)</strong> dan satu kali pakai khusus untuk memindahkan akun ke HP baru.
            </li>
          </ul>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-slate-800/80 p-1 rounded-2xl mb-3 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('send');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition ${
              activeTab === 'send'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Kirim dari HP Ini
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('receive');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition ${
              activeTab === 'receive'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Terima di HP Baru
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs p-2.5 rounded-2xl mb-3 font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs p-2.5 rounded-2xl mb-3 font-medium">
            {successMsg}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {activeTab === 'send' ? (
            /* SEND TAB: EXPORT SESSION VIA QR & CODE */
            transferSessionData ? (
              <div className="space-y-3 text-center animate-fade-in">
                {/* QR Code Container */}
                <div className="bg-white p-3 rounded-2xl inline-block shadow-lg mx-auto">
                  {qrDataUrl && (
                    <img src={qrDataUrl} alt="QR Transfer Akun" className="w-48 h-48 mx-auto" />
                  )}
                </div>

                <div className="flex items-center justify-center gap-2 text-xs">
                  <span className="text-slate-400">Sesi berlaku:</span>
                  <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                    ⏱️ {formatTimer(timeLeft)}
                  </span>
                </div>

                {/* Transfer Session ID */}
                <div className="bg-slate-800 p-2.5 rounded-2xl border border-slate-700 text-left space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    ID Sesi Transfer Sementara:
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-purple-400">
                      {transferSessionData.transferId}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(transferSessionData.qrPayload);
                        setSuccessMsg('Data transfer terenkripsi berhasil disalin!');
                      }}
                      className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-semibold"
                    >
                      Salin Data
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-normal">
                  Di HP baru Anda, buka <strong>&ldquo;Terima di HP Baru&rdquo;</strong> lalu pindai QR di atas atau tempelkan teks data transfer.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateSession} className="space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Sistem akan mengenkripsi akun dan riwayat chat Anda secara lokal menggunakan algoritma AES-256-GCM. Tidak ada data yang diunggah ke cloud.
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Konfirmasi Kata Sandi Akun
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi..."
                    className="w-full bg-slate-800 border border-slate-700 focus:border-purple-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none font-sans transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Membuat Paket Terenkripsi...' : 'Buat Kode & QR Transfer (10 Menit)'}
                </button>
              </form>
            )
          ) : (
            /* RECEIVE TAB: IMPORT SESSION */
            <form onSubmit={handleImportSession} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Data Transfer Terenkripsi / Hasil Scan QR
                </label>
                <textarea
                  value={transferPayloadInput}
                  onChange={(e) => setTransferPayloadInput(e.target.value)}
                  placeholder="Tempelkan kode sesi transfer dari HP lama di sini..."
                  rows={4}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-purple-500 p-3 rounded-2xl text-xs text-white outline-none font-mono transition resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Kata Sandi Akun
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kata sandi akun yang digunakan di HP lama..."
                  className="w-full bg-slate-800 border border-slate-700 focus:border-purple-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Nama Perangkat Baru Ini
                </label>
                <input
                  type="text"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="Contoh: Infinix Hot 60"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-purple-500 px-3.5 py-2.5 rounded-2xl text-xs text-white outline-none font-sans transition"
                />
              </div>

              <div className="p-2.5 bg-purple-950/30 border border-purple-500/20 rounded-2xl text-[11px] text-purple-300 leading-normal">
                <i className="fa-solid fa-arrows-rotate mr-1"></i>
                Account ID Anda tetap sama, dan perangkat ini akan diberi Device ID baru otomatis.
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-50"
              >
                {isLoading ? 'Mendekripsi & Memulihkan...' : 'Impor Akun ke Perangkat Ini'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

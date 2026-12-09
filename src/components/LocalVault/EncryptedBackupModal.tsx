import React, { useState } from 'react';
import { exportEncryptedBackup, restoreEncryptedBackup } from '../../localvault/backup';

interface Props {
  isOpen: boolean;
  currentAccountId: string;
  onClose: () => void;
  onRestoreSuccess: () => void;
}

export const EncryptedBackupModal: React.FC<Props> = ({
  isOpen,
  currentAccountId,
  onClose,
  onRestoreSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [exportPassword, setExportPassword] = useState('');
  const [importPassword, setImportPassword] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!exportPassword || exportPassword.length < 6) {
      setErrorMsg('Kata sandi enkripsi minimal 6 karakter.');
      return;
    }

    setIsLoading(true);
    try {
      await exportEncryptedBackup(exportPassword);
      setSuccessMsg('Berkas cadangan terenkripsi (.vault) berhasil diunduh!');
      setExportPassword('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengekspor cadangan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setSuccessMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.vault') && !file.name.endsWith('.json')) {
      setErrorMsg('Pilih berkas dengan ekstensi .vault atau .json');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setFileContent(event.target?.result as string);
    };
    reader.readAsText(file);
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!fileContent) {
      setErrorMsg('Pilih berkas cadangan .vault terlebih dahulu.');
      return;
    }

    if (!importPassword) {
      setErrorMsg('Masukkan kata sandi enkripsi cadangan.');
      return;
    }

    setIsLoading(true);
    try {
      const snapshot = await restoreEncryptedBackup(fileContent, importPassword);
      const count =
        (snapshot.messages?.length || 0) +
        Object.values(snapshot.directMessagesCache || {}).reduce(
          (sum, a) => sum + (Array.isArray(a) ? a.length : 0),
          0
        ) +
        Object.values(snapshot.groupMessages || {}).reduce(
          (sum, a) => sum + (Array.isArray(a) ? a.length : 0),
          0
        );
      setSuccessMsg(`Akun ${snapshot.accountId} (${count} pesan) berhasil dipulihkan!`);
      setTimeout(() => {
        onRestoreSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memulihkan cadangan. Periksa kata sandi Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet-wide p-5">
        <div className="w-10 h-1.5 bg-slate-400/30 rounded-full mx-auto sm:hidden -mt-2 mb-3"></div>

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/40">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <span>Cadangan Lokal (.vault)</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 font-semibold">
                AES-256
              </span>
            </h2>
            <p className="text-[11px] opacity-65">Simpan &amp; pulihkan data secara offline</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full jelly-glass flex items-center justify-center text-sm font-semibold jelly-press"
          >
            &times;
          </button>
        </div>

        {/* Liquid Glass Segmented Control */}
        <div className="grid grid-cols-2 jelly-glass p-1 rounded-full my-3 shrink-0 gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('export');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-full text-xs font-semibold transition ${
              activeTab === 'export'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Ekspor (.vault)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('import');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-full text-xs font-semibold transition ${
              activeTab === 'import'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Pulihkan (.vault)
          </button>
        </div>

        <div className="overflow-y-auto space-y-3">
          {errorMsg && (
            <div className="p-3 bg-rose-500/12 border border-rose-400/25 rounded-[18px] text-xs text-rose-600 font-medium">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/12 border border-emerald-400/25 rounded-[18px] text-xs text-emerald-600 font-medium">
              {successMsg}
            </div>
          )}

          {activeTab === 'export' ? (
            <form onSubmit={handleExport} className="space-y-3">
              <div className="p-3.5 rounded-[22px] jelly-glass space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] opacity-65">Akun Aktif</span>
                  <span className="font-mono text-xs font-bold text-sky-600">
                    {currentAccountId || 'LV-DEFAULT'}
                  </span>
                </div>
                <p className="text-[11px] opacity-75 leading-relaxed">
                  Riwayat chat, kontak, dan pengaturan dienkripsi lokal menggunakan kata sandi Anda.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold opacity-70 mb-1 px-2">
                  Kata Sandi Enkripsi (Min. 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  placeholder="Kata sandi pengaman berkas..."
                  value={exportPassword}
                  onChange={(e) => setExportPassword(e.target.value)}
                  className="ios-input"
                />
              </div>

              <button type="submit" disabled={isLoading} className="ios-btn-primary w-full">
                {isLoading ? 'Mengenkripsi...' : 'Unduh Berkas .vault'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleImport} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold opacity-70 mb-1 px-2">
                  Pilih Berkas (.vault / .json)
                </label>
                <input
                  type="file"
                  accept=".vault,.json"
                  onChange={handleFileChange}
                  className="w-full jelly-glass rounded-[20px] px-3 py-2 text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-sky-500 file:text-white cursor-pointer"
                />
                {selectedFile && (
                  <p className="text-[11px] text-emerald-600 mt-1.5 font-mono px-2">
                    ✓ {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold opacity-70 mb-1 px-2">
                  Kata Sandi Dekripsi
                </label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan kata sandi berkas..."
                  value={importPassword}
                  onChange={(e) => setImportPassword(e.target.value)}
                  className="ios-input"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !fileContent}
                className="ios-btn-primary w-full"
              >
                {isLoading ? 'Memulihkan...' : 'Pulihkan Data'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { LUMO_APP_VERSION, LUMO_BUILD_TIMESTAMP } from '../../config/version';

interface Props {
  onShowToast: (title: string, body: string) => void;
}

export const InAppUpdateModal: React.FC<Props> = ({ onShowToast }) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [latestVersion, setLatestVersion] = useState('');

  useEffect(() => {
    // Check for updates on mount and every 30 minutes
    const checkForUpdates = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.version && data.version !== LUMO_APP_VERSION) {
            setLatestVersion(data.version);
            setUpdateAvailable(true);
          }
        }
      } catch {
        // Fallback: check localStorage override or simulate
      }
    };

    checkForUpdates();
    const interval = setInterval(checkForUpdates, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleApplyUpdate = () => {
    onShowToast('Memperbarui Lumo', 'Mengunduh dan menerapkan pembaruan terbaru...');
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const reg of registrations) {
          reg.unregister();
        }
      });
    }
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  if (!updateAvailable) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in select-none">
      <div className="jelly-glass rounded-[32px] max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-white/40">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white text-2xl mx-auto shadow-lg animate-bounce">
          <i className="fa-solid fa-cloud-arrow-down"></i>
        </div>
        <div className="space-y-1.5">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">
            Pembaruan Lumo Tersedia!
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Versi baru <strong>{latestVersion}</strong> sudah tersedia. Perbarui sekarang langsung di aplikasi tanpa perlu mengunduh APK baru di GitHub.
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={() => setUpdateAvailable(false)}
            className="ios-btn-secondary flex-1 py-2.5 text-xs"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="ios-btn-primary flex-1 py-2.5 text-xs shadow-md"
          >
            Perbarui Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};

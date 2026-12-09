import React, { useState, useEffect, useCallback } from 'react';
import { LUMO_APP_VERSION } from '../../config/version';

const REMOTE_VERSION_URL =
  'https://raw.githubusercontent.com/zidanrizqimibarok-creator/chatzz.id/main/public/version.json';

interface Props {
  onShowToast: (title: string, body: string) => void;
}

export const InAppUpdateModal: React.FC<Props> = ({ onShowToast }) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [latestVersion, setLatestVersion] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const checkForUpdates = useCallback(
    async (isManual = false) => {
      try {
        if (isManual) setIsChecking(true);
        let data: { version?: string } | null = null;

        // 1. Try remote GitHub repository version first
        try {
          const remoteRes = await fetch(`${REMOTE_VERSION_URL}?t=${Date.now()}`, {
            cache: 'no-store',
          });
          if (remoteRes.ok) {
            data = await remoteRes.json();
          }
        } catch {}

        // 2. Fallback to local /version.json
        if (!data || !data.version) {
          const localRes = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
          if (localRes.ok) {
            data = await localRes.json();
          }
        }

        if (data && data.version && data.version !== LUMO_APP_VERSION) {
          setLatestVersion(data.version);
          setUpdateAvailable(true);
        } else if (isManual) {
          onShowToast('Aplikasi Terkini', `Lumo sudah versi terbaru (v${LUMO_APP_VERSION}).`);
        }
      } catch {
        if (isManual) {
          onShowToast('Pemeriksaan Selesai', `Lumo berada di versi v${LUMO_APP_VERSION}.`);
        }
      } finally {
        if (isManual) setIsChecking(false);
      }
    },
    [onShowToast]
  );

  useEffect(() => {
    checkForUpdates(false);
    const interval = setInterval(() => checkForUpdates(false), 20 * 60 * 1000);

    const handleManualTrigger = () => checkForUpdates(true);
    window.addEventListener('lumo-check-update', handleManualTrigger);

    return () => {
      clearInterval(interval);
      window.removeEventListener('lumo-check-update', handleManualTrigger);
    };
  }, [checkForUpdates]);

  const handleApplyUpdate = async () => {
    onShowToast('Memperbarui Lumo', 'Menerapkan pembaruan OTA terbaru...');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const reg of registrations) {
          await reg.unregister();
        }
      }
    } catch {}

    setTimeout(() => {
      window.location.reload();
    }, 1000);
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
            Versi baru <strong>{latestVersion}</strong> telah dirilis. Perbarui langsung di aplikasi sekarang tanpa perlu mengunduh ulang APK dari GitHub.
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

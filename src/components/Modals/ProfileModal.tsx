import React, { useState, useEffect } from 'react';
import { Presence } from '../../types';
import { requestNotificationPermission, showWebNotification } from '../../utils/webNotification';

interface Props {
  isOpen: boolean;
  currentName: string;
  currentStatus: string;
  currentPresence: Presence;
  shareOnlineStatus?: boolean;
  onClose: () => void;
  onSave: (name: string, status: string, presence: Presence, shareOnlineStatus: boolean) => void;
}

export const ProfileModal: React.FC<Props> = ({
  isOpen,
  currentName,
  currentStatus,
  currentPresence,
  shareOnlineStatus = true,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(currentName);
  const [status, setStatus] = useState(currentStatus);
  const [presence, setPresence] = useState<Presence>(currentPresence);
  const [shareOnline, setShareOnline] = useState<boolean>(shareOnlineStatus);
  const [notifGranted, setNotifGranted] = useState(false);

  useEffect(() => {
    setName(currentName);
    setStatus(currentStatus);
    setPresence(currentPresence);
    setShareOnline(shareOnlineStatus);
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifGranted(Notification.permission === 'granted');
    }
  }, [currentName, currentStatus, currentPresence, shareOnlineStatus, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(name.trim() || currentName, status.trim(), presence, shareOnline);
  };

  const handleToggleNotif = async () => {
    const granted = await requestNotificationPermission();
    setNotifGranted(granted);
    if (granted) {
      showWebNotification('Lumo by Lynq', 'Izin notifikasi pesan aktif!');
    }
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <button onClick={onClose} className="text-[14px] text-[#007aff] font-medium">
            Batal
          </button>
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Profil &amp; Privasi</h3>
          <button onClick={handleSave} className="text-[14px] text-[#007aff] font-semibold">
            Simpan
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-1.5">
              Nama Tampilan
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={25}
              placeholder="Masukkan nama Anda..."
              className="ios-input"
              autoFocus
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-1.5">
              Bio / Status
            </label>
            <input
              type="text"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              maxLength={60}
              placeholder="Ada apa hari ini?"
              className="ios-input"
            />
          </div>

          <div className="bg-[#f2f2f7] rounded-2xl overflow-hidden divide-y divide-black/[0.05]">
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[#1c1c1e] block">
                  Status Online Otomatis
                </span>
                <span className="text-[11px] text-[#8e8e93] block mt-0.5">
                  {shareOnline
                    ? 'Terlihat online saat aplikasi dibuka'
                    : 'Status online disembunyikan'}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={shareOnline}
                  onChange={(e) => setShareOnline(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#d1d1d6] rounded-full peer peer-checked:bg-[#34c759] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-sm after:transition-all peer-checked:after:translate-x-5"></div>
              </label>
            </div>

            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[#1c1c1e] block">
                  Notifikasi Browser
                </span>
                <span className="text-[11px] text-[#8e8e93] block mt-0.5">
                  {notifGranted ? 'Aktif saat aplikasi di latar belakang' : 'Belum diizinkan'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleNotif}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0 ${
                  notifGranted
                    ? 'bg-[#34c759]/15 text-[#248a3d]'
                    : 'bg-[#007aff] text-white'
                }`}
              >
                {notifGranted ? 'Aktif' : 'Izinkan'}
              </button>
            </div>
          </div>

          <button onClick={handleSave} className="ios-btn-primary w-full">
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Presence } from '../../types';
import {
  getNotificationStatus,
  NotificationStatusKind,
  requestNotificationPermissionDetailed,
  showWebNotification,
} from '../../utils/webNotification';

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
  const [notifStatus, setNotifStatus] = useState<NotificationStatusKind>(() => getNotificationStatus());
  const [notifNote, setNotifNote] = useState<string>('');

  useEffect(() => {
    setName(currentName);
    setStatus(currentStatus);
    setPresence(currentPresence);
    setShareOnline(shareOnlineStatus);
    setNotifStatus(getNotificationStatus());
    setNotifNote('');
  }, [currentName, currentStatus, currentPresence, shareOnlineStatus, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(name.trim() || currentName, status.trim(), presence, shareOnline);
  };

  const handleToggleNotif = () => {
    // Call synchronously inside click handler so Chrome keeps user activation token
    const reqPromise = requestNotificationPermissionDetailed();
    reqPromise.then((res) => {
      setNotifStatus(res.permission);
      setNotifNote(res.message);
      if (res.granted) {
        showWebNotification('Lumo by Lynq', 'Izin notifikasi pesan aktif di Chrome!');
      }
    });
  };

  const notifGranted = notifStatus === 'granted';

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <button onClick={onClose} className="text-[13px] text-sky-500 font-semibold hover:opacity-80">
            Batal
          </button>
          <h3 className="text-[15px] font-bold">Profil &amp; Privasi</h3>
          <button onClick={handleSave} className="text-[13px] text-sky-500 font-bold hover:opacity-80">
            Simpan
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="flex items-center gap-3.5 jelly-glass rounded-[24px] p-3.5">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white font-bold text-lg flex items-center justify-center shadow-sm shrink-0 border border-white/50">
              {(name || currentName || 'L').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{name.trim() || currentName}</div>
              <div className="text-[11px] opacity-65 truncate">
                {status.trim() || 'Tersedia di Lumo'}
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold opacity-65 block mb-1.5 px-1">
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
            <label className="text-[11px] font-semibold opacity-65 block mb-1.5 px-1">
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

          <div className="jelly-glass rounded-[26px] overflow-hidden divide-y divide-slate-400/15">
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold block">
                  Status Online Otomatis
                </span>
                <span className="text-[11px] opacity-65 block mt-0.5">
                  {shareOnline
                    ? 'Terlihat online saat aplikasi dibuka'
                    : 'Status online disembunyikan (Mode Senyap)'}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={shareOnline}
                  onChange={(e) => setShareOnline(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-400/35 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:after:translate-x-5"></div>
              </label>
            </div>

            <div className="p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-xs font-semibold block">
                    Notifikasi Browser Chrome
                  </span>
                  <span className="text-[11px] opacity-65 block mt-0.5">
                    {notifGranted
                      ? 'Aktif saat aplikasi di latar belakang'
                      : notifStatus === 'denied'
                      ? 'Diblokir oleh pengaturan Chrome'
                      : notifStatus === 'unsupported'
                      ? 'Tidak didukung di browser ini'
                      : 'Klik Izinkan untuk mengaktifkan pop-up'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleNotif}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition shrink-0 jelly-press ${
                    notifGranted
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : 'bg-sky-500 text-white shadow-sm'
                  }`}
                >
                  {notifGranted ? 'Aktif ✓' : 'Izinkan'}
                </button>
              </div>
              {notifNote && (
                <div
                  className={`text-[11px] px-3 py-2 rounded-[16px] leading-relaxed ${
                    notifGranted
                      ? 'bg-emerald-500/12 text-emerald-600'
                      : 'bg-amber-500/12 text-amber-600'
                  }`}
                >
                  {notifNote}
                </div>
              )}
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

import React, { useState, useEffect } from 'react';
import { AppTheme } from '../../types';
import { requestNotificationPermission, showWebNotification } from '../../utils/webNotification';
import { playPingSound } from '../../utils/sound';

interface Props {
  isOpen: boolean;
  currentTheme: AppTheme;
  hasPasscode: boolean;
  shareOnlineStatus?: boolean;
  accountId?: string;
  deviceId?: string;
  onClose: () => void;
  onSelectTheme: (theme: AppTheme) => void;
  onToggleShareOnlineStatus?: (val: boolean) => void;
  onOpenBroadcast: () => void;
  onOpenQr: () => void;
  onOpenGroupChat: () => void;
  onOpenPasscodeSetup: () => void;
  onOpenSoundModal: () => void;
  onOpenNowPlaying: () => void;
  onOpenAvatarPicker: () => void;
  onOpenStats: () => void;
  onExportBackup: () => void;
  onClearCache: () => void;
  onOpenDebug?: () => void;
  onOpenDeviceTransfer?: () => void;
  onOpenEncryptedBackup?: () => void;
  onViewRecoveryKey?: () => void;
}

type TabType = 'theme' | 'privacy' | 'notif' | 'tools' | 'data';

export const ToolsModal: React.FC<Props> = ({
  isOpen,
  currentTheme,
  hasPasscode,
  shareOnlineStatus = true,
  accountId,
  deviceId,
  onClose,
  onSelectTheme,
  onToggleShareOnlineStatus,
  onOpenBroadcast,
  onOpenQr,
  onOpenGroupChat,
  onOpenPasscodeSetup,
  onOpenSoundModal,
  onOpenNowPlaying,
  onOpenAvatarPicker,
  onOpenStats,
  onExportBackup,
  onClearCache,
  onOpenDebug,
  onOpenDeviceTransfer,
  onOpenEncryptedBackup,
  onViewRecoveryKey,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('theme');
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRequestNotif = async () => {
    const granted = await requestNotificationPermission();
    setNotifPermission(granted ? 'granted' : 'denied');
    if (granted) {
      showWebNotification(
        'Notifikasi Lumo Aktif',
        'Anda akan menerima pemberitahuan saat ada pesan baru masuk!'
      );
      playPingSound();
    }
  };

  const modernThemes: { id: AppTheme; label: string; desc: string; color: string }[] = [
    {
      id: 'ios-slate',
      label: 'Apple Messages (Bawaan)',
      desc: 'Putih bersih & biru iOS khas iMessage',
      color: 'bg-[#007aff]',
    },
    {
      id: 'telegram-blue',
      label: 'Biru Langit',
      desc: 'Tampilan terang minimalis bernuansa biru',
      color: 'bg-[#38bdf8]',
    },
    {
      id: 'whatsapp-emerald',
      label: 'Emerald Halus',
      desc: 'Aksen hijau segar dan tenang',
      color: 'bg-[#34c759]',
    },
    {
      id: 'telegram-dark',
      label: 'Mode Gelap',
      desc: 'Nyaman untuk penggunaan malam hari',
      color: 'bg-[#1c1c1e]',
    },
    {
      id: 'sakura-blush',
      label: 'Rose Pastel',
      desc: 'Sentuhan aksen merah muda lembut',
      color: 'bg-[#ff2d55]',
    },
  ];

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet-wide bg-[#f2f2f7]">
        <div className="bg-white/95 px-5 pt-4 pb-3 border-b border-black/[0.06]">
          <div className="w-10 h-1 bg-[#d1d1d6] rounded-full mx-auto sm:hidden -mt-2 mb-3"></div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#1c1c1e]">Pengaturan</h3>
              <p className="text-[11px] text-[#8e8e93]">Tema, privasi, suara & penyimpanan</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#8e8e93] flex items-center justify-center text-sm font-semibold"
            >
              &times;
            </button>
          </div>

          {/* iOS Segmented Tab Strip */}
          <div className="flex bg-[#767680]/[0.12] p-0.5 rounded-[10px] mt-3 gap-0.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'theme', label: 'Tema' },
              { id: 'privacy', label: 'Privasi' },
              { id: 'notif', label: 'Notif' },
              { id: 'tools', label: 'Fitur' },
              { id: 'data', label: 'Data' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex-1 py-1.5 px-2.5 rounded-[8px] text-xs font-semibold transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1c1c1e] shadow-xs'
                    : 'text-[#3c3c43]/70 hover:text-[#1c1c1e]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped iOS Settings Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f2f2f7]">
          {activeTab === 'theme' && (
            <div className="bg-white rounded-2xl divide-y divide-black/[0.06] overflow-hidden">
              {modernThemes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onSelectTheme(t.id)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#f2f2f7]/50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded-full ${t.color} shrink-0`}></span>
                    <div>
                      <div className="text-xs font-semibold text-[#1c1c1e]">{t.label}</div>
                      <div className="text-[11px] text-[#8e8e93]">{t.desc}</div>
                    </div>
                  </div>
                  {currentTheme === t.id && (
                    <i className="fa-solid fa-check text-[#007aff] text-sm"></i>
                  )}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="bg-white rounded-2xl divide-y divide-black/[0.06] overflow-hidden">
              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#1c1c1e] block">
                    Tampilkan Status Online
                  </span>
                  <span className="text-[11px] text-[#8e8e93]">
                    {shareOnlineStatus
                      ? 'Kontak dapat melihat saat Anda aktif'
                      : 'Status online disembunyikan'}
                  </span>
                </div>
                {onToggleShareOnlineStatus && (
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={shareOnlineStatus}
                      onChange={(e) => onToggleShareOnlineStatus(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-[#e5e5ea] rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:bg-[#34c759]"></div>
                  </label>
                )}
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#1c1c1e]">Kunci Sandi PIN</div>
                  <div className="text-[11px] text-[#8e8e93]">
                    {hasPasscode ? 'PIN 4-digit aktif' : 'Belum diaktifkan'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenPasscodeSetup}
                  className="px-3.5 py-1.5 rounded-full bg-[#007aff]/10 text-[#007aff] text-xs font-semibold hover:bg-[#007aff]/20 transition"
                >
                  {hasPasscode ? 'Ubah / Hapus' : 'Atur PIN'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notif' && (
            <div className="bg-white rounded-2xl divide-y divide-black/[0.06] overflow-hidden">
              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#1c1c1e]">Notifikasi Browser</div>
                  <div className="text-[11px] text-[#8e8e93]">
                    {notifPermission === 'granted' ? 'Aktif untuk pesan masuk' : 'Belum diizinkan'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRequestNotif}
                  className="px-3.5 py-1.5 bg-[#007aff] text-white rounded-full text-xs font-semibold"
                >
                  {notifPermission === 'granted' ? 'Uji Suara' : 'Izinkan'}
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenSoundModal}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[#f2f2f7]/50 text-xs font-semibold text-[#1c1c1e] transition text-left"
              >
                <div className="flex items-center gap-2.5">
                  <i className="fa-solid fa-volume-high text-[#007aff]"></i>
                  <span>Nada Notifikasi</span>
                </div>
                <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
              </button>
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Kode QR Saya', desc: 'Tautan & PIN', icon: 'fa-qrcode', color: 'text-[#007aff]', onClick: onOpenQr },
                { label: 'Kirim Siaran', desc: 'Ke semua kontak', icon: 'fa-tower-broadcast', color: 'text-[#5856d6]', onClick: onOpenBroadcast },
                { label: 'Buat Grup', desc: 'Ruang bersama', icon: 'fa-users', color: 'text-[#34c759]', onClick: onOpenGroupChat },
                { label: 'Ganti Avatar', desc: 'Ikon profil', icon: 'fa-face-smile', color: 'text-[#ff9500]', onClick: onOpenAvatarPicker },
                { label: 'Now Playing', desc: 'Status musik', icon: 'fa-music', color: 'text-[#ff2d55]', onClick: onOpenNowPlaying },
                { label: 'Statistik', desc: 'Aktivitas chat', icon: 'fa-chart-pie', color: 'text-[#007aff]', onClick: onOpenStats },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center p-3.5 rounded-2xl bg-white hover:bg-[#e5e5ea]/40 transition text-center cursor-pointer"
                >
                  <div className={`w-10 h-10 rounded-full bg-[#f2f2f7] ${item.color} flex items-center justify-center text-base mb-2`}>
                    <i className={`fa-solid ${item.icon}`}></i>
                  </div>
                  <span className="text-xs font-semibold text-[#1c1c1e]">{item.label}</span>
                  <span className="text-[10px] text-[#8e8e93]">{item.desc}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-3">
              <div className="bg-white rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1c1c1e]">Identitas LocalVault</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#007aff]/10 text-[#007aff] font-semibold">
                    IndexedDB
                  </span>
                </div>
                <div className="bg-[#f2f2f7] rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#8e8e93]">Account ID</span>
                  <span className="font-mono font-bold text-[#007aff]">{accountId || 'LV-DEFAULT'}</span>
                </div>
                <div className="bg-[#f2f2f7] rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#8e8e93]">Device ID</span>
                  <span className="font-mono text-[#3c3c43]">{deviceId || 'DEV-LOCAL'}</span>
                </div>
                {onViewRecoveryKey && (
                  <button
                    onClick={onViewRecoveryKey}
                    className="ios-btn-secondary w-full"
                  >
                    <i className="fa-solid fa-key text-[#ff9500]"></i>
                    <span>Kunci Pemulihan Darurat</span>
                  </button>
                )}
              </div>

              <div className="bg-white rounded-2xl divide-y divide-black/[0.06] overflow-hidden">
                {onOpenDeviceTransfer && (
                  <button
                    onClick={onOpenDeviceTransfer}
                    className="w-full px-4 py-3.5 text-left text-xs font-semibold text-[#1c1c1e] hover:bg-[#f2f2f7]/50 flex items-center justify-between"
                  >
                    <span>Pindah Akun Antar Perangkat (QR)</span>
                    <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
                  </button>
                )}
                {onOpenEncryptedBackup && (
                  <button
                    onClick={onOpenEncryptedBackup}
                    className="w-full px-4 py-3.5 text-left text-xs font-semibold text-[#1c1c1e] hover:bg-[#f2f2f7]/50 flex items-center justify-between"
                  >
                    <span>Ekspor / Pulihkan Cadangan .vault</span>
                    <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
                  </button>
                )}
                <button
                  onClick={onExportBackup}
                  className="w-full px-4 py-3.5 text-left text-xs font-semibold text-[#1c1c1e] hover:bg-[#f2f2f7]/50 flex items-center justify-between"
                >
                  <span>Ekspor JSON</span>
                  <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
                </button>
                {onOpenDebug && (
                  <button
                    onClick={onOpenDebug}
                    className="w-full px-4 py-3.5 text-left text-xs font-semibold text-[#1c1c1e] hover:bg-[#f2f2f7]/50 flex items-center justify-between"
                  >
                    <span>Log Aktivitas Koneksi</span>
                    <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
                  </button>
                )}
              </div>

              <button
                onClick={onClearCache}
                className="w-full py-3 rounded-2xl bg-white hover:bg-[#ff3b30]/10 text-[#ff3b30] text-xs font-semibold transition"
              >
                Bersihkan Cache & Riwayat Lokal
              </button>
            </div>
          )}
        </div>

        <div className="p-3.5 bg-white/95 border-t border-black/[0.06]">
          <button onClick={onClose} className="ios-btn-primary w-full">
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};

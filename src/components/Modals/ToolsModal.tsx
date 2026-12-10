import React, { useState, useEffect } from 'react';
import { AppTheme, AutoLockOption } from '../../types';
import {
  getNotificationStatus,
  getNotificationStatusAsync,
  isNativeApp,
  NotificationStatusKind,
  requestNotificationPermissionDetailed,
  showWebNotification,
} from '../../utils/webNotification';
import { playMessageSound } from '../../utils/sound';
import { LUMO_APP_VERSION } from '../../config/version';
import type { UpdateCheckStatus } from './InAppUpdateModal';

interface Props {
  isOpen: boolean;
  currentTheme: AppTheme;
  hasPasscode: boolean;
  shareOnlineStatus?: boolean;
  autoLockOption?: AutoLockOption;
  accountId?: string;
  deviceId?: string;
  onClose: () => void;
  onSelectTheme: (theme: AppTheme) => void;
  onToggleShareOnlineStatus?: (val: boolean) => void;
  onSelectAutoLock?: (opt: AutoLockOption) => void;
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
  autoLockOption = 0,
  accountId,
  deviceId,
  onClose,
  onSelectTheme,
  onToggleShareOnlineStatus,
  onSelectAutoLock,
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
  const [notifPermission, setNotifPermission] = useState<NotificationStatusKind>(() => getNotificationStatus());
  const [notifFeedback, setNotifFeedback] = useState<string>('');
  const [updateStatus, setUpdateStatus] = useState<UpdateCheckStatus | null>(null);

  const nativeApk = isNativeApp();

  useEffect(() => {
    setNotifPermission(getNotificationStatus());
    setNotifFeedback('');
    setUpdateStatus(null);
    if (isOpen) {
      getNotificationStatusAsync().then((perm) => setNotifPermission(perm));
    }
  }, [isOpen]);

  useEffect(() => {
    const handleUpdateStatus = (ev: Event) => {
      const detail = (ev as CustomEvent<UpdateCheckStatus>).detail;
      if (detail) setUpdateStatus(detail);
    };
    window.addEventListener('lumo-update-status', handleUpdateStatus);
    return () => window.removeEventListener('lumo-update-status', handleUpdateStatus);
  }, []);

  if (!isOpen) return null;

  const handleRequestNotif = () => {
    // Invoke synchronously on user click to preserve Chrome activation token
    requestNotificationPermissionDetailed().then((res) => {
      setNotifPermission(res.permission);
      setNotifFeedback(res.message);
      if (res.granted) {
        showWebNotification(
          'Notifikasi Lumo Aktif',
          'Anda akan menerima pemberitahuan saat ada pesan baru masuk!'
        );
        playMessageSound('lumo-chime');
      }
    });
  };

  const jellyThemes: { id: AppTheme; label: string; desc: string; swatch: string }[] = [
    {
      id: 'jelly-blue',
      label: 'Lumo Jelly Biru (Bawaan)',
      desc: 'Kaca cair tembus pandang & gradasi biru kristal',
      swatch: 'from-sky-400 to-blue-600',
    },
    {
      id: 'jelly-aqua',
      label: 'Aqua Kristal',
      desc: 'Sentuhan cyan lembut dan segar seperti tetesan air',
      swatch: 'from-cyan-300 to-teal-500',
    },
    {
      id: 'jelly-mint',
      label: 'Mint Jelly',
      desc: 'Nuansa hijau zamrud tembus pandang yang tenang',
      swatch: 'from-emerald-300 to-emerald-600',
    },
    {
      id: 'jelly-dark',
      label: 'Obsidian Gelap',
      desc: 'Kaca gelap berasap yang nyaman di malam hari',
      swatch: 'from-slate-700 to-slate-950',
    },
    {
      id: 'jelly-rose',
      label: 'Rose Jelly',
      desc: 'Kilau merah muda lembut dengan aura pastel',
      swatch: 'from-rose-400 to-pink-600',
    },
  ];

  const isThemeActive = (id: AppTheme) => {
    if (currentTheme === id) return true;
    if (id === 'jelly-blue' && (currentTheme === 'ios-slate' || currentTheme === 'telegram-blue')) return true;
    if (id === 'jelly-mint' && currentTheme === 'whatsapp-emerald') return true;
    if (id === 'jelly-dark' && currentTheme === 'telegram-dark') return true;
    if (id === 'jelly-rose' && currentTheme === 'sakura-blush') return true;
    return false;
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet-wide">
        <div className="px-5 pt-4 pb-3 border-b border-white/40">
          <div className="w-10 h-1.5 bg-slate-400/30 rounded-full mx-auto sm:hidden -mt-2 mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base">Pengaturan Lumo</h3>
              <p className="text-[11px] opacity-65">Tampilan kaca jelly, privasi & keamanan</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full jelly-glass flex items-center justify-center text-sm font-semibold jelly-press"
            >
              &times;
            </button>
          </div>

          {/* Pill Tab Strip */}
          <div className="flex jelly-glass p-1 rounded-full mt-3 gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'theme', label: 'Tema' },
              { id: 'privacy', label: 'Privasi' },
              { id: 'notif', label: 'Notif' },
              { id: 'tools', label: 'Fitur' },
              { id: 'data', label: 'Akun' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'theme' && (
            <div className="jelly-glass rounded-[26px] divide-y divide-slate-400/15 overflow-hidden">
              {jellyThemes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onSelectTheme(t.id)}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-white/30 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${t.swatch} border border-white/70 shadow-sm shrink-0`}
                    />
                    <div>
                      <div className="text-xs font-semibold">{t.label}</div>
                      <div className="text-[11px] opacity-65">{t.desc}</div>
                    </div>
                  </div>
                  {isThemeActive(t.id) && (
                    <i className="fa-solid fa-circle-check text-sky-500 text-base"></i>
                  )}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-3">
              <div className="jelly-glass rounded-[26px] divide-y divide-slate-400/15 overflow-hidden">
                <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold block">Tampilkan Status Online</span>
                    <span className="text-[11px] opacity-65">
                      {shareOnlineStatus
                        ? 'Kontak dapat melihat saat Anda aktif & mengetik'
                        : 'Status online disembunyikan (Mode Senyap)'}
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
                      <div className="w-11 h-6 bg-slate-400/35 rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  )}
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold">Kunci Layar Cepat (PIN)</div>
                    <div className="text-[11px] opacity-65">
                      {hasPasscode ? 'PIN 4-digit aktif melindungi aplikasi' : 'Belum diaktifkan'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenPasscodeSetup}
                    className="px-3.5 py-2 rounded-full bg-sky-500/15 text-sky-600 text-xs font-semibold hover:bg-sky-500/25 transition"
                  >
                    {hasPasscode ? 'Ubah / Hapus' : 'Atur PIN'}
                  </button>
                </div>
              </div>

              {onSelectAutoLock && (
                <div className="jelly-glass rounded-[26px] p-4 space-y-2.5">
                  <div>
                    <div className="text-xs font-semibold">Kunci Otomatis Keamanan</div>
                    <div className="text-[11px] opacity-65">
                      Kunci sesi akun secara otomatis saat tidak aktif
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 0, label: 'Mati' },
                        { id: 60, label: '1 Menit Diam' },
                        { id: 300, label: '5 Menit Diam' },
                        { id: 'hide', label: 'Saat Pindah Tab' },
                      ] as { id: AutoLockOption; label: string }[]
                    ).map((opt) => (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => onSelectAutoLock(opt.id)}
                        className={`py-2 px-3 rounded-full text-xs font-semibold transition ${
                          autoLockOption === opt.id
                            ? 'bg-sky-500 text-white shadow-sm'
                            : 'bg-white/45 hover:bg-white/70 opacity-80'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'notif' && (
            <div className="space-y-3">
              <div className="jelly-glass rounded-[26px] divide-y divide-slate-400/15 overflow-hidden">
                <div className="px-4 py-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold">
                        {nativeApk ? 'Notifikasi Aplikasi Lumo' : 'Notifikasi Perangkat'}
                      </div>
                      <div className="text-[11px] opacity-65">
                        {notifPermission === 'granted'
                          ? 'Aktif untuk pesan baru masuk'
                          : notifPermission === 'denied'
                          ? nativeApk
                            ? 'Diblokir di Setelan HP (Aplikasi → Lumo)'
                            : 'Diblokir di pengaturan browser'
                          : notifPermission === 'unsupported'
                          ? 'Menggunakan suara & banner dalam aplikasi'
                          : 'Ketuk Izinkan untuk mengaktifkan pemberitahuan'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRequestNotif}
                      className={`px-4 py-2 rounded-full text-xs font-semibold shadow-sm jelly-press shrink-0 ${
                        notifPermission === 'granted'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-sky-500 text-white'
                      }`}
                    >
                      {notifPermission === 'granted' ? 'Uji Notif ✓' : 'Izinkan'}
                    </button>
                  </div>

                  {notifFeedback && (
                    <div
                      className={`text-[11px] px-3 py-2 rounded-[16px] leading-relaxed ${
                        notifPermission === 'granted'
                          ? 'bg-emerald-500/12 text-emerald-600'
                          : 'bg-amber-500/12 text-amber-600'
                      }`}
                    >
                      {notifFeedback}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onOpenSoundModal}
                  className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/30 text-xs font-semibold transition text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <i className="fa-solid fa-volume-high text-sky-500"></i>
                    <span>Nada Notifikasi</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-[10px] opacity-40"></i>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Kode QR Saya', desc: 'Tautan & ID Kontak', icon: 'fa-qrcode', color: 'text-sky-500', onClick: onOpenQr },
                { label: 'Kirim Siaran', desc: 'Ke semua kontak', icon: 'fa-tower-broadcast', color: 'text-indigo-500', onClick: onOpenBroadcast },
                { label: 'Buat Grup', desc: 'Ruang diskusi & polling', icon: 'fa-users', color: 'text-emerald-500', onClick: onOpenGroupChat },
                { label: 'Ganti Avatar', desc: 'Ikon profil', icon: 'fa-face-smile', color: 'text-amber-500', onClick: onOpenAvatarPicker },
                { label: 'Now Playing', desc: 'Status musik', icon: 'fa-music', color: 'text-rose-500', onClick: onOpenNowPlaying },
                { label: 'Statistik', desc: 'Aktivitas chat', icon: 'fa-chart-pie', color: 'text-cyan-500', onClick: onOpenStats },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center p-3.5 rounded-[24px] jelly-glass hover:brightness-105 transition text-center cursor-pointer jelly-press"
                >
                  <div className={`w-10 h-10 rounded-full bg-white/70 ${item.color} flex items-center justify-center text-base mb-2 shadow-xs`}>
                    <i className={`fa-solid ${item.icon}`}></i>
                  </div>
                  <span className="text-xs font-semibold">{item.label}</span>
                  <span className="text-[10px] opacity-65">{item.desc}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-3">
              <div className="jelly-glass rounded-[26px] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Brankas Akun Tunggal</span>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 font-semibold">
                    Terkunci Lokal
                  </span>
                </div>
                <div className="bg-white/50 rounded-[18px] p-2.5 flex items-center justify-between text-xs">
                  <span className="opacity-65">Account ID</span>
                  <span className="font-mono font-bold text-sky-600">{accountId || 'LV-DEFAULT'}</span>
                </div>
                <div className="bg-white/50 rounded-[18px] p-2.5 flex items-center justify-between text-xs">
                  <span className="opacity-65">Device ID</span>
                  <span className="font-mono opacity-80">{deviceId || 'DEV-LOCAL'}</span>
                </div>
                {onViewRecoveryKey && (
                  <button
                    onClick={onViewRecoveryKey}
                    className="ios-btn-secondary w-full"
                  >
                    <i className="fa-solid fa-key text-amber-500"></i>
                    <span>Lihat Kunci Pemulihan Darurat</span>
                  </button>
                )}
              </div>

              <div className="jelly-glass rounded-[26px] divide-y divide-slate-400/15 overflow-hidden">
                {onOpenDeviceTransfer && (
                  <button
                    onClick={onOpenDeviceTransfer}
                    className="w-full px-4 py-3.5 text-left text-xs font-semibold hover:bg-white/30 flex items-center justify-between"
                  >
                    <span>Pindah Akun Antar Perangkat (QR)</span>
                    <i className="fa-solid fa-chevron-right text-[10px] opacity-40"></i>
                  </button>
                )}
                {onOpenEncryptedBackup && (
                  <button
                    onClick={onOpenEncryptedBackup}
                    className="w-full px-4 py-3.5 text-left text-xs font-semibold hover:bg-white/30 flex items-center justify-between"
                  >
                    <span>Ekspor / Pulihkan Cadangan .vault</span>
                    <i className="fa-solid fa-chevron-right text-[10px] opacity-40"></i>
                  </button>
                )}
                <button
                  onClick={onExportBackup}
                  className="w-full px-4 py-3.5 text-left text-xs font-semibold hover:bg-white/30 flex items-center justify-between"
                >
                  <span>Ekspor JSON</span>
                  <i className="fa-solid fa-chevron-right text-[10px] opacity-40"></i>
                </button>
                {onOpenDebug && (
                  <button
                    onClick={onOpenDebug}
                    className="w-full px-4 py-3.5 text-left text-xs font-semibold hover:bg-white/30 flex items-center justify-between"
                  >
                    <span>Log Aktivitas Koneksi</span>
                    <i className="fa-solid fa-chevron-right text-[10px] opacity-40"></i>
                  </button>
                )}
                <div className="px-4 py-3.5 space-y-2.5">
                  <button
                    type="button"
                    disabled={updateStatus?.checking}
                    onClick={() => window.dispatchEvent(new CustomEvent('lumo-check-update'))}
                    className="w-full text-left text-xs font-semibold flex items-center justify-between text-sky-600 dark:text-sky-400 disabled:opacity-60"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <i className="fa-solid fa-cloud-arrow-down text-xs shrink-0"></i>
                      <span className="truncate">Periksa Pembaruan Lumo (v{LUMO_APP_VERSION})</span>
                    </span>
                    <i
                      className={`fa-solid fa-rotate text-[11px] opacity-75 shrink-0 ${
                        updateStatus?.checking ? 'animate-spin' : ''
                      }`}
                    ></i>
                  </button>

                  {updateStatus && (
                    <div className="rounded-[16px] bg-slate-500/10 px-3 py-2.5 text-[11px] space-y-2 leading-relaxed">
                      <p className="opacity-85">{updateStatus.message}</p>
                      {!updateStatus.checking && (
                        <div className="flex flex-wrap items-center gap-3 pt-0.5 font-semibold">
                          <a
                            href={updateStatus.releasesUrl || 'https://github.com/zidanrizqimibarok-creator/chatzz.id/releases'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-600 dark:text-sky-400 hover:underline"
                          >
                            Buka Rilis APK
                          </a>
                          <a
                            href={updateStatus.actionsUrl || 'https://github.com/zidanrizqimibarok-creator/chatzz.id/actions'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-600 dark:text-sky-400 hover:underline"
                          >
                            Buka GitHub Actions
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={onClearCache}
                className="w-full py-3 rounded-full bg-rose-500/12 hover:bg-rose-500/20 text-rose-600 text-xs font-semibold transition"
              >
                Bersihkan Cache & Riwayat Lokal
              </button>
            </div>
          )}
        </div>

        <div className="p-3.5 border-t border-white/40">
          <button onClick={onClose} className="ios-btn-primary w-full">
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};

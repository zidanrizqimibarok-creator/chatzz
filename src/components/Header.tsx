import React, { useState, useRef, useEffect } from 'react';
import { LumoLogo } from './LumoLogo';

interface Props {
  pin: string;
  isOnline?: boolean;
  onCopyPin: () => void;
  onOpenQr: () => void;
  onOpenBroadcast: () => void;
  onOpenGlobal: () => void;
  onOpenStory: () => void;
  onOpenRandomChat?: () => void;
  onOpenTools: () => void;
  onOpenProfile: () => void;
  onOpenDeviceTransfer?: () => void;
  onOpenEncryptedBackup?: () => void;
  onLockAccount?: () => void;
}

export const Header: React.FC<Props> = ({
  pin,
  isOnline = true,
  onCopyPin,
  onOpenQr,
  onOpenBroadcast,
  onOpenGlobal,
  onOpenStory,
  onOpenRandomChat,
  onOpenTools,
  onOpenProfile,
  onOpenDeviceTransfer,
  onOpenEncryptedBackup,
  onLockAccount,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <header className="h-14 bg-slate-950 border-b border-slate-800/80 px-3 sm:px-4 flex items-center justify-between text-white relative z-30 select-none shrink-0">
      {/* Brand & Permanent Contact ID */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative shrink-0">
          <LumoLogo size="sm" className="ring-1 ring-white/15" />
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${
              isOnline ? 'bg-emerald-400' : 'bg-slate-500'
            }`}
            title={isOnline ? 'Online' : 'Offline'}
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <h1 className="font-bold text-sm tracking-tight text-white leading-none whitespace-nowrap">
              Lumo
            </h1>
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap hidden sm:inline">
              by Lynq
            </span>
          </div>

          <button
            onClick={onCopyPin}
            className="text-[11px] font-mono text-slate-400 hover:text-sky-300 transition flex items-center gap-1 mt-0.5 cursor-pointer truncate max-w-[140px] sm:max-w-none"
            title="Salin ID Kontak Lumo"
          >
            <span>{pin || '--------'}</span>
            <i className="fa-regular fa-copy text-[9px] opacity-75"></i>
          </button>
        </div>
      </div>

      {/* Simplified Action Bar */}
      <div className="flex items-center gap-1 shrink-0">
        {onOpenRandomChat && (
          <button
            onClick={onOpenRandomChat}
            className="min-h-[40px] px-2.5 sm:px-3 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800/80 transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            title="Teman Random"
          >
            <i className="fa-solid fa-shuffle text-sky-400 text-xs"></i>
            <span className="hidden sm:inline">Random</span>
          </button>
        )}

        <button
          onClick={onOpenGlobal}
          className="min-h-[40px] px-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800/80 transition flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap"
          title="Ruang Publik Global"
        >
          <i className="fa-solid fa-earth-asia text-emerald-400 text-sm"></i>
          <span className="hidden md:inline">Publik</span>
        </button>

        {/* Menu Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`min-h-[40px] min-w-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition flex items-center justify-center text-xs ${
              isMenuOpen ? 'bg-slate-800 text-white' : ''
            }`}
            title="Menu"
          >
            <i className="fa-solid fa-ellipsis-vertical text-sm"></i>
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-12 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-50 text-slate-200 animate-fade-in-slide select-none">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenStory();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-slate-800 flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-circle-notch text-pink-400 text-xs w-4"></i>
                <span>Status Cerita</span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenQr();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-slate-800 flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-qrcode text-sky-400 text-xs w-4"></i>
                <span>Kode QR & Undangan</span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenBroadcast();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-slate-800 flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-tower-broadcast text-indigo-400 text-xs w-4"></i>
                <span>Kirim Siaran</span>
              </button>

              {onOpenDeviceTransfer && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenDeviceTransfer();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-slate-800 flex items-center gap-2.5 transition"
                >
                  <i className="fa-solid fa-mobile-screen text-purple-400 text-xs w-4"></i>
                  <span>Pindah Perangkat (QR)</span>
                </button>
              )}

              {onOpenEncryptedBackup && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenEncryptedBackup();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-slate-800 flex items-center gap-2.5 transition"
                >
                  <i className="fa-solid fa-shield-halved text-emerald-400 text-xs w-4"></i>
                  <span>Cadangan .vault</span>
                </button>
              )}

              <div className="my-1 border-t border-slate-800"></div>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenTools();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-slate-800 flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-gear text-slate-400 text-xs w-4"></i>
                <span>Pengaturan</span>
              </button>

              {onLockAccount && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onLockAccount();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-red-950/50 text-rose-300 flex items-center gap-2.5 transition"
                >
                  <i className="fa-solid fa-lock text-rose-400 text-xs w-4"></i>
                  <span>Kunci Akun</span>
                </button>
              )}
            </div>
          )}
        </div>

        <button
          onClick={onOpenProfile}
          className="min-h-[40px] min-w-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition flex items-center justify-center"
          title="Profil"
        >
          <i className="fa-regular fa-user text-sm"></i>
        </button>
      </div>
    </header>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { LumoLogo } from './LumoLogo';
import { formatClockTime } from '../utils/dateTime';

interface Props {
  pin: string;
  isOnline?: boolean;
  isConnected?: boolean;
  onlineCount?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onCopyPin: () => void;
  onOpenQr: () => void;
  onOpenBroadcast: () => void;
  onOpenGlobal: () => void;
  onOpenStory: () => void;
  onOpenTools: () => void;
  onOpenProfile: () => void;
  onOpenDeviceTransfer?: () => void;
  onOpenEncryptedBackup?: () => void;
  onLockAccount?: () => void;
}

export const Header: React.FC<Props> = ({
  pin,
  isOnline = true,
  isConnected = true,
  onlineCount = 1,
  isFullscreen = false,
  onToggleFullscreen,
  onCopyPin,
  onOpenQr,
  onOpenBroadcast,
  onOpenGlobal,
  onOpenStory,
  onOpenTools,
  onOpenProfile,
  onOpenDeviceTransfer,
  onOpenEncryptedBackup,
  onLockAccount,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [clockText, setClockText] = useState(() => formatClockTime(Date.now()));
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(formatClockTime(Date.now()));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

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

  const effectiveOnline = isOnline && isConnected;

  return (
    <header className="h-14 bg-white/90 backdrop-blur-xl border-b border-black/[0.08] px-3 sm:px-4 flex items-center justify-between text-[#1c1c1e] relative z-30 select-none shrink-0">
      {/* Brand & Live Status + Clock */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative shrink-0">
          <LumoLogo size="sm" />
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
              effectiveOnline ? 'bg-[#34c759]' : 'bg-[#8e8e93]'
            }`}
            title={effectiveOnline ? 'Online' : 'Offline'}
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="font-bold text-sm tracking-tight text-[#1c1c1e] leading-none whitespace-nowrap">
              Lumo
            </h1>
            <span className="text-[11px] text-[#8e8e93] font-medium whitespace-nowrap hidden sm:inline">
              by Lynq
            </span>
          </div>

          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] leading-none">
            <span
              className={`font-semibold whitespace-nowrap ${
                effectiveOnline ? 'text-[#34c759]' : 'text-[#8e8e93]'
              }`}
            >
              {effectiveOnline ? 'Online' : 'Offline'}
            </span>
            <span className="text-[#c7c7cc]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#8e8e93] font-mono tabular-nums whitespace-nowrap">
              {clockText}
            </span>
            <span className="text-[#c7c7cc] hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <button
              onClick={onCopyPin}
              className="hidden sm:inline-flex font-mono text-[#8e8e93] hover:text-[#007aff] transition items-center gap-1 cursor-pointer truncate max-w-[130px]"
              title="Salin ID Kontak Lumo"
            >
              <span>{pin || '--------'}</span>
              <i className="fa-regular fa-copy text-[9px] opacity-75"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Action Controls (Public Chat Primary + Menu + Profile) */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onOpenGlobal}
          className="min-h-[40px] px-3 rounded-full bg-[#007aff]/10 hover:bg-[#007aff]/18 text-[#007aff] transition flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
          title="Buka Chat Publik"
        >
          <i className="fa-solid fa-earth-asia text-xs"></i>
          <span>Publik</span>
          {onlineCount > 0 && (
            <span className="text-[10px] font-mono tabular-nums opacity-80">
              ({onlineCount})
            </span>
          )}
        </button>

        {/* Frosted iOS Popover Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`min-h-[40px] min-w-[40px] rounded-full transition flex items-center justify-center text-xs cursor-pointer ${
              isMenuOpen
                ? 'bg-[#007aff]/12 text-[#007aff]'
                : 'text-[#007aff] hover:bg-[#f2f2f7]'
            }`}
            title="Menu"
          >
            <i className="fa-solid fa-ellipsis text-base"></i>
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-12 w-56 bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.14)] py-1.5 z-50 text-[#1c1c1e] animate-fade-in-slide select-none">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onCopyPin();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center justify-between transition"
              >
                <span className="flex items-center gap-2.5">
                  <i className="fa-regular fa-id-badge text-[#007aff] text-xs w-4"></i>
                  <span>Salin ID Saya</span>
                </span>
                <span className="text-[10px] font-mono text-[#8e8e93] truncate max-w-[92px]">
                  {pin}
                </span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenStory();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-circle-notch text-[#007aff] text-xs w-4"></i>
                <span>Status Cerita</span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenQr();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-qrcode text-[#007aff] text-xs w-4"></i>
                <span>Kode QR & Undangan</span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenBroadcast();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-tower-broadcast text-[#007aff] text-xs w-4"></i>
                <span>Kirim Siaran</span>
              </button>

              {onOpenDeviceTransfer && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenDeviceTransfer();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
                >
                  <i className="fa-solid fa-mobile-screen text-[#5856d6] text-xs w-4"></i>
                  <span>Pindah Perangkat (QR)</span>
                </button>
              )}

              {onOpenEncryptedBackup && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenEncryptedBackup();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
                >
                  <i className="fa-solid fa-shield-halved text-[#34c759] text-xs w-4"></i>
                  <span>Cadangan .vault</span>
                </button>
              )}

              {onToggleFullscreen && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onToggleFullscreen();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
                >
                  <i
                    className={`fa-solid ${
                      isFullscreen ? 'fa-compress' : 'fa-expand'
                    } text-[#8e8e93] text-xs w-4`}
                  ></i>
                  <span>{isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}</span>
                </button>
              )}

              <div className="my-1 border-t border-black/[0.06]"></div>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenTools();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5 transition"
              >
                <i className="fa-solid fa-gear text-[#8e8e93] text-xs w-4"></i>
                <span>Pengaturan</span>
              </button>

              {onLockAccount && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onLockAccount();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#ff3b30]/10 text-[#ff3b30] flex items-center gap-2.5 transition"
                >
                  <i className="fa-solid fa-lock text-xs w-4"></i>
                  <span>Kunci Akun</span>
                </button>
              )}
            </div>
          )}
        </div>

        <button
          onClick={onOpenProfile}
          className="min-h-[40px] min-w-[40px] rounded-full text-[#007aff] hover:bg-[#f2f2f7] transition flex items-center justify-center cursor-pointer"
          title="Profil"
        >
          <i className="fa-regular fa-circle-user text-base"></i>
        </button>
      </div>
    </header>
  );
};

import React from 'react';
import { Contact, DisappearingTimer } from '../../types';
import { formatLastSeen } from '../../utils/dateTime';

interface Props {
  isOpen: boolean;
  contact: Contact;
  isOnline: boolean;
  lastSeen?: number;
  disappearingTimer: DisappearingTimer;
  starredCount: number;
  onClose: () => void;
  onEditNickname: () => void;
  onStartVoiceCall: () => void;
  onToggleMute: () => void;
  onTogglePin: () => void;
  onSetDisappearingTimer: (sec: DisappearingTimer) => void;
  onToggleStarredFilter: () => void;
  onToggleBlock: () => void;
  onClearHistory: () => void;
  onCopyPin: (pin: string) => void;
}

export const ContactInfoModal: React.FC<Props> = ({
  isOpen,
  contact,
  isOnline,
  lastSeen,
  disappearingTimer,
  starredCount,
  onClose,
  onEditNickname,
  onStartVoiceCall,
  onToggleMute,
  onTogglePin,
  onSetDisappearingTimer,
  onToggleStarredFilter,
  onToggleBlock,
  onClearHistory,
  onCopyPin,
}) => {
  if (!isOpen) return null;

  const savedName = contact.customNickname?.trim() || contact.name;
  const hasCustomName = !!contact.customNickname?.trim() && contact.customNickname.trim() !== contact.name;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between shrink-0">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold">Info Kontak</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[13px] text-sky-500 font-semibold w-12 text-right"
          >
            Selesai
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Contact Identity Card */}
          <div className="jelly-glass rounded-[28px] p-5 flex flex-col items-center text-center">
            <div className="relative mb-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white font-bold text-2xl flex items-center justify-center shadow-md border-2 border-white/60">
                {savedName.charAt(0).toUpperCase()}
              </div>
              <span
                className={`absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full border-2 border-white ${
                  isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
            </div>

            <h4 className="text-lg font-bold leading-tight">{savedName}</h4>
            {hasCustomName && (
              <p className="text-xs opacity-65 mt-0.5">
                Nama Profil: <span className="font-medium">{contact.name}</span>
              </p>
            )}
            <p className="text-[11px] mt-1 font-medium">
              {isOnline ? (
                <span className="text-emerald-500">Sedang Online</span>
              ) : lastSeen ? (
                <span className="opacity-65">Dilihat {formatLastSeen(lastSeen)}</span>
              ) : (
                <span className="opacity-60">Offline</span>
              )}
            </p>

            <button
              type="button"
              onClick={() => onCopyPin(contact.pin)}
              className="mt-2.5 px-3 py-1 rounded-full jelly-glass font-mono text-xs text-sky-500 font-semibold inline-flex items-center gap-1.5"
            >
              <span>{contact.pin}</span>
              <i className="fa-regular fa-copy text-[10px]"></i>
            </button>

            <div className="grid grid-cols-3 gap-2 w-full mt-4">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditNickname();
                }}
                className="jelly-glass rounded-2xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-semibold hover:brightness-105 jelly-press"
              >
                <i className="fa-solid fa-pen text-sky-500 text-sm"></i>
                <span>Ubah Nama</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartVoiceCall();
                }}
                className="jelly-glass rounded-2xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-semibold hover:brightness-105 jelly-press"
              >
                <i className="fa-solid fa-phone text-emerald-500 text-sm"></i>
                <span>Telepon</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                className="jelly-glass rounded-2xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] font-semibold hover:brightness-105 jelly-press"
              >
                <i
                  className={`fa-solid ${
                    contact.isMuted ? 'fa-bell-slash text-amber-500' : 'fa-bell text-indigo-500'
                  } text-sm`}
                ></i>
                <span>{contact.isMuted ? 'Dibisukan' : 'Bisukan'}</span>
              </button>
            </div>
          </div>

          {/* Preferences */}
          <div className="jelly-glass rounded-[26px] overflow-hidden divide-y divide-slate-400/15">
            <button
              type="button"
              onClick={onTogglePin}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium hover:bg-white/20 transition"
            >
              <span className="flex items-center gap-2.5">
                <i className="fa-solid fa-thumbtack text-sky-500 w-4"></i>
                <span>Sematkan Obrolan di Atas</span>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                  contact.isPinned ? 'bg-sky-500 text-white' : 'bg-slate-400/20 opacity-70'
                }`}
              >
                {contact.isPinned ? 'Aktif' : 'Mati'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleStarredFilter();
                onClose();
              }}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium hover:bg-white/20 transition"
            >
              <span className="flex items-center gap-2.5">
                <i className="fa-solid fa-star text-amber-500 w-4"></i>
                <span>Pesan Berbintang</span>
              </span>
              <span className="text-[11px] opacity-70 font-mono">{starredCount}</span>
            </button>

            <div className="px-4 py-3 space-y-2">
              <div className="flex items-center gap-2.5 text-xs font-medium">
                <i className="fa-regular fa-hourglass-half text-indigo-500 w-4"></i>
                <span>Pesan Menghilang Otomatis</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {([0, 30, 300, 86400] as DisappearingTimer[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onSetDisappearingTimer(sec)}
                    className={`py-1.5 rounded-full text-[11px] font-semibold transition ${
                      disappearingTimer === sec
                        ? 'bg-sky-500 text-white shadow-xs'
                        : 'jelly-glass opacity-80 hover:opacity-100'
                    }`}
                  >
                    {sec === 0 ? 'Mati' : sec === 30 ? '30 dtk' : sec === 300 ? '5 mnt' : '24 jam'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Danger Actions */}
          <div className="jelly-glass rounded-[26px] overflow-hidden divide-y divide-slate-400/15">
            <button
              type="button"
              onClick={() => {
                onClearHistory();
                onClose();
              }}
              className="w-full px-4 py-3 text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-white/20"
            >
              <i className="fa-solid fa-broom opacity-70 w-4"></i>
              <span>Bersihkan Riwayat Obrolan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleBlock();
                onClose();
              }}
              className="w-full px-4 py-3 text-left text-xs font-semibold text-rose-500 flex items-center gap-2.5 hover:bg-rose-500/10"
            >
              <i className="fa-solid fa-ban w-4"></i>
              <span>{contact.isBlocked ? 'Buka Blokir Kontak' : 'Blokir Kontak Ini'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

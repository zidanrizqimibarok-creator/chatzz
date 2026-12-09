import React from 'react';

interface Props {
  isOpen: boolean;
  currentAvatar: string;
  onClose: () => void;
  onSelect: (avatarUrl: string) => void;
}

const AVATARS = [
  { id: 'robot', icon: 'fa-robot', bg: 'from-sky-400 to-blue-600', label: 'Bot' },
  { id: 'cat', icon: 'fa-cat', bg: 'from-rose-400 to-pink-600', label: 'Kucing' },
  { id: 'gamepad', icon: 'fa-gamepad', bg: 'from-indigo-400 to-violet-600', label: 'Gamer' },
  { id: 'user-ninja', icon: 'fa-user-ninja', bg: 'from-slate-600 to-slate-800', label: 'Ninja' },
  { id: 'rocket', icon: 'fa-rocket', bg: 'from-amber-400 to-orange-600', label: 'Roket' },
  { id: 'skull', icon: 'fa-bolt', bg: 'from-emerald-400 to-teal-600', label: 'Vibe' },
  { id: 'headphones', icon: 'fa-headphones', bg: 'from-cyan-400 to-sky-600', label: 'Musik' },
  { id: 'ghost', icon: 'fa-ghost', bg: 'from-purple-400 to-fuchsia-600', label: 'Hantu' },
];

export const AvatarPickerModal: React.FC<Props> = ({
  isOpen,
  currentAvatar,
  onClose,
  onSelect,
}) => {
  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold">Pilih Avatar</h3>
          <button
            onClick={onClose}
            className="text-[13px] text-sky-500 font-bold w-12 text-right"
          >
            Tutup
          </button>
        </div>

        <div className="p-5 grid grid-cols-4 gap-3">
          {AVATARS.map((av) => {
            const isSelected = currentAvatar === av.id;
            return (
              <button
                key={av.id}
                onClick={() => {
                  onSelect(av.id);
                  onClose();
                }}
                className={`flex flex-col items-center p-2.5 rounded-[22px] transition jelly-press ${
                  isSelected
                    ? 'bg-sky-500/15 ring-2 ring-sky-500'
                    : 'jelly-glass hover:brightness-105'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-full bg-gradient-to-br ${av.bg} flex items-center justify-center text-white text-base mb-1.5 shadow-sm border border-white/50`}
                >
                  <i className={`fa-solid ${av.icon}`}></i>
                </div>
                <span className="text-[11px] font-semibold truncate max-w-full">
                  {av.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

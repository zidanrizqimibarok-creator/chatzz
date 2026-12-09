import React from 'react';

interface Props {
  isOpen: boolean;
  currentAvatar: string;
  onClose: () => void;
  onSelect: (avatarUrl: string) => void;
}

const AVATARS = [
  { id: 'robot', icon: 'fa-robot', bg: 'bg-[#007aff]', label: 'Bot' },
  { id: 'cat', icon: 'fa-cat', bg: 'bg-[#ff2d55]', label: 'Kucing' },
  { id: 'gamepad', icon: 'fa-gamepad', bg: 'bg-[#5856d6]', label: 'Gamer' },
  { id: 'user-ninja', icon: 'fa-user-ninja', bg: 'bg-[#1c1c1e]', label: 'Ninja' },
  { id: 'rocket', icon: 'fa-rocket', bg: 'bg-[#ff9500]', label: 'Roket' },
  { id: 'skull', icon: 'fa-skull', bg: 'bg-[#34c759]', label: 'Vibe' },
  { id: 'headphones', icon: 'fa-headphones', bg: 'bg-[#32ade6]', label: 'Musik' },
  { id: 'ghost', icon: 'fa-ghost', bg: 'bg-[#af52de]', label: 'Hantu' },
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
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Pilih Avatar</h3>
          <button
            onClick={onClose}
            className="text-[14px] text-[#007aff] font-semibold w-12 text-right"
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
                className={`flex flex-col items-center p-2.5 rounded-2xl transition active:scale-95 ${
                  isSelected
                    ? 'bg-[#007aff]/10 ring-2 ring-[#007aff]'
                    : 'bg-[#f2f2f7] hover:bg-[#e5e5ea]'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-full ${av.bg} flex items-center justify-center text-white text-base mb-1.5`}
                >
                  <i className={`fa-solid ${av.icon}`}></i>
                </div>
                <span className="text-[11px] font-medium text-[#1c1c1e] truncate max-w-full">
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

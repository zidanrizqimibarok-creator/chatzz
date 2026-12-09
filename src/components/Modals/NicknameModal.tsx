import React, { useState, useEffect } from 'react';

interface Props {
  isOpen: boolean;
  pin: string;
  currentNickname: string;
  onClose: () => void;
  onSave: (pin: string, newNickname: string) => void;
}

export const NicknameModal: React.FC<Props> = ({
  isOpen,
  pin,
  currentNickname,
  onClose,
  onSave,
}) => {
  const [nickname, setNickname] = useState(currentNickname);

  useEffect(() => {
    setNickname(currentNickname);
  }, [currentNickname, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(pin, nickname.trim());
    onClose();
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 pt-4 pb-3 border-b border-black/[0.06] flex items-center justify-between">
          <button onClick={onClose} className="text-[14px] text-[#007aff] font-medium">
            Batal
          </button>
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Nama Panggilan</h3>
          <button onClick={handleSave} className="text-[14px] text-[#007aff] font-semibold">
            Simpan
          </button>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-[12px] text-[#8e8e93]">
            Nama alias khusus untuk kontak <span className="font-mono font-semibold text-[#1c1c1e]">{pin}</span>
          </p>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Masukkan nama panggilan..."
            maxLength={24}
            className="ios-input"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
          />
          <button onClick={handleSave} className="ios-btn-primary w-full">
            Simpan Nama
          </button>
        </div>
      </div>
    </div>
  );
};

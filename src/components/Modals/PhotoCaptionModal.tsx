import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onSend: (imageSrc: string, caption: string) => void;
}

export const PhotoCaptionModal: React.FC<Props> = ({
  isOpen,
  imageSrc,
  onClose,
  onSend,
}) => {
  const [caption, setCaption] = useState('');

  if (!isOpen || !imageSrc) return null;

  const handleSend = () => {
    onSend(imageSrc, caption.trim());
    setCaption('');
    onClose();
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <button onClick={onClose} className="text-[14px] text-[#007aff] font-medium">
            Batal
          </button>
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Keterangan Media</h3>
          <button onClick={handleSend} className="text-[14px] text-[#007aff] font-semibold">
            Kirim
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="w-full max-h-52 bg-[#f2f2f7] rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={imageSrc} alt="Preview" className="max-h-52 object-contain" />
          </div>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Tulis keterangan (opsional)..."
            maxLength={100}
            className="ios-input"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
          />
          <button onClick={handleSend} className="ios-btn-primary w-full">
            Kirim
          </button>
        </div>
      </div>
    </div>
  );
};

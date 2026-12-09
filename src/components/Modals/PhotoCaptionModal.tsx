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
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <button onClick={onClose} className="text-[13px] text-sky-500 font-semibold">
            Batal
          </button>
          <h3 className="text-[15px] font-bold">Keterangan Media</h3>
          <button onClick={handleSend} className="text-[13px] text-sky-500 font-bold">
            Kirim
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="w-full max-h-52 jelly-glass rounded-[22px] overflow-hidden flex items-center justify-center">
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

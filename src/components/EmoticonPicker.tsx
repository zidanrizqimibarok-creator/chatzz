import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (emoticon: string) => void;
  onSendSticker?: (emoji: string) => void;
}

const STICKER_CATEGORIES: { label: string; emojis: string[] }[] = [
  {
    label: 'Ekspresi & Hati',
    emojis: [
      '☺️', '😊', '🥰', '😍', '😘', '🤗', '😇', '🥹',
      '😂', '🤣', '😎', '🤔', '🥺', '😭', '🤯', '🥳',
      '😴', '🫡', '👀', '💀', '❤️', '💖', '🫶', '✨',
    ],
  },
  {
    label: 'Gestur & Aksi',
    emojis: [
      '👋', '👍', '👏', '🙌', '🙏', '🤝', '✌️', '🔥',
      '⚡', '🎉', '💯', '🚀', '☕', '🎵', '🌟', '💎',
    ],
  },
];

export const EmoticonPicker: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelect,
  onSendSticker,
}) => {
  const [sendMode, setSendMode] = useState<'sticker' | 'text'>(
    onSendSticker ? 'sticker' : 'text'
  );

  if (!isOpen) return null;

  const handlePick = (emoji: string) => {
    if (sendMode === 'sticker' && onSendSticker) {
      onSendSticker(emoji);
      onClose();
    } else {
      onSelect(emoji);
    }
  };

  return (
    <div className="absolute bottom-14 left-2 sm:left-3 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.14)] border border-black/[0.08] p-3 w-72 z-30 animate-fade-in-slide select-none">
      <div className="flex justify-between items-center mb-2.5 pb-2 border-b border-black/[0.06]">
        {onSendSticker ? (
          <div className="flex items-center gap-0.5 p-0.5 bg-[#767680]/[0.12] rounded-[9px]">
            <button
              type="button"
              onClick={() => setSendMode('sticker')}
              className={`px-2.5 py-1 rounded-[7px] text-[11px] font-semibold transition ${
                sendMode === 'sticker'
                  ? 'bg-white text-[#1c1c1e] shadow-xs'
                  : 'text-[#8e8e93] hover:text-[#1c1c1e]'
              }`}
            >
              Kirim Stiker
            </button>
            <button
              type="button"
              onClick={() => setSendMode('text')}
              className={`px-2.5 py-1 rounded-[7px] text-[11px] font-semibold transition ${
                sendMode === 'text'
                  ? 'bg-white text-[#1c1c1e] shadow-xs'
                  : 'text-[#8e8e93] hover:text-[#1c1c1e]'
              }`}
            >
              Sisipkan
            </button>
          </div>
        ) : (
          <span className="text-xs font-semibold text-[#1c1c1e]">Stiker & Emoji</span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#8e8e93] flex items-center justify-center text-sm font-semibold"
        >
          &times;
        </button>
      </div>

      <div className="space-y-3 max-h-60 overflow-y-auto pr-0.5">
        {STICKER_CATEGORIES.map((cat) => (
          <div key={cat.label}>
            <span className="text-[11px] font-medium text-[#8e8e93] block mb-1.5">
              {cat.label}
            </span>
            <div className="grid grid-cols-8 gap-1">
              {cat.emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handlePick(emoji)}
                  className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-[#f2f2f7] active:scale-110 transition-transform text-xl cursor-pointer"
                  title={
                    sendMode === 'sticker'
                      ? `Kirim stiker animasi ${emoji}`
                      : `Tambahkan ${emoji}`
                  }
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-[#8e8e93] mt-2.5 pt-2 border-t border-black/[0.06]">
        {sendMode === 'sticker'
          ? 'Ketuk emoji untuk kirim sebagai stiker animasi iMessage.'
          : 'Kirim 1–3 emoji saja untuk animasi stiker otomatis.'}
      </p>
    </div>
  );
};

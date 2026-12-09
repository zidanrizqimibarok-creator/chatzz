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
    <div className="absolute bottom-14 left-2 sm:left-3 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 w-72 z-30 animate-fade-in-slide select-none">
      <div className="flex justify-between items-center mb-2.5 pb-2 border-b border-slate-100">
        {onSendSticker ? (
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSendMode('sticker')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                sendMode === 'sticker'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Kirim Stiker
            </button>
            <button
              type="button"
              onClick={() => setSendMode('text')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                sendMode === 'text'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sisipkan
            </button>
          </div>
        ) : (
          <span className="text-xs font-semibold text-slate-700">Stiker & Emoji</span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center text-sm"
        >
          &times;
        </button>
      </div>

      <div className="space-y-3 max-h-60 overflow-y-auto pr-0.5">
        {STICKER_CATEGORIES.map((cat) => (
          <div key={cat.label}>
            <span className="text-[11px] font-medium text-slate-400 block mb-1.5">
              {cat.label}
            </span>
            <div className="grid grid-cols-8 gap-1">
              {cat.emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handlePick(emoji)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 active:scale-110 transition-transform text-xl"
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

      <p className="text-[10px] text-slate-400 mt-2.5 pt-2 border-t border-slate-100">
        {sendMode === 'sticker'
          ? 'Ketuk emoji mana saja untuk kirim sebagai stiker animasi besar. Semua emoji keyboard juga otomatis menjadi stiker!'
          : 'Kirim 1–3 emoji saja tanpa teks untuk memicu animasi stiker otomatis.'}
      </p>
    </div>
  );
};

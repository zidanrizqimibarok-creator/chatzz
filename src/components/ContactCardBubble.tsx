import React from 'react';

export interface SharedContactPayload {
  pin: string;
  name: string;
}

export function parseContactCardMessage(text: string): SharedContactPayload | null {
  if (!text || !text.startsWith('[CONTACT]:')) return null;
  try {
    const parsed = JSON.parse(text.slice(10));
    if (parsed && parsed.pin && parsed.name) {
      return { pin: String(parsed.pin), name: String(parsed.name) };
    }
    return null;
  } catch {
    return null;
  }
}

interface Props {
  card: SharedContactPayload;
  isMe?: boolean;
  onStartChat?: (pin: string, name: string) => void;
}

export const ContactCardBubble: React.FC<Props> = ({ card, isMe = false, onStartChat }) => {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`min-w-[205px] rounded-[20px] p-2.5 space-y-2 border ${
        isMe
          ? 'bg-white/15 border-white/30 text-white'
          : 'bg-white/65 border-white/80 text-slate-900'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
            isMe ? 'bg-white/25 text-white' : 'bg-sky-500/15 text-sky-600'
          }`}
        >
          {card.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold truncate">{card.name}</div>
          <div className="text-[10px] font-mono opacity-80 truncate">{card.pin}</div>
        </div>
      </div>

      {onStartChat && (
        <button
          type="button"
          onClick={() => onStartChat(card.pin, card.name)}
          className={`w-full py-1.5 rounded-full text-[11px] font-semibold transition cursor-pointer ${
            isMe
              ? 'bg-white text-sky-600 hover:bg-white/90'
              : 'bg-sky-500 text-white hover:bg-sky-600'
          }`}
        >
          Buka Obrolan
        </button>
      )}
    </div>
  );
};

import React, { useEffect, useRef } from 'react';

interface Props {
  isOpen: boolean;
  onSelect: (emoji: string) => void;
  onClose: () => void;
  isMe?: boolean;
}

const POPULAR_REACTIONS = ['❤️', '👍', '😂', '😮', '😢', '🔥', '👏', '🎉'];

export const ReactionPicker: React.FC<Props> = ({ isOpen, onSelect, onClose, isMe }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className={`absolute -top-11 ${
        isMe ? 'right-0' : 'left-0'
      } bg-white/95 backdrop-blur-xl rounded-full px-2.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.14)] border border-black/[0.08] flex items-center gap-1.5 z-30 animate-fade-in-slide`}
    >
      {POPULAR_REACTIONS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(emoji);
            onClose();
          }}
          className="hover:scale-125 active:scale-95 transition-transform text-base p-1 rounded-full hover:bg-[#f2f2f7]"
          title={`React ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

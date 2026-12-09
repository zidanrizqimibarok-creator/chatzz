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
      className={`absolute -top-12 ${
        isMe ? 'right-0' : 'left-0'
      } jelly-glass rounded-full px-2.5 py-1.5 flex items-center gap-1 z-30 animate-fade-in-slide`}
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
          className="hover:scale-125 active:scale-95 transition-transform text-base w-8 h-8 rounded-full jelly-row flex items-center justify-center"
          title={`React ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

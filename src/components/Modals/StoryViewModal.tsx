import React from 'react';
import { Story } from '../../types';

interface Props {
  story: Story | null;
  onClose: () => void;
}

export const StoryViewModal: React.FC<Props> = ({ story, onClose }) => {
  if (!story) return null;

  const timeAgo = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 60000);
    if (diff < 1) return 'Baru saja';
    if (diff < 60) return `${diff} menit lalu`;
    const hours = Math.floor(diff / 60);
    return `${hours} jam lalu`;
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-slate-400/15">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white flex items-center justify-center font-semibold text-sm shrink-0 shadow-sm border border-white/50">
              {story.senderName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-[15px] truncate leading-tight">
                {story.senderName}
              </h4>
              <div className="flex items-center gap-1.5 text-[11px] opacity-65 mt-0.5">
                <span className="font-mono">{story.sender}</span>
                <span>·</span>
                <span>{timeAgo(story.timestamp)}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full jelly-glass flex items-center justify-center transition shrink-0 jelly-press"
            aria-label="Tutup"
          >
            <i className="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        {/* Story Card Content */}
        <div className="p-6">
          <div className="jelly-glass rounded-[26px] p-6 min-h-[140px] flex items-center justify-center text-center">
            <p className="text-[17px] font-medium leading-relaxed">
              &ldquo;{story.text}&rdquo;
            </p>
          </div>
        </div>

        <div className="px-5 pb-5 flex items-center justify-between text-xs opacity-75">
          <span className="flex items-center gap-1.5">
            <i className="fa-regular fa-clock text-sky-500"></i>
            <span>Aktif 24 jam</span>
          </span>
          <button onClick={onClose} className="ios-btn-secondary !min-h-[38px] !py-1.5 !px-4">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

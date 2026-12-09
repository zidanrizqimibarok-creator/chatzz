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
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-black/[0.06]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#007aff] text-white flex items-center justify-center font-semibold text-sm shrink-0">
              {story.senderName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-[15px] text-[#1c1c1e] truncate leading-tight">
                {story.senderName}
              </h4>
              <div className="flex items-center gap-1.5 text-[11px] text-[#8e8e93] mt-0.5">
                <span className="font-mono">{story.sender}</span>
                <span>•</span>
                <span>{timeAgo(story.timestamp)}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#8e8e93] flex items-center justify-center transition shrink-0"
            aria-label="Tutup"
          >
            <i className="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        {/* Story Card Content */}
        <div className="p-6">
          <div className="bg-[#f2f2f7] rounded-2xl p-6 min-h-[140px] flex items-center justify-center text-center">
            <p className="text-[17px] font-medium text-[#1c1c1e] leading-relaxed">
              &ldquo;{story.text}&rdquo;
            </p>
          </div>
        </div>

        <div className="px-5 pb-5 flex items-center justify-between text-[12px] text-[#8e8e93]">
          <span className="flex items-center gap-1.5">
            <i className="fa-regular fa-clock text-[#007aff]"></i>
            <span>Aktif 24 jam</span>
          </span>
          <button onClick={onClose} className="ios-btn-secondary !min-h-[36px] !py-1.5 !px-4">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

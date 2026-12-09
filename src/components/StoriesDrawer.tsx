import React, { useRef, useState } from 'react';
import { Story } from '../types';

interface Props {
  isOpen: boolean;
  stories: Story[];
  myPin?: string;
  myName?: string;
  onClose: () => void;
  onOpenAddStory: () => void;
  onViewStory: (story: Story) => void;
}

export const StoriesDrawer: React.FC<Props> = ({
  isOpen,
  stories,
  myPin,
  myName,
  onClose,
  onOpenAddStory,
  onViewStory,
}) => {
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchEndY - touchStartY;
    if (diff > 50) {
      onClose();
    }
    setTouchStartY(null);
  };

  const myStories = stories.filter((s) => s.sender === myPin);
  const contactStories = stories.filter((s) => s.sender !== myPin);

  return (
    <div
      className="ios-backdrop z-40"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="ios-sheet-wide p-5"
      >
        {/* Swipe Down Handle */}
        <div
          onClick={onClose}
          className="flex flex-col items-center cursor-pointer py-1 mb-3"
          title="Geser atau klik untuk kembali ke obrolan"
        >
          <div className="w-10 h-1 bg-[#d1d1d6] rounded-full mb-2"></div>
          <span className="text-[11px] text-[#8e8e93] font-medium flex items-center gap-1.5">
            <i className="fa-solid fa-chevron-down text-[10px]"></i>
            <span>Geser ke bawah untuk kembali</span>
          </span>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div>
            <h2 className="text-base font-bold text-[#1c1c1e]">Status Cerita</h2>
            <p className="text-[11px] text-[#8e8e93]">Ketuk gelembung untuk melihat status 24 jam</p>
          </div>
          <button
            onClick={onOpenAddStory}
            className="min-h-[36px] px-3.5 bg-[#007aff] hover:bg-[#0066d6] text-white rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <i className="fa-solid fa-plus text-[10px]"></i>
            <span>Buat Status</span>
          </button>
        </div>

        {/* Stories Bubbles Grid */}
        <div className="overflow-y-auto max-h-[60dvh] py-2">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 p-2 justify-items-center">
            {/* User's Own Story Bubble */}
            <div
              onClick={() => {
                if (myStories.length > 0) {
                  onViewStory(myStories[0]);
                } else {
                  onOpenAddStory();
                }
              }}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div className="relative">
                <div
                  className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full p-[2.5px] transition ${
                    myStories.length > 0
                      ? 'ring-2 ring-[#007aff] bg-white'
                      : 'border-2 border-dashed border-[#c7c7cc] bg-[#f2f2f7]'
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-[#f2f2f7] flex items-center justify-center font-bold text-lg text-[#1c1c1e]">
                    {myName ? myName.charAt(0).toUpperCase() : 'A'}
                  </div>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#007aff] border-2 border-white text-white flex items-center justify-center text-xs font-bold">
                  {myStories.length > 0 ? (
                    <i className="fa-solid fa-eye text-[10px]"></i>
                  ) : (
                    <i className="fa-solid fa-plus text-[10px]"></i>
                  )}
                </div>
              </div>
              <span className="text-xs font-semibold text-[#1c1c1e] text-center">
                Status Saya
              </span>
              <span className="text-[10px] text-[#8e8e93] text-center leading-none">
                {myStories.length > 0 ? `${myStories.length} aktif` : 'Tambah cerita'}
              </span>
            </div>

            {/* Contacts Story Bubbles */}
            {contactStories.map((story) => (
              <div
                key={story.timestamp}
                onClick={() => onViewStory(story)}
                className="flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <div className="relative">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full p-[2.5px] ring-2 ring-[#007aff] bg-white">
                    <div className="w-full h-full rounded-full bg-[#007aff]/10 flex items-center justify-center font-bold text-base text-[#007aff]">
                      {story.senderName.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#34c759] border-2 border-white"></span>
                </div>
                <span className="text-xs font-semibold text-[#1c1c1e] truncate max-w-[80px] text-center">
                  {story.senderName}
                </span>
                <span className="text-[10px] text-[#8e8e93] truncate max-w-[80px] text-center">
                  {new Date(story.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>

          {contactStories.length === 0 && myStories.length === 0 && (
            <div className="text-center py-8 px-4">
              <div className="w-14 h-14 rounded-full bg-[#f2f2f7] text-[#8e8e93] flex items-center justify-center mx-auto mb-3 text-xl">
                <i className="fa-regular fa-circle-play"></i>
              </div>
              <h4 className="text-sm font-semibold text-[#1c1c1e] mb-1">Belum Ada Status Cerita</h4>
              <p className="text-xs text-[#8e8e93] max-w-xs mx-auto mb-4">
                Buat status singkat yang otomatis hilang setelah 24 jam.
              </p>
              <button
                onClick={onOpenAddStory}
                className="ios-btn-primary mx-auto"
              >
                Posting Cerita Pertama
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  currentSong: string;
  onClose: () => void;
  onSave: (song: string) => void;
}

const PRESET_SONGS = [
  'Linkin Park - In The End',
  'Avril Lavigne - Complicated',
  'Sheila On 7 - Dan',
  'Green Day - Boulevard of Broken Dreams',
  'Coldplay - The Scientist',
  'Dewa 19 - Kangen',
  'Evanescence - Bring Me To Life',
  'Peterpan - Ada Apa Denganmu',
];

export const NowPlayingModal: React.FC<Props> = ({
  isOpen,
  currentSong,
  onClose,
  onSave,
}) => {
  const [song, setSong] = useState(currentSong);

  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <button onClick={onClose} className="text-[14px] text-[#007aff] font-medium">
            Batal
          </button>
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Sedang Diputar</h3>
          <button
            onClick={() => {
              onSave(song.trim());
              onClose();
            }}
            className="text-[14px] text-[#007aff] font-semibold"
          >
            Pasang
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-1.5">
              Judul Lagu &amp; Artis
            </label>
            <input
              type="text"
              value={song}
              onChange={(e) => setSong(e.target.value)}
              placeholder="Contoh: Dewa 19 - Kangen"
              maxLength={40}
              className="ios-input"
              autoFocus
            />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-2">
              Pilihan Populer
            </span>
            <div className="bg-[#f2f2f7] rounded-2xl overflow-hidden divide-y divide-black/[0.05] max-h-48 overflow-y-auto">
              {PRESET_SONGS.map((preset) => (
                <button
                  key={preset}
                  onClick={() => setSong(preset)}
                  className={`w-full text-left text-[13px] px-3.5 py-2.5 flex items-center justify-between transition ${
                    song === preset ? 'bg-[#007aff]/10 text-[#007aff] font-semibold' : 'text-[#1c1c1e] hover:bg-black/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <i className="fa-solid fa-music text-xs text-[#ff2d55]"></i>
                    <span className="truncate">{preset}</span>
                  </div>
                  {song === preset && <i className="fa-solid fa-check text-xs"></i>}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5">
            {currentSong && (
              <button
                onClick={() => {
                  onSave('');
                  onClose();
                }}
                className="ios-btn-secondary !text-[#ff3b30]"
              >
                Hapus
              </button>
            )}
            <button
              onClick={() => {
                onSave(song.trim());
                onClose();
              }}
              className="ios-btn-primary flex-1"
            >
              Pasang Status Musik
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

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
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <button onClick={onClose} className="text-[13px] text-sky-500 font-semibold">
            Batal
          </button>
          <h3 className="text-[15px] font-bold">Sedang Diputar</h3>
          <button
            onClick={() => {
              onSave(song.trim());
              onClose();
            }}
            className="text-[13px] text-sky-500 font-bold"
          >
            Pasang
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-[11px] font-semibold opacity-65 block mb-1.5 px-1">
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
            <span className="text-[11px] font-semibold opacity-65 block mb-2 px-1">
              Pilihan Populer
            </span>
            <div className="jelly-glass rounded-[24px] overflow-hidden divide-y divide-slate-400/15 max-h-48 overflow-y-auto">
              {PRESET_SONGS.map((preset) => (
                <button
                  key={preset}
                  onClick={() => setSong(preset)}
                  className={`w-full text-left text-[13px] px-3.5 py-2.5 flex items-center justify-between jelly-row transition ${
                    song === preset ? 'bg-sky-500/12 text-sky-500 font-semibold' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <i className="fa-solid fa-music text-xs text-rose-500"></i>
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
                className="ios-btn-secondary !text-rose-500"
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

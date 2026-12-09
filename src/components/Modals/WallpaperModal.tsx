import React from 'react';

export interface WallpaperOption {
  id: string;
  name: string;
  category: string;
  style: React.CSSProperties;
  description: string;
}

export const WALLPAPER_PRESETS: WallpaperOption[] = [
  {
    id: 'ios-clean',
    name: 'iMessage Putih Bersih',
    category: 'iMessage',
    style: {
      backgroundColor: '#ffffff',
    },
    description: 'Latar putih bersih khas Apple Messages',
  },
  {
    id: 'ios-minimal',
    name: 'iOS Abu Lembut',
    category: 'iMessage',
    style: {
      backgroundColor: '#f2f2f7',
    },
    description: 'Minimalis abu-abu terang khas iOS',
  },
  {
    id: 'ios-sky',
    name: 'Biru Awan Halus',
    category: 'Modern',
    style: {
      background: 'linear-gradient(180deg, #f4f9ff 0%, #eaf3ff 100%)',
    },
    description: 'Gradien biru lembut dan bersih',
  },
  {
    id: 'emerald-serene',
    name: 'Sage Pastel',
    category: 'Modern',
    style: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    },
    description: 'Nuansa hijau sage sejuk dan nyaman',
  },
  {
    id: 'sakura-blush',
    name: 'Lavender Pastel',
    category: 'Modern',
    style: {
      background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
    },
    description: 'Sentuhan pastel elegan dan tenang',
  },
  {
    id: 'telegram-night',
    name: 'Mode Malam Gelap',
    category: 'Gelap',
    style: {
      backgroundColor: '#000000',
    },
    description: 'Hitam pekat OLED untuk malam hari',
  },
];

interface Props {
  isOpen: boolean;
  activeWallpaperId: string;
  onClose: () => void;
  onSelectWallpaper: (wallpaperId: string) => void;
}

export const WallpaperModal: React.FC<Props> = ({
  isOpen,
  activeWallpaperId,
  onClose,
  onSelectWallpaper,
}) => {
  if (!isOpen) return null;

  const categories = Array.from(new Set(WALLPAPER_PRESETS.map((w) => w.category)));

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet-wide p-5">
        <div className="w-10 h-1 bg-[#d1d1d6] rounded-full mx-auto sm:hidden -mt-2 mb-3"></div>

        {/* Header */}
        <div className="flex justify-between items-center pb-3 border-b border-black/[0.06]">
          <div>
            <h3 className="font-bold text-sm text-[#1c1c1e]">Latar Obrolan</h3>
            <p className="text-[11px] text-[#8e8e93]">Pilih tampilan latar percakapan</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#8e8e93] flex items-center justify-center text-sm font-semibold transition"
          >
            &times;
          </button>
        </div>

        {/* Wallpaper Grid */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4">
          {categories.map((cat) => (
            <div key={cat} className="space-y-2">
              <span className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider px-0.5">
                {cat}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {WALLPAPER_PRESETS.filter((w) => w.category === cat).map((wp) => {
                  const isSelected = activeWallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      onClick={() => {
                        onSelectWallpaper(wp.id);
                        onClose();
                      }}
                      className={`relative rounded-2xl overflow-hidden border text-left transition-all p-2.5 flex flex-col justify-between h-28 group cursor-pointer ${
                        isSelected
                          ? 'border-[#007aff] ring-2 ring-[#007aff]/25'
                          : 'border-black/[0.08] hover:border-black/20'
                      }`}
                      style={wp.style}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[10px] font-semibold bg-white/90 text-[#1c1c1e] backdrop-blur-sm px-2 py-0.5 rounded-lg border border-black/[0.06]">
                          {wp.name}
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#007aff] text-white flex items-center justify-center text-[10px] shrink-0">
                            <i className="fa-solid fa-check"></i>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 w-full pointer-events-none">
                        <div className="bg-[#e9e9eb] text-[8px] font-medium text-[#1c1c1e] px-2 py-0.5 rounded-lg rounded-bl-xs w-3/4 truncate">
                          Halo! 👋
                        </div>
                        <div className="bg-[#007aff] text-[8px] font-medium text-white px-2 py-0.5 rounded-lg rounded-br-xs w-3/4 ml-auto truncate text-right">
                          Kabar baik!
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-black/[0.06] flex justify-end">
          <button onClick={onClose} className="ios-btn-primary w-full">
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};

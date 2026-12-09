import React from 'react';

interface Props {
  src: string | null;
  onClose: () => void;
}

export const ImageModal: React.FC<Props> = ({ src, onClose }) => {
  if (!src) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold">Pratinjau Media</h3>
          <button
            onClick={onClose}
            className="text-[13px] text-sky-500 font-bold w-12 text-right"
          >
            Tutup
          </button>
        </div>
        <div className="p-4 flex flex-col items-center gap-3">
          <img
            src={src}
            alt="Preview"
            className="max-h-[65dvh] max-w-full object-contain rounded-[24px] jelly-glass"
          />
          <a
            href={src}
            download={`lumo_media_${Date.now()}.png`}
            className="ios-btn-primary w-full"
          >
            <i className="fa-solid fa-download text-xs"></i>
            <span>Unduh Gambar</span>
          </a>
        </div>
      </div>
    </div>
  );
};

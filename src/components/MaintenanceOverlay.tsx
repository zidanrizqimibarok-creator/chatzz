import React from 'react';

interface Props {
  isOpen: boolean;
}

export const MaintenanceOverlay: React.FC<Props> = ({ isOpen }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-white/95 backdrop-blur-2xl z-[100] flex flex-col items-center justify-center p-6 text-center text-[#1c1c1e]">
      <div className="w-14 h-14 rounded-full bg-[#007aff]/10 text-[#007aff] flex items-center justify-center mb-4">
        <i className="fa-solid fa-spinner text-xl animate-spin"></i>
      </div>
      <h2 className="text-sm font-bold text-[#1c1c1e] mb-1.5">
        MOHON TUNGGU PEMBERITAHUAN PUSAT
      </h2>
      <p className="text-xs text-[#8e8e93] max-w-xs">
        Sistem sedang disinkronisasi ulang untuk menjaga kestabilan koneksi.
      </p>
    </div>
  );
};

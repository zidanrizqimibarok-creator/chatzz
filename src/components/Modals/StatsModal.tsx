import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  myPin: string;
  contactCount: number;
  totalMessages: number;
  totalPings: number;
  totalVoiceNotes: number;
}

export const StatsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  myPin,
  contactCount,
  totalMessages,
  totalPings,
  totalVoiceNotes,
}) => {
  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Statistik Obrolan</h3>
          <button
            onClick={onClose}
            className="text-[14px] text-[#007aff] font-semibold w-12 text-right"
          >
            Tutup
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-[#f2f2f7] p-3.5 rounded-2xl text-center">
              <div className="text-xl font-bold text-[#007aff] tabular-nums">{totalMessages}</div>
              <div className="text-[11px] font-medium text-[#8e8e93] mt-0.5">Pesan</div>
            </div>
            <div className="bg-[#f2f2f7] p-3.5 rounded-2xl text-center">
              <div className="text-xl font-bold text-[#ff3b30] tabular-nums">{totalPings}</div>
              <div className="text-[11px] font-medium text-[#8e8e93] mt-0.5">Buzzer PING</div>
            </div>
            <div className="bg-[#f2f2f7] p-3.5 rounded-2xl text-center">
              <div className="text-xl font-bold text-[#5856d6] tabular-nums">{totalVoiceNotes}</div>
              <div className="text-[11px] font-medium text-[#8e8e93] mt-0.5">Pesan Suara</div>
            </div>
            <div className="bg-[#f2f2f7] p-3.5 rounded-2xl text-center">
              <div className="text-xl font-bold text-[#34c759] tabular-nums">{contactCount}</div>
              <div className="text-[11px] font-medium text-[#8e8e93] mt-0.5">Kontak</div>
            </div>
          </div>

          <div className="bg-[#f2f2f7] rounded-2xl p-3.5 text-[12px] space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[#8e8e93]">ID Lumo</span>
              <span className="font-mono font-semibold text-[#1c1c1e]">{myPin}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#8e8e93]">Penyimpanan</span>
              <span className="font-medium text-[#1c1c1e]">LocalVault IndexedDB</span>
            </div>
          </div>

          <button onClick={onClose} className="ios-btn-primary w-full">
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};

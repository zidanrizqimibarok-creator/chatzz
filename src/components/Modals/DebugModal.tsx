import React, { useEffect, useRef } from 'react';

interface Props {
  isOpen: boolean;
  logs: string[];
  onClose: () => void;
}

export const DebugModal: React.FC<Props> = ({ isOpen, logs, onClose }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, logs]);

  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Aktivitas Sistem</h3>
          <button
            onClick={onClose}
            className="text-[14px] text-[#007aff] font-semibold w-12 text-right"
          >
            Tutup
          </button>
        </div>

        <div className="p-4">
          <div
            ref={scrollRef}
            className="h-64 overflow-y-auto space-y-1.5 bg-[#f2f2f7] p-3 rounded-2xl font-mono text-[11px] text-[#3a3a3c]"
          >
            {logs.length === 0 ? (
              <div className="text-[#8e8e93] italic text-center py-8">Belum ada aktivitas.</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="leading-relaxed break-words">
                  {log
                    .replace(/MQTT/gi, 'Lumo')
                    .replace(/EMQX/gi, 'Cloud')
                    .replace(/WSS 8084/gi, 'SSL')
                    .replace(/Firebase/gi, 'Backup')}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { NotificationSound } from '../../types';
import { playNotificationSound } from '../../utils/sound';

interface Props {
  isOpen: boolean;
  currentSound: NotificationSound;
  onClose: () => void;
  onSelect: (sound: NotificationSound) => void;
}

const SOUND_LIST: { id: NotificationSound; title: string; desc: string; icon: string }[] = [
  { id: 'bbm-ping', title: 'Lumo Ping', desc: 'Nada ping klasik yang tajam', icon: 'fa-bell' },
  { id: 'msn-nudge', title: 'Buzzer', desc: 'Nada getar dual-tone cepat', icon: 'fa-bullhorn' },
  { id: 'icq-uhoh', title: 'Classic Tone', desc: 'Nada peringatan ringan ikonik', icon: 'fa-comment-dots' },
  { id: 'retro-chime', title: 'Crystal Chime', desc: 'Melodi kristal nada lembut', icon: 'fa-wand-magic-sparkles' },
  { id: 'water-drop', title: 'Water Drop', desc: 'Tetesan air santai dan jernih', icon: 'fa-droplet' },
];

export const NotificationSoundModal: React.FC<Props> = ({
  isOpen,
  currentSound,
  onClose,
  onSelect,
}) => {
  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Nada Notifikasi</h3>
          <button
            onClick={onClose}
            className="text-[14px] text-[#007aff] font-semibold w-12 text-right"
          >
            Selesai
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <p className="text-[12px] text-[#8e8e93]">
            Pilih suara pemberitahuan untuk pesan masuk dan PING.
          </p>

          <div className="bg-[#f2f2f7] rounded-2xl overflow-hidden divide-y divide-black/[0.05]">
            {SOUND_LIST.map((item) => {
              const isSelected = currentSound === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    playNotificationSound(item.id);
                    onSelect(item.id);
                  }}
                  className="px-3.5 py-3 flex items-center justify-between cursor-pointer hover:bg-black/[0.03] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                        isSelected ? 'bg-[#007aff] text-white' : 'bg-white text-[#007aff]'
                      }`}
                    >
                      <i className={`fa-solid ${item.icon}`}></i>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#1c1c1e] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#8e8e93] truncate">{item.desc}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playNotificationSound(item.id);
                      }}
                      className="w-8 h-8 rounded-full bg-white text-[#007aff] flex items-center justify-center text-[10px] shadow-sm hover:opacity-80 transition"
                      title="Dengarkan Suara"
                    >
                      <i className="fa-solid fa-play pl-0.5"></i>
                    </button>
                    {isSelected && (
                      <i className="fa-solid fa-check text-[#007aff] text-sm w-4 text-center"></i>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button onClick={onClose} className="ios-btn-primary w-full">
            Simpan Pilihan
          </button>
        </div>
      </div>
    </div>
  );
};

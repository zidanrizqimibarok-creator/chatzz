import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaveSchedule: (timeVal: string, text: string) => void;
}

export const ScheduleModal: React.FC<Props> = ({ isOpen, onClose, onSaveSchedule }) => {
  const [timeVal, setTimeVal] = useState('');
  const [text, setText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    setErrorMsg('');
    const trimmedText = text.trim();
    if (!timeVal || !trimmedText) {
      setErrorMsg('Lengkapi waktu dan isi pesan terlebih dahulu.');
      return;
    }
    const targetTime = new Date(timeVal).getTime();
    if (targetTime <= Date.now()) {
      setErrorMsg('Waktu pengiriman harus berada di masa depan.');
      return;
    }
    onSaveSchedule(timeVal, trimmedText);
    setText('');
    setTimeVal('');
    setErrorMsg('');
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <button onClick={onClose} className="text-[14px] text-[#007aff] font-medium">
            Batal
          </button>
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Jadwalkan Pesan</h3>
          <button onClick={handleSave} className="text-[14px] text-[#007aff] font-semibold">
            Atur
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {errorMsg && (
            <div className="bg-[#ff3b30]/10 text-[#ff3b30] text-[12px] px-3.5 py-2.5 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-1.5">
              Waktu Pengiriman
            </label>
            <input
              type="datetime-local"
              value={timeVal}
              onChange={(e) => setTimeVal(e.target.value)}
              className="ios-input"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-1.5">
              Isi Pesan
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder="Tulis pesan..."
              className="ios-input resize-none"
            />
          </div>

          <button onClick={handleSave} className="ios-btn-primary w-full">
            <i className="fa-regular fa-clock text-xs"></i>
            <span>Jadwalkan Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
};

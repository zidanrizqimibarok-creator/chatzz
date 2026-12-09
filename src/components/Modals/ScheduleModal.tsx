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
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <button onClick={onClose} className="text-[13px] text-sky-500 font-semibold">
            Batal
          </button>
          <h3 className="text-[15px] font-bold">Jadwalkan Pesan</h3>
          <button onClick={handleSave} className="text-[13px] text-sky-500 font-bold">
            Atur
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {errorMsg && (
            <div className="bg-rose-500/12 border border-rose-400/25 text-rose-500 text-xs px-3.5 py-2.5 rounded-[18px] font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold opacity-65 block mb-1.5 px-1">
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
            <label className="text-[11px] font-semibold opacity-65 block mb-1.5 px-1">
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

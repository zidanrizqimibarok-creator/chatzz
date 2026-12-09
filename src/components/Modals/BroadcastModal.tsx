import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  contactCount: number;
  onClose: () => void;
  onSendBroadcast: (text: string) => void;
}

export const BroadcastModal: React.FC<Props> = ({
  isOpen,
  contactCount,
  onClose,
  onSendBroadcast,
}) => {
  const [text, setText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSend = () => {
    setErrorMsg('');
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorMsg('Tulis isi pesan siaran terlebih dahulu!');
      return;
    }
    if (contactCount === 0) {
      setErrorMsg('Belum ada kontak untuk dikirimi siaran.');
      return;
    }
    onSendBroadcast(trimmed);
    setText('');
    setErrorMsg('');
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet p-5 space-y-3">
        <div className="w-10 h-1.5 bg-slate-400/30 rounded-full mx-auto sm:hidden -mt-2 mb-1"></div>
        <div>
          <h3 className="font-bold text-base">Pesan Siaran</h3>
          <p className="text-xs opacity-65 mt-0.5">
            Kirim sekaligus ke seluruh <b>{contactCount}</b> kontak aktifmu.
          </p>
        </div>
        {errorMsg && (
          <div className="bg-rose-500/12 border border-rose-400/25 text-rose-500 text-xs p-3 rounded-[18px] font-medium">
            {errorMsg}
          </div>
        )}

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Tulis pesan siaran..."
          maxLength={160}
          className="ios-input resize-none"
        />

        <div className="flex gap-2.5 pt-1">
          <button onClick={onClose} className="flex-1 ios-btn-secondary">
            Batal
          </button>
          <button onClick={handleSend} className="flex-1 ios-btn-primary">
            Kirim Siaran
          </button>
        </div>
      </div>
    </div>
  );
};

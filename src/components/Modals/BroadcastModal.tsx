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
      setErrorMsg('Tulis isi pesan siaran!');
      return;
    }
    if (contactCount === 0) {
      setErrorMsg('Belum ada kontak untuk dikirimi siaran!');
      return;
    }
    onSendBroadcast(trimmed);
    setText('');
    setErrorMsg('');
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet p-5">
        <div className="w-10 h-1 bg-[#d1d1d6] rounded-full mx-auto sm:hidden -mt-2 mb-3"></div>
        <h3 className="font-bold text-base text-[#1c1c1e] mb-1">Pesan Siaran</h3>
        <p className="text-xs text-[#8e8e93] mb-3">
          Kirim sekaligus ke seluruh <b>{contactCount}</b> kontak aktifmu.
        </p>
        {errorMsg && (
          <div className="bg-[#ff3b30]/10 text-[#ff3b30] text-xs p-2.5 rounded-xl mb-3 font-medium">
            {errorMsg}
          </div>
        )}

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Tulis pesan siaran..."
          maxLength={160}
          className="ios-input mb-4 resize-none"
        />

        <div className="flex gap-2">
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

import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAddContact: (pin: string) => void;
}

export const AddContactModal: React.FC<Props> = ({ isOpen, onClose, onAddContact }) => {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    setErrorMsg('');
    const trimmed = pin.trim().toUpperCase();
    if (!trimmed || trimmed.length < 6 || trimmed.length > 16) {
      setErrorMsg('Masukkan ID Lumo yang valid (contoh: LV-82K9-XP41).');
      return;
    }
    onAddContact(trimmed);
    setPin('');
    setErrorMsg('');
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet p-5">
        <div className="w-10 h-1 bg-[#d1d1d6] rounded-full mx-auto sm:hidden -mt-2 mb-3"></div>
        <h3 className="font-bold text-base text-[#1c1c1e] mb-1">Tambah Kontak</h3>
        <p className="text-xs text-[#8e8e93] mb-3">Masukkan ID Kontak Lumo temanmu.</p>
        {errorMsg && (
          <div className="bg-[#ff3b30]/10 text-[#ff3b30] text-xs p-2.5 rounded-xl mb-3 font-medium">
            {errorMsg}
          </div>
        )}
        <input
          type="text"
          value={pin}
          onChange={(e) => setPin(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="Contoh: LV-82K9-XP41"
          maxLength={16}
          autoFocus
          className="ios-input uppercase font-mono font-bold tracking-wider mb-4 text-center"
        />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 ios-btn-secondary">
            Batal
          </button>
          <button onClick={handleSave} className="flex-1 ios-btn-primary">
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
};

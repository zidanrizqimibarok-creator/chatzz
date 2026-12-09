import React, { useState } from 'react';
import { Contact } from '../../types';

interface Props {
  isOpen: boolean;
  contacts: Contact[];
  onClose: () => void;
  onCreateGroup: (name: string, selectedPins: string[]) => void;
}

export const GroupChatModal: React.FC<Props> = ({
  isOpen,
  contacts,
  onClose,
  onCreateGroup,
}) => {
  const [groupName, setGroupName] = useState('');
  const [selectedPins, setSelectedPins] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const toggleSelect = (pin: string) => {
    if (selectedPins.includes(pin)) {
      setSelectedPins(selectedPins.filter((p) => p !== pin));
    } else {
      setSelectedPins([...selectedPins, pin]);
    }
  };

  const handleCreate = () => {
    setErrorMsg('');
    const trimmed = groupName.trim();
    if (!trimmed) {
      setErrorMsg('Masukkan nama grup terlebih dahulu.');
      return;
    }
    if (selectedPins.length === 0) {
      setErrorMsg('Pilih minimal 1 kontak untuk bergabung ke grup.');
      return;
    }
    onCreateGroup(trimmed, selectedPins);
    setGroupName('');
    setSelectedPins([]);
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <button
            onClick={onClose}
            className="text-[13px] text-sky-500 font-semibold hover:opacity-80 transition"
          >
            Batal
          </button>
          <div className="text-center">
            <h3 className="text-[15px] font-bold">Grup Baru</h3>
          </div>
          <button
            onClick={handleCreate}
            className="text-[13px] text-sky-500 font-bold hover:opacity-80 transition"
          >
            Buat
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="bg-rose-500/12 border border-rose-400/25 text-rose-500 text-xs px-3.5 py-2.5 rounded-[18px] font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold opacity-65 block mb-1.5 px-1">
              Nama Grup
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Contoh: Sahabat Nongkrong, Tim Kerja..."
              maxLength={30}
              className="ios-input"
              autoFocus
            />
          </div>

          <div>
            <div className="text-[11px] font-semibold opacity-65 mb-2 px-1 flex justify-between items-center">
              <span>Pilih Anggota ({selectedPins.length})</span>
            </div>

            <div className="jelly-glass rounded-[24px] overflow-hidden divide-y divide-slate-400/15 max-h-60 overflow-y-auto">
              {contacts.length === 0 ? (
                <div className="text-center py-8 text-xs opacity-65">
                  Belum ada kontak yang bisa ditambahkan.
                </div>
              ) : (
                contacts.map((c) => {
                  const isSelected = selectedPins.includes(c.pin);
                  const displayName = c.customNickname || c.name;
                  return (
                    <button
                      key={c.pin}
                      type="button"
                      onClick={() => toggleSelect(c.pin)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between jelly-row transition text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-sky-500/15 text-sky-500 flex items-center justify-center text-xs font-bold shrink-0">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold truncate">
                            {displayName}
                          </div>
                          <div className="text-[11px] opacity-60 font-mono">{c.pin}</div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] transition ${
                          isSelected
                            ? 'bg-sky-500 text-white shadow-xs'
                            : 'border border-slate-400/40'
                        }`}
                      >
                        {isSelected && <i className="fa-solid fa-check"></i>}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

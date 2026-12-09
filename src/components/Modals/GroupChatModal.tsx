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
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <button
            onClick={onClose}
            className="text-[14px] text-[#007aff] font-medium hover:opacity-75 transition"
          >
            Batal
          </button>
          <div className="text-center">
            <h3 className="text-[15px] font-bold text-[#1c1c1e]">Grup Baru</h3>
          </div>
          <button
            onClick={handleCreate}
            className="text-[14px] text-[#007aff] font-semibold hover:opacity-75 transition"
          >
            Buat
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="bg-[#ff3b30]/10 text-[#ff3b30] text-[12px] px-3.5 py-2.5 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider block mb-1.5">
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
            <div className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-2 flex justify-between items-center">
              <span>Pilih Anggota ({selectedPins.length})</span>
            </div>

            <div className="bg-[#f2f2f7] rounded-2xl overflow-hidden divide-y divide-black/[0.05] max-h-60 overflow-y-auto">
              {contacts.length === 0 ? (
                <div className="text-center py-8 text-[13px] text-[#8e8e93]">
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
                      className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-black/[0.03] active:bg-black/[0.06] transition text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#007aff]/12 text-[#007aff] flex items-center justify-center text-[13px] font-semibold shrink-0">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-medium text-[#1c1c1e] truncate">
                            {displayName}
                          </div>
                          <div className="text-[11px] text-[#8e8e93] font-mono">{c.pin}</div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] transition ${
                          isSelected
                            ? 'bg-[#007aff] text-white'
                            : 'border border-black/20 bg-white'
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

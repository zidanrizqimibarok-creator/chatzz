import React, { useState } from 'react';
import { Contact, GroupRoom } from '../../types';

interface Props {
  isOpen: boolean;
  messagePreview: string;
  contacts: Contact[];
  groups: GroupRoom[];
  onClose: () => void;
  onForward: (targetPins: string[], targetGroupIds: string[]) => void;
}

export const ForwardModal: React.FC<Props> = ({
  isOpen,
  messagePreview,
  contacts,
  groups,
  onClose,
  onForward,
}) => {
  const [search, setSearch] = useState('');
  const [selectedPins, setSelectedPins] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);

  if (!isOpen) return null;

  const q = search.toLowerCase().trim();
  const eligibleContacts = contacts.filter(
    (c) =>
      !c.isBlocked &&
      (!q ||
        (c.customNickname || c.name).toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.pin.toLowerCase().includes(q))
  );
  const eligibleGroups = groups.filter((g) => !q || g.name.toLowerCase().includes(q));

  const togglePin = (pin: string) => {
    setSelectedPins((prev) =>
      prev.includes(pin) ? prev.filter((p) => p !== pin) : [...prev, pin]
    );
  };

  const toggleGroup = (gid: string) => {
    setSelectedGroups((prev) =>
      prev.includes(gid) ? prev.filter((g) => g !== gid) : [...prev, gid]
    );
  };

  const totalSelected = selectedPins.length + selectedGroups.length;

  const handleConfirm = () => {
    if (totalSelected === 0) return;
    onForward(selectedPins, selectedGroups);
    setSelectedPins([]);
    setSelectedGroups([]);
    setSearch('');
    onClose();
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between shrink-0">
          <button type="button" onClick={onClose} className="text-[13px] text-sky-500 font-medium">
            Batal
          </button>
          <h3 className="text-[15px] font-bold">Teruskan Pesan</h3>
          <button
            type="button"
            disabled={totalSelected === 0}
            onClick={handleConfirm}
            className="text-[13px] text-sky-500 font-semibold disabled:opacity-40"
          >
            Kirim ({totalSelected})
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          <div className="jelly-glass rounded-2xl p-3 text-xs opacity-80 truncate">
            <span className="font-semibold text-sky-500 mr-1.5">Pesan:</span>
            {messagePreview.startsWith('[AUDIO]:')
              ? '🎤 Pesan Suara'
              : messagePreview.startsWith('[CONTACT]:')
              ? '🪪 Kartu Kontak'
              : messagePreview}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kontak atau grup..."
            className="ios-input"
          />

          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-0.5">
            {eligibleGroups.length > 0 && (
              <p className="text-[10px] font-semibold uppercase tracking-wider opacity-60 px-1 pt-1">
                Grup
              </p>
            )}
            {eligibleGroups.map((g) => {
              const checked = selectedGroups.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggleGroup(g.id)}
                  className="w-full px-3.5 py-2.5 rounded-2xl jelly-glass flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs shrink-0">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <span className="text-xs font-semibold truncate">{g.name}</span>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                      checked ? 'bg-sky-500 text-white' : 'border border-slate-400/40'
                    }`}
                  >
                    {checked && <i className="fa-solid fa-check"></i>}
                  </div>
                </button>
              );
            })}

            {eligibleContacts.length > 0 && (
              <p className="text-[10px] font-semibold uppercase tracking-wider opacity-60 px-1 pt-2">
                Kontak
              </p>
            )}
            {eligibleContacts.map((c) => {
              const checked = selectedPins.includes(c.pin);
              const label = c.customNickname || c.name;
              return (
                <button
                  key={c.pin}
                  type="button"
                  onClick={() => togglePin(c.pin)}
                  className="w-full px-3.5 py-2.5 rounded-2xl jelly-glass flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-sky-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {label.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{label}</div>
                      <div className="text-[10px] font-mono opacity-60">{c.pin}</div>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                      checked ? 'bg-sky-500 text-white' : 'border border-slate-400/40'
                    }`}
                  >
                    {checked && <i className="fa-solid fa-check"></i>}
                  </div>
                </button>
              );
            })}

            {eligibleContacts.length === 0 && eligibleGroups.length === 0 && (
              <p className="text-xs opacity-60 text-center py-6">Tidak ada tujuan ditemukan.</p>
            )}
          </div>
        </div>

        <div className="px-5 pb-5 pt-3 border-t border-slate-400/15">
          <button
            type="button"
            disabled={totalSelected === 0}
            onClick={handleConfirm}
            className="ios-btn-primary w-full"
          >
            Teruskan Sekarang ({totalSelected})
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Contact } from '../../types';

interface Props {
  isOpen: boolean;
  contacts: Contact[];
  onClose: () => void;
  onShareContact: (contact: Contact) => void;
}

export const ShareContactModal: React.FC<Props> = ({
  isOpen,
  contacts,
  onClose,
  onShareContact,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const filtered = contacts.filter((c) => {
    const label = (c.customNickname || c.name || '').toLowerCase();
    const q = query.toLowerCase().trim();
    return !q || label.includes(q) || c.pin.toLowerCase().includes(q);
  });

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet p-5">
        <div className="w-10 h-1.5 bg-slate-400/30 rounded-full mx-auto sm:hidden -mt-2 mb-3" />
        <div className="flex items-center justify-between pb-3 border-b border-white/40">
          <div>
            <h3 className="font-bold text-sm">Bagikan Kartu Kontak</h3>
            <p className="text-[11px] opacity-65">Pilih kontak untuk dibagikan ke obrolan ini</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full jelly-glass flex items-center justify-center text-sm font-semibold"
          >
            &times;
          </button>
        </div>

        <div className="py-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau ID..."
            className="ios-input"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 max-h-[45vh]">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs opacity-60">
              Tidak ada kontak ditemukan
            </div>
          ) : (
            filtered.map((c) => {
              const name = c.customNickname || c.name;
              return (
                <button
                  key={c.pin}
                  type="button"
                  onClick={() => {
                    onShareContact(c);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 jelly-glass rounded-[22px] hover:brightness-105 transition text-left jelly-press"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-sky-500/15 text-sky-600 font-bold text-xs flex items-center justify-center shrink-0">
                      {c.avatarUrl || name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{name}</div>
                      <div className="text-[10px] font-mono opacity-60 truncate">{c.pin}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-sky-600 px-3 py-1 rounded-full bg-sky-500/12">
                    Kirim
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

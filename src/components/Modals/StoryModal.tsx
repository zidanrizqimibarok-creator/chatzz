import React, { useState } from 'react';
import { Contact } from '../../types';

interface Props {
  isOpen: boolean;
  contacts?: Contact[];
  onClose: () => void;
  onPublishStory: (text: string, excludedPins?: string[]) => void;
}

export const StoryModal: React.FC<Props> = ({
  isOpen,
  contacts = [],
  onClose,
  onPublishStory,
}) => {
  const [text, setText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [privacyMode, setPrivacyMode] = useState<'all' | 'custom'>('all');
  const [excludedPins, setExcludedPins] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleToggleExclude = (pin: string) => {
    setExcludedPins((prev) =>
      prev.includes(pin) ? prev.filter((p) => p !== pin) : [...prev, pin]
    );
  };

  const handlePublish = () => {
    setErrorMsg('');
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorMsg('Tulis status cerita terlebih dahulu.');
      return;
    }
    onPublishStory(trimmed, privacyMode === 'custom' ? excludedPins : []);
    setText('');
    setErrorMsg('');
    setExcludedPins([]);
    setPrivacyMode('all');
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
          <button onClick={onClose} className="text-[14px] text-[#007aff] font-medium">
            Batal
          </button>
          <div className="text-center">
            <h3 className="text-[15px] font-bold text-[#1c1c1e]">Buat Status Cerita</h3>
            <p className="text-[10px] text-[#8e8e93]">Aktif selama 24 jam</p>
          </div>
          <button onClick={handlePublish} className="text-[14px] text-[#007aff] font-semibold">
            Bagikan
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="bg-[#ff3b30]/10 text-[#ff3b30] text-[12px] px-3.5 py-2.5 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Bagikan cerita singkat atau emoji hari ini..."
            maxLength={140}
            className="ios-input resize-none"
            autoFocus
          />

          <div className="bg-[#f2f2f7] rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">
                Privasi Penonton
              </span>
            </div>

            <div className="bg-black/[0.06] p-0.5 rounded-xl flex">
              <button
                type="button"
                onClick={() => setPrivacyMode('all')}
                className={`flex-1 py-1.5 rounded-[10px] text-[12px] font-semibold transition ${
                  privacyMode === 'all'
                    ? 'bg-white text-[#1c1c1e] shadow-sm'
                    : 'text-[#8e8e93]'
                }`}
              >
                Semua Kontak
              </button>
              <button
                type="button"
                onClick={() => setPrivacyMode('custom')}
                className={`flex-1 py-1.5 rounded-[10px] text-[12px] font-semibold transition ${
                  privacyMode === 'custom'
                    ? 'bg-white text-[#ff3b30] shadow-sm'
                    : 'text-[#8e8e93]'
                }`}
              >
                Kecualikan {excludedPins.length > 0 && `(${excludedPins.length})`}
              </button>
            </div>

            {privacyMode === 'custom' && (
              <div className="pt-1">
                <p className="text-[11px] text-[#8e8e93] mb-2">
                  Pilih kontak yang <span className="text-[#ff3b30] font-semibold">tidak dapat</span> melihat status ini:
                </p>
                {contacts.length === 0 ? (
                  <div className="text-[12px] text-[#8e8e93] text-center py-2">
                    Belum ada kontak tersimpan.
                  </div>
                ) : (
                  <div className="bg-white rounded-xl divide-y divide-black/[0.05] max-h-36 overflow-y-auto">
                    {contacts.map((c) => {
                      const isExcluded = excludedPins.includes(c.pin);
                      const name = c.customNickname || c.name;
                      return (
                        <button
                          key={c.pin}
                          type="button"
                          onClick={() => handleToggleExclude(c.pin)}
                          className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-black/[0.02]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-6 h-6 rounded-full bg-[#f2f2f7] text-[#1c1c1e] text-[11px] flex items-center justify-center font-semibold shrink-0">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-[13px] text-[#1c1c1e] truncate">{name}</span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                              isExcluded ? 'bg-[#ff3b30] text-white' : 'border border-black/20'
                            }`}
                          >
                            {isExcluded && <i className="fa-solid fa-xmark"></i>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <button onClick={handlePublish} className="ios-btn-primary w-full">
            Bagikan Status
          </button>
        </div>
      </div>
    </div>
  );
};

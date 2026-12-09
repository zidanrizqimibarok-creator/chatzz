import React, { useState } from 'react';
import { PollData } from '../../types';

interface Props {
  isOpen: boolean;
  creatorPin: string;
  creatorName: string;
  onClose: () => void;
  onCreatePoll: (poll: PollData) => void;
}

export const PollModal: React.FC<Props> = ({
  isOpen,
  creatorPin,
  creatorName,
  onClose,
  onCreatePoll,
}) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);

  if (!isOpen) return null;

  const handleAddOption = () => {
    if (options.length >= 4) return;
    setOptions([...options, '']);
  };

  const handleChangeOption = (idx: number, val: string) => {
    const next = [...options];
    next[idx] = val;
    setOptions(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    const validOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!q || validOpts.length < 2) return;

    const poll: PollData = {
      id: `poll_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      question: q,
      options: validOpts.map((text, idx) => ({
        id: `opt_${idx}_${Date.now()}`,
        text,
        votes: [],
      })),
      createdBy: creatorPin,
      createdByName: creatorName,
      allowMultiple,
      createdAt: Date.now(),
    };

    onCreatePoll(poll);
    setQuestion('');
    setOptions(['', '']);
    setAllowMultiple(false);
    onClose();
  };

  return (
    <div className="ios-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ios-sheet p-5">
        <div className="w-10 h-1.5 bg-slate-400/30 rounded-full mx-auto sm:hidden -mt-2 mb-3" />
        <div className="flex items-center justify-between pb-3 border-b border-white/40">
          <div>
            <h3 className="font-bold text-sm">Buat Polling Cepat</h3>
            <p className="text-[11px] opacity-65">Voting interaktif untuk grup & obrolan publik</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full jelly-glass flex items-center justify-center text-sm font-semibold"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pt-4 space-y-3">
          <div>
            <label className="text-[11px] font-semibold opacity-70 block mb-1 px-2">
              Pertanyaan
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Contoh: Kumpul jam berapa hari ini?"
              maxLength={120}
              className="ios-input"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold opacity-70 block px-2">
              Pilihan Jawaban (Min. 2)
            </label>
            {options.map((opt, idx) => (
              <input
                key={idx}
                type="text"
                value={opt}
                onChange={(e) => handleChangeOption(idx, e.target.value)}
                placeholder={`Pilihan ${idx + 1}...`}
                maxLength={60}
                className="ios-input"
                required={idx < 2}
              />
            ))}
            {options.length < 4 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="text-xs font-semibold text-sky-600 px-2 py-1 hover:underline"
              >
                + Tambah Pilihan ({options.length}/4)
              </button>
            )}
          </div>

          <label className="flex items-center justify-between px-3 py-2.5 jelly-glass rounded-full cursor-pointer">
            <span className="text-xs font-medium">Izinkan pilih lebih dari satu</span>
            <input
              type="checkbox"
              checked={allowMultiple}
              onChange={(e) => setAllowMultiple(e.target.checked)}
              className="accent-sky-500 w-4 h-4"
            />
          </label>

          <button
            type="submit"
            disabled={!question.trim() || options.filter((o) => o.trim()).length < 2}
            className="ios-btn-primary w-full"
          >
            Kirim Polling
          </button>
        </form>
      </div>
    </div>
  );
};

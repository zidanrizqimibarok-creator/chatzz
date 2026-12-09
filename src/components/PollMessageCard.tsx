import React from 'react';
import { PollData } from '../types';

interface Props {
  poll: PollData;
  myPin: string;
  isMe?: boolean;
  onVote: (pollId: string, optionId: string) => void;
}

export function parsePollMessage(text: string): PollData | null {
  if (!text || !text.startsWith('[POLL]:')) return null;
  try {
    const parsed = JSON.parse(text.slice(7));
    if (parsed && parsed.id && parsed.question && Array.isArray(parsed.options)) {
      return parsed as PollData;
    }
    return null;
  } catch {
    return null;
  }
}

export const PollMessageCard: React.FC<Props> = ({ poll, myPin, isMe = false, onVote }) => {
  const uniqueVoters = new Set<string>();
  poll.options.forEach((opt) => {
    opt.votes.forEach((v) => uniqueVoters.add(v));
  });
  const totalVoters = uniqueVoters.size;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="min-w-[230px] max-w-[285px] space-y-2 py-0.5 select-none"
    >
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider opacity-80">
        <i className="fa-solid fa-square-poll-vertical"></i>
        <span>Polling {poll.allowMultiple ? '· Multi Pilih' : ''}</span>
      </div>

      <p className="text-[13.5px] font-bold leading-snug">{poll.question}</p>

      <div className="space-y-1.5">
        {poll.options.map((opt) => {
          const hasVoted = opt.votes.includes(myPin);
          const pct = totalVoters > 0 ? Math.round((opt.votes.length / totalVoters) * 100) : 0;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onVote(poll.id, opt.id)}
              className={`relative w-full text-left rounded-[18px] px-3 py-2 overflow-hidden border transition-all jelly-press cursor-pointer ${
                isMe
                  ? hasVoted
                    ? 'bg-white/25 border-white/60 text-white'
                    : 'bg-white/12 border-white/25 text-white hover:bg-white/20'
                  : hasVoted
                  ? 'bg-sky-500/18 border-sky-500/45 text-slate-900'
                  : 'bg-white/60 border-white/80 text-slate-800 hover:bg-white/80'
              }`}
            >
              <div
                className={`absolute inset-y-0 left-0 transition-all duration-300 pointer-events-none ${
                  isMe ? 'bg-white/25' : 'bg-sky-400/25'
                }`}
                style={{ width: `${pct}%` }}
              />
              <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold flex items-center gap-1.5 truncate">
                  {hasVoted && <i className="fa-solid fa-circle-check text-[11px]"></i>}
                  <span className="truncate">{opt.text}</span>
                </span>
                <span className="font-mono text-[10px] font-bold tabular-nums shrink-0 opacity-85">
                  {pct}% ({opt.votes.length})
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-[10px] opacity-75 font-medium tabular-nums">
        {totalVoters} pemilih berpartisipasi
      </div>
    </div>
  );
};

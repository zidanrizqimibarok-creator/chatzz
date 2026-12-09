import React from 'react';
import { ToastInfo } from '../types';

interface Props {
  toast: ToastInfo | null;
}

export const Toast: React.FC<Props> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-sm jelly-glass px-4 py-3 rounded-[24px] z-[150] flex items-center gap-3 shadow-2xl animate-fade-in-slide select-none border border-white/60">
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-xs text-white shrink-0 shadow-sm border border-white/40"
        style={{ background: 'linear-gradient(145deg, #38bdf8, #0284c7)' }}
      >
        <i className="fa-solid fa-bell"></i>
      </div>
      <div className="min-w-0 flex-1 pr-2">
        <h4 className="font-bold text-xs truncate leading-tight mb-0.5">{toast.title}</h4>
        <p className="text-[11px] opacity-75 truncate leading-tight">{toast.body}</p>
      </div>
    </div>
  );
};

import React from 'react';
import { ToastInfo } from '../types';

interface Props {
  toast: ToastInfo | null;
}

export const Toast: React.FC<Props> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-xs jelly-glass px-3.5 py-2.5 rounded-full z-[120] flex items-center gap-3 animate-fade-in-slide select-none">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white shrink-0 shadow-sm"
        style={{ background: 'linear-gradient(145deg, #38bdf8, #0284c7)' }}
      >
        <i className="fa-solid fa-comment-dots"></i>
      </div>
      <div className="min-w-0 flex-1 pr-2">
        <h4 className="font-semibold text-xs truncate">{toast.title}</h4>
        <p className="text-[11px] opacity-70 truncate">{toast.body}</p>
      </div>
    </div>
  );
};

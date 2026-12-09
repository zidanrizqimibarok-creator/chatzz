import React from 'react';
import { ToastInfo } from '../types';

interface Props {
  toast: ToastInfo | null;
}

export const Toast: React.FC<Props> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-xs bg-white/95 backdrop-blur-2xl text-[#1c1c1e] px-3.5 py-2.5 rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.14)] border border-black/[0.08] z-[120] flex items-center gap-3 animate-fade-in-slide select-none">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs text-white shrink-0 ${
          toast.isPing ? 'bg-[#ff3b30]' : 'bg-[#007aff]'
        }`}
      >
        <i className={`fa-solid ${toast.isPing ? 'fa-bell' : 'fa-comment'}`}></i>
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="font-semibold text-xs text-[#1c1c1e] truncate">{toast.title}</h4>
        <p className="text-[11px] text-[#8e8e93] truncate">{toast.body}</p>
      </div>
    </div>
  );
};

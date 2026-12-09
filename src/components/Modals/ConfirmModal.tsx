import React from 'react';

interface Props {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<Props> = ({
  isOpen,
  title,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  isDanger = false,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-6 pt-5 pb-4 text-center">
          <div
            className={`w-12 h-12 rounded-full mx-auto mb-3.5 flex items-center justify-center text-lg shadow-sm ${
              isDanger ? 'bg-rose-500/15 text-rose-500' : 'bg-sky-500/15 text-sky-500'
            }`}
          >
            <i className={`fa-solid ${isDanger ? 'fa-triangle-exclamation' : 'fa-circle-question'}`}></i>
          </div>
          <h3 className="text-[16px] font-bold tracking-tight mb-1.5">{title}</h3>
          <p className="text-[13px] opacity-70 leading-relaxed">{message}</p>
        </div>
        <div className="px-5 pb-5 flex gap-2.5">
          <button onClick={onClose} className="ios-btn-secondary flex-1">
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`${isDanger ? 'ios-btn-danger' : 'ios-btn-primary'} flex-1`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

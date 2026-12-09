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
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 pt-5 pb-4 text-center">
          <div
            className={`w-11 h-11 rounded-2xl mx-auto mb-3 flex items-center justify-center text-base ${
              isDanger ? 'bg-[#ff3b30]/12 text-[#ff3b30]' : 'bg-[#007aff]/12 text-[#007aff]'
            }`}
          >
            <i className={`fa-solid ${isDanger ? 'fa-triangle-exclamation' : 'fa-circle-question'}`}></i>
          </div>
          <h3 className="text-[16px] font-bold text-[#1c1c1e] tracking-tight mb-1.5">{title}</h3>
          <p className="text-[13px] text-[#8e8e93] leading-relaxed">{message}</p>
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

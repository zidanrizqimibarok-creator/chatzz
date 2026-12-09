import React from 'react';

interface Props {
  isOpen: boolean;
  isMyMessage: boolean;
  messageText: string;
  onClose: () => void;
  onDeleteForEveryone: () => void;
  onDeleteForMe: () => void;
}

export const DeleteMessageModal: React.FC<Props> = ({
  isOpen,
  isMyMessage,
  messageText,
  onClose,
  onDeleteForEveryone,
  onDeleteForMe,
}) => {
  if (!isOpen) return null;

  const displaySnippet = messageText.startsWith('[AUDIO]:')
    ? 'Pesan Suara'
    : messageText.startsWith('[IMAGE]:')
    ? 'Media'
    : messageText.length > 48
    ? messageText.substring(0, 48) + '...'
    : messageText;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 sm:hidden shrink-0" />
        <div className="px-5 pt-4 pb-3 text-center border-b border-black/[0.06]">
          <h3 className="text-[15px] font-bold text-[#1c1c1e]">Hapus Pesan</h3>
          <p className="text-[12px] text-[#8e8e93] mt-1 line-clamp-2">&ldquo;{displaySnippet}&rdquo;</p>
        </div>

        <div className="p-4 space-y-2.5">
          {isMyMessage && (
            <button
              onClick={() => {
                onDeleteForEveryone();
                onClose();
              }}
              className="ios-btn-danger w-full"
            >
              <i className="fa-solid fa-rotate-left text-xs"></i>
              <span>Tarik untuk Semua (Unsend)</span>
            </button>
          )}

          <button
            onClick={() => {
              onDeleteForMe();
              onClose();
            }}
            className="ios-btn-secondary w-full !text-[#ff3b30]"
          >
            <i className="fa-regular fa-trash-can text-xs"></i>
            <span>Hapus untuk Saya</span>
          </button>

          <button onClick={onClose} className="ios-btn-secondary w-full">
            Batal
          </button>
        </div>
      </div>
    </div>
  );
};

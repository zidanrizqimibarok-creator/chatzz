import React, { useState } from 'react';
import { GroupRoom, Contact } from '../../types';

interface Props {
  isOpen: boolean;
  group: GroupRoom;
  myPin: string;
  contacts: Contact[];
  onClose: () => void;
  onUpdateGroupName: (groupId: string, newName: string) => void;
  onAddMembers: (groupId: string, newPins: string[]) => void;
  onRemoveMember: (groupId: string, pinToRemove: string) => void;
  onLeaveGroup: (groupId: string) => void;
  onSelectDirectChat: (pin: string) => void;
  onCopyPin: (pin: string) => void;
  onEditMemberNickname?: (pin: string, currentName: string) => void;
  onToggleMuteGroup?: (groupId: string) => void;
}

export const GroupInfoModal: React.FC<Props> = ({
  isOpen,
  group,
  myPin,
  contacts,
  onClose,
  onUpdateGroupName,
  onAddMembers,
  onRemoveMember,
  onLeaveGroup,
  onSelectDirectChat,
  onCopyPin,
  onEditMemberNickname,
  onToggleMuteGroup,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameText, setEditNameText] = useState(group.name);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleSaveName = () => {
    const trimmed = editNameText.trim();
    if (trimmed && trimmed !== group.name) {
      onUpdateGroupName(group.id, trimmed);
    }
    setIsEditingName(false);
  };

  const availableContacts = contacts.filter((c) => !group.members.includes(c.pin));

  const toggleSelectAdd = (pin: string) => {
    if (selectedToAdd.includes(pin)) {
      setSelectedToAdd(selectedToAdd.filter((p) => p !== pin));
    } else {
      setSelectedToAdd([...selectedToAdd, pin]);
    }
  };

  const handleConfirmAddMembers = () => {
    if (selectedToAdd.length > 0) {
      onAddMembers(group.id, selectedToAdd);
      setSelectedToAdd([]);
      setIsAddingMember(false);
    }
  };

  const isCreator = group.creatorPin === myPin || group.members[0] === myPin;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <div className="w-12" />
          <div className="text-center">
            <h3 className="text-[15px] font-bold">Info Grup</h3>
            <p className="text-[11px] opacity-65">
              Dibuat{' '}
              {new Date(group.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[13px] text-sky-500 font-semibold w-12 text-right hover:opacity-75 transition"
          >
            Selesai
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {/* Group Avatar & Name */}
          <div className="jelly-glass rounded-[24px] p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold opacity-65 uppercase tracking-wider">
                Nama Grup
              </span>
              {!isEditingName && (
                <button
                  onClick={() => {
                    setEditNameText(group.name);
                    setIsEditingName(true);
                  }}
                  className="text-[12px] font-semibold text-sky-500 hover:opacity-75"
                >
                  Ubah
                </button>
              )}
            </div>

            {isEditingName ? (
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="text"
                  value={editNameText}
                  onChange={(e) => setEditNameText(e.target.value)}
                  maxLength={30}
                  className="ios-input flex-1"
                  autoFocus
                />
                <button onClick={handleSaveName} className="ios-btn-primary !px-3.5">
                  Simpan
                </button>
                <button onClick={() => setIsEditingName(false)} className="ios-btn-secondary !px-3">
                  Batal
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 mt-1">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center text-sm shrink-0">
                    <i className="fa-solid fa-users"></i>
                  </div>
                  <h4 className="text-[16px] font-bold truncate">{group.name}</h4>
                </div>
                {onToggleMuteGroup && (
                  <button
                    type="button"
                    onClick={() => onToggleMuteGroup(group.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 flex items-center gap-1.5 transition ${
                      group.isMuted
                        ? 'bg-amber-500/20 text-amber-500'
                        : 'jelly-glass opacity-80 hover:opacity-100'
                    }`}
                  >
                    <i className={`fa-solid ${group.isMuted ? 'fa-bell-slash' : 'fa-bell'}`}></i>
                    <span>{group.isMuted ? 'Dibisukan' : 'Notif Aktif'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Members Section */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] font-semibold opacity-65 uppercase tracking-wider">
                {group.members.length} Anggota
              </span>
              <button
                onClick={() => setIsAddingMember(!isAddingMember)}
                className="text-[12px] font-semibold text-sky-500 hover:opacity-75 flex items-center gap-1"
              >
                <i className={`fa-solid ${isAddingMember ? 'fa-xmark' : 'fa-plus'} text-[11px]`}></i>
                <span>{isAddingMember ? 'Tutup' : 'Tambah'}</span>
              </button>
            </div>

            {isAddingMember && (
              <div className="mb-3 p-3 jelly-glass rounded-[22px] space-y-2">
                {availableContacts.length === 0 ? (
                  <p className="text-[12px] opacity-65 text-center py-2">
                    Semua kontak sudah ada di grup ini.
                  </p>
                ) : (
                  <>
                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {availableContacts.map((c) => {
                        const isSelected = selectedToAdd.includes(c.pin);
                        return (
                          <button
                            key={c.pin}
                            type="button"
                            onClick={() => toggleSelectAdd(c.pin)}
                            className="w-full px-3 py-2 rounded-xl jelly-glass flex items-center justify-between text-left"
                          >
                            <div className="truncate pr-2">
                              <span className="text-[13px] font-medium">
                                {c.customNickname || c.name}
                              </span>
                              <span className="text-[11px] opacity-60 ml-1.5 font-mono">
                                {c.pin}
                              </span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                                isSelected ? 'bg-sky-500 text-white' : 'border border-slate-400/40'
                              }`}
                            >
                              {isSelected && <i className="fa-solid fa-check"></i>}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {selectedToAdd.length > 0 && (
                      <button onClick={handleConfirmAddMembers} className="ios-btn-primary w-full">
                        Tambahkan ({selectedToAdd.length}) Anggota
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="jelly-glass rounded-[24px] overflow-hidden divide-y divide-slate-400/15 max-h-56 overflow-y-auto">
              {group.members.map((pin, idx) => {
                const isMe = pin === myPin;
                const contact = contacts.find((c) => c.pin === pin);
                const displayName = isMe
                  ? 'Kamu (Saya)'
                  : contact
                  ? contact.customNickname || contact.name
                  : `Member ${pin.substring(2, 6)}`;
                const isMemberCreator = idx === 0 || pin === group.creatorPin;

                return (
                  <div key={pin} className="px-3.5 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs text-white shrink-0 ${
                          isMe ? 'bg-sky-500' : isMemberCreator ? 'bg-amber-500' : 'bg-slate-500'
                        }`}
                      >
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-medium truncate">
                            {displayName}
                          </span>
                          {isMemberCreator && (
                            <span className="text-[10px] bg-slate-400/15 opacity-75 font-semibold px-1.5 py-0.5 rounded-md">
                              Admin
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => onCopyPin(pin)}
                          className="text-[11px] opacity-65 hover:text-sky-500 font-mono flex items-center gap-1 transition"
                        >
                          <span>{pin}</span>
                          <i className="fa-regular fa-copy text-[9px]"></i>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {!isMe && onEditMemberNickname && (
                        <button
                          type="button"
                          onClick={() => onEditMemberNickname(pin, displayName)}
                          className="w-8 h-8 rounded-full jelly-glass text-sky-500 flex items-center justify-center text-xs hover:brightness-110 transition"
                          title="Simpan / Ubah Nama Kontak"
                        >
                          <i className="fa-solid fa-pen text-[10px]"></i>
                        </button>
                      )}
                      {!isMe && (
                        <button
                          onClick={() => {
                            onClose();
                            onSelectDirectChat(pin);
                          }}
                          className="px-2.5 py-1.5 rounded-full jelly-glass text-sky-500 text-[11px] font-semibold hover:brightness-110 transition"
                        >
                          Chat
                        </button>
                      )}
                      {isCreator && !isMe && (
                        <button
                          onClick={() => onRemoveMember(group.id, pin)}
                          className="w-8 h-8 rounded-full text-rose-500 hover:bg-rose-500/10 flex items-center justify-center transition"
                          title="Keluarkan dari grup"
                        >
                          <i className="fa-solid fa-user-minus text-xs"></i>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 pt-3 border-t border-slate-400/15">
          <button
            onClick={() => {
              onClose();
              onLeaveGroup(group.id);
            }}
            className="ios-btn-secondary w-full !text-rose-500"
          >
            <i className="fa-solid fa-arrow-right-from-bracket text-xs"></i>
            <span>Keluar dari Grup</span>
          </button>
        </div>
      </div>
    </div>
  );
};


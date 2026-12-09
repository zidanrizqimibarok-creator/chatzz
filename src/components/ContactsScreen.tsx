import React, { useState } from 'react';
import { Contact, Presence, Story, GroupRoom, Message } from '../types';
import { StoriesDrawer } from './StoriesDrawer';
import { parseEmojiSticker } from '../utils/emojiSticker';
import { formatLastSeen } from '../utils/dateTime';

interface Props {
  myPin?: string;
  name: string;
  statusText: string;
  presence: Presence;
  avatarId?: string;
  nowPlaying?: string;
  stories: Story[];
  contacts: Contact[];
  groups: GroupRoom[];
  onOpenProfile: () => void;
  onOpenAvatarPicker: () => void;
  onOpenNowPlaying: () => void;
  onOpenQr: () => void;
  onOpenAddModal: () => void;
  onOpenBroadcast: () => void;
  onOpenCreateGroup: () => void;
  onOpenGlobal?: () => void;
  onOpenStoryModal?: () => void;
  onSelectContact: (contact: Contact) => void;
  onSelectGroup: (group: GroupRoom) => void;
  onDeleteContact: (pin: string) => void;
  onTogglePinContact: (pin: string) => void;
  onEditNickname: (pin: string, current: string) => void;
  onViewStory: (story: Story) => void;
}

const AVATAR_TONES = [
  'bg-[#007aff]',
  'bg-[#5856d6]',
  'bg-[#34c759]',
  'bg-[#ff9500]',
  'bg-[#af52de]',
  'bg-[#ff2d55]',
];

function getAvatarTone(seed: string) {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

export const ContactsScreen: React.FC<Props> = ({
  myPin,
  name,
  stories,
  contacts,
  groups,
  onOpenAddModal,
  onOpenCreateGroup,
  onOpenGlobal,
  onOpenStoryModal,
  onSelectContact,
  onSelectGroup,
  onDeleteContact,
  onTogglePinContact,
  onEditNickname,
  onViewStory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'groups'>('all');
  const [isStoriesDrawerOpen, setIsStoriesDrawerOpen] = useState(false);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const diff = touchStartY - e.changedTouches[0].clientY;
    if (diff > 50) {
      setIsStoriesDrawerOpen(true);
    }
    setTouchStartY(null);
  };

  const filteredContacts = contacts.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const displayName = (c.customNickname || c.name).toLowerCase();
    return displayName.includes(q) || c.pin.toLowerCase().includes(q);
  });

  const filteredGroups = groups.filter((g) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return g.name.toLowerCase().includes(q);
  });

  const getContactPreview = (pin: string) => {
    if (!myPin) return { lastMessage: null, unreadCount: 0 };
    try {
      const key = `chatzz_msg_${[myPin, pin].sort().join('_')}`;
      const msgs: Message[] = JSON.parse(localStorage.getItem(key) || '[]');
      if (!msgs || msgs.length === 0) return { lastMessage: null, unreadCount: 0 };
      const last = msgs[msgs.length - 1];
      const unreadCount = msgs.filter((m) => m.sender === pin && m.status !== 'R').length;
      return { lastMessage: last, unreadCount };
    } catch {
      return { lastMessage: null, unreadCount: 0 };
    }
  };

  const getGroupPreview = (groupId: string) => {
    try {
      const key = `chatzz_group_msg_${groupId}`;
      const msgs: Message[] = JSON.parse(localStorage.getItem(key) || '[]');
      if (!msgs || msgs.length === 0) return { lastMessage: null, unreadCount: 0 };
      const last = msgs[msgs.length - 1];
      const unreadCount = msgs.filter((m) => m.sender !== myPin && m.status !== 'R').length;
      return { lastMessage: last, unreadCount };
    } catch {
      return { lastMessage: null, unreadCount: 0 };
    }
  };

  const renderSnippet = (m: Message | null) => {
    if (!m) return null;
    if (m.deletedForEveryone) return <span className="italic text-[#8e8e93]">Pesan ditarik</span>;
    if (m.isPing) return <span className="text-[#ff3b30] font-semibold">PING!</span>;
    if (m.text.startsWith('[AUDIO]:')) {
      return (
        <span className="text-[#007aff] font-medium inline-flex items-center gap-1">
          <i className="fa-solid fa-microphone text-[10px]"></i> Pesan Suara
        </span>
      );
    }
    const stickerCheck = parseEmojiSticker(m.text);
    if (stickerCheck.isSticker) {
      return <span className="text-[#3c3c43]">{m.text} Stiker</span>;
    }
    return <span>{m.text.length > 34 ? `${m.text.substring(0, 34)}...` : m.text}</span>;
  };

  const sortedContacts = [...filteredContacts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return (b.lastActivity || 0) - (a.lastActivity || 0);
  });

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden select-none">
      {/* Apple Messages Search & Segmented Control */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-black/[0.06] space-y-2.5 bg-white">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#8e8e93]">
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari obrolan atau ID"
            className="w-full bg-[#767680]/[0.12] focus:bg-[#767680]/[0.08] pl-8 pr-8 py-2 rounded-xl text-[13px] text-[#1c1c1e] outline-none transition placeholder:text-[#8e8e93]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#8e8e93] hover:text-[#1c1c1e] text-sm"
            >
              &times;
            </button>
          )}
        </div>

        {/* Authentic iOS Segmented Control */}
        <div className="grid grid-cols-3 bg-[#767680]/[0.12] p-0.5 rounded-[10px]">
          <button
            onClick={() => setFilterType('all')}
            className={`py-1.5 rounded-[8px] text-xs font-semibold transition whitespace-nowrap ${
              filterType === 'all'
                ? 'bg-white text-[#1c1c1e] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#3c3c43]/70 hover:text-[#1c1c1e]'
            }`}
          >
            Semua ({contacts.length})
          </button>
          <button
            onClick={() => setFilterType('unread')}
            className={`py-1.5 rounded-[8px] text-xs font-semibold transition whitespace-nowrap ${
              filterType === 'unread'
                ? 'bg-white text-[#1c1c1e] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#3c3c43]/70 hover:text-[#1c1c1e]'
            }`}
          >
            Belum Dibaca
          </button>
          <button
            onClick={() => setFilterType('groups')}
            className={`py-1.5 rounded-[8px] text-xs font-semibold transition whitespace-nowrap ${
              filterType === 'groups'
                ? 'bg-white text-[#1c1c1e] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#3c3c43]/70 hover:text-[#1c1c1e]'
            }`}
          >
            Grup ({groups.length})
          </button>
        </div>
      </div>

      {/* Minimal Stories Row */}
      {stories.length > 0 && (
        <div className="px-3.5 py-2.5 border-b border-black/[0.06] flex items-center gap-3 overflow-x-auto no-scrollbar">
          {stories.map((story) => (
            <div
              key={story.timestamp}
              onClick={() => onViewStory(story)}
              className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
            >
              <div className="w-12 h-12 rounded-full p-[2px] ring-2 ring-[#007aff]">
                <div className="w-full h-full rounded-full bg-[#f2f2f7] flex items-center justify-center text-[#1c1c1e] font-bold text-xs">
                  {story.senderName.charAt(0).toUpperCase()}
                </div>
              </div>
              <span className="text-[10px] text-[#3c3c43] font-medium truncate max-w-[54px] text-center">
                {story.senderName}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* iMessage Conversation List */}
      <div className="flex-1 overflow-y-auto divide-y divide-black/[0.06]">
        {(filterType === 'all' || filterType === 'groups') && filteredGroups.length > 0 && (
          <div>
            {filteredGroups.map((group) => {
              const preview = getGroupPreview(group.id);
              return (
                <div
                  key={group.id}
                  onClick={() => onSelectGroup(group)}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[#f2f2f7]/60 active:bg-[#e5e5ea]/60 transition cursor-pointer group"
                >
                  <div className="w-12 h-12 rounded-full bg-[#34c759] flex items-center justify-center text-white font-bold text-sm shrink-0">
                    <i className="fa-solid fa-users text-sm"></i>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="font-semibold text-[14px] text-[#1c1c1e] truncate">
                        {group.name}
                      </h4>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {preview.lastMessage && (
                          <span className="text-[11px] text-[#8e8e93] font-mono tabular-nums">
                            {preview.lastMessage.time}
                          </span>
                        )}
                        <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[12px] text-[#8e8e93] truncate pr-2">
                        {preview.lastMessage ? (
                          renderSnippet(preview.lastMessage)
                        ) : (
                          <span>{group.members.length} anggota</span>
                        )}
                      </p>
                      {preview.unreadCount > 0 && (
                        <span className="bg-[#007aff] text-white font-semibold text-[11px] px-1.5 rounded-full min-w-[20px] text-center tabular-nums">
                          {preview.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {sortedContacts.length === 0 && filteredGroups.length === 0 ? (
          <div className="py-14 flex flex-col items-center justify-center text-center p-4">
            <div className="w-14 h-14 rounded-full bg-[#f2f2f7] flex items-center justify-center text-[#8e8e93] mb-3">
              <i className="fa-regular fa-comment-dots text-2xl"></i>
            </div>
            <h4 className="font-semibold text-sm text-[#1c1c1e]">Belum Ada Percakapan</h4>
            <p className="text-xs text-[#8e8e93] mt-1 max-w-[230px] leading-relaxed">
              Tambahkan kontak dengan ID Lumo atau buka Ruang Publik untuk mengobrol dengan semua pengguna.
            </p>
            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={onOpenAddModal}
                className="min-h-[42px] px-5 py-2 bg-[#007aff] hover:bg-[#0066d6] text-white rounded-full text-xs font-semibold transition cursor-pointer"
              >
                + Pesan Baru
              </button>
              {onOpenGlobal && (
                <button
                  onClick={onOpenGlobal}
                  className="min-h-[42px] px-4 py-2 bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e] rounded-full text-xs font-semibold transition cursor-pointer"
                >
                  Ruang Publik
                </button>
              )}
            </div>
          </div>
        ) : (
          sortedContacts
            .filter((c) => {
              if (filterType === 'unread') {
                const prev = getContactPreview(c.pin);
                return prev.unreadCount > 0;
              }
              if (filterType === 'groups') return false;
              return true;
            })
            .map((contact) => {
              const displayName = contact.customNickname || contact.name;
              const preview = getContactPreview(contact.pin);
              const avatarTone = getAvatarTone(contact.pin);

              return (
                <div
                  key={contact.pin}
                  onClick={() => onSelectContact(contact)}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[#f2f2f7]/60 active:bg-[#e5e5ea]/60 transition cursor-pointer group"
                >
                  <div className="relative shrink-0">
                    <div
                      className={`w-12 h-12 rounded-full ${avatarTone} flex items-center justify-center text-white font-semibold text-base`}
                    >
                      {displayName.charAt(0).toUpperCase()}
                    </div>

                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        contact.isOnline ? 'bg-[#34c759]' : 'bg-[#c7c7cc]'
                      }`}
                      title={contact.isOnline ? 'Online' : 'Offline'}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {contact.isPinned && (
                          <i className="fa-solid fa-thumbtack text-[10px] text-[#007aff]"></i>
                        )}
                        <h4 className="font-semibold text-[14px] text-[#1c1c1e] truncate">
                          {displayName}
                        </h4>
                        <span
                          className={`text-[10px] font-medium shrink-0 ${
                            contact.isOnline ? 'text-[#34c759]' : 'text-[#8e8e93]'
                          }`}
                        >
                          · {contact.isOnline ? 'Online' : 'Offline'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {preview.lastMessage && (
                          <span className="text-[11px] text-[#8e8e93] font-mono tabular-nums">
                            {preview.lastMessage.time}
                          </span>
                        )}
                        <i className="fa-solid fa-chevron-right text-[10px] text-[#c7c7cc]"></i>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[12px] text-[#8e8e93] truncate pr-2">
                        {preview.lastMessage && preview.lastMessage.sender === myPin && (
                          <span
                            className={`text-[11px] ${
                              preview.lastMessage.status === 'R'
                                ? 'text-[#007aff] font-semibold'
                                : 'text-[#8e8e93]'
                            }`}
                          >
                            {preview.lastMessage.status === 'R' ? '✓✓' : '✓'}
                          </span>
                        )}
                        <span className="truncate">
                          {preview.lastMessage ? (
                            renderSnippet(preview.lastMessage)
                          ) : contact.lastSeen ? (
                            <span>Dilihat {formatLastSeen(contact.lastSeen)}</span>
                          ) : (
                            <span className="font-mono text-[11px]">ID: {contact.pin}</span>
                          )}
                        </span>
                      </div>

                      {preview.unreadCount > 0 && (
                        <span className="bg-[#007aff] text-white font-semibold text-[11px] px-1.5 rounded-full min-w-[20px] text-center tabular-nums">
                          {preview.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => onTogglePinContact(contact.pin)}
                      className="p-1.5 rounded-full text-[#8e8e93] hover:text-[#007aff] text-[11px]"
                      title={contact.isPinned ? 'Lepas Sematan' : 'Sematkan'}
                    >
                      <i className="fa-solid fa-thumbtack"></i>
                    </button>
                    <button
                      onClick={() => onEditNickname(contact.pin, contact.customNickname || contact.name)}
                      className="p-1.5 rounded-full text-[#8e8e93] hover:text-[#1c1c1e] text-[11px]"
                      title="Edit Nama"
                    >
                      <i className="fa-solid fa-pen"></i>
                    </button>
                    <button
                      onClick={() => onDeleteContact(contact.pin)}
                      className="p-1.5 rounded-full text-[#8e8e93] hover:text-[#ff3b30] text-[11px]"
                      title="Hapus Kontak"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* Swipe-Up Bar for Status Cerita */}
      <div
        onClick={() => setIsStoriesDrawerOpen(true)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="py-2 px-3 bg-[#f2f2f7]/80 hover:bg-[#e5e5ea]/60 border-t border-black/[0.06] flex items-center justify-center gap-2 cursor-pointer transition select-none shrink-0"
        title="Geser atau klik untuk membuka Status Cerita"
      >
        <i className="fa-solid fa-chevron-up text-[10px] text-[#8e8e93]"></i>
        <span className="text-[11px] font-semibold text-[#3c3c43]">
          Status Cerita ({stories.length})
        </span>
      </div>

      {/* Clean iOS Bottom Toolbar (Grup · Ruang Publik · Tambah) */}
      <div className="px-3 pt-2 pb-safe border-t border-black/[0.06] bg-white/95 backdrop-blur-xl flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenCreateGroup}
          className="min-h-[44px] px-3.5 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e] text-xs font-semibold transition flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer"
          title="Buat Grup Baru"
        >
          <i className="fa-solid fa-users text-[#007aff] text-xs"></i>
          <span>Grup</span>
        </button>

        {onOpenGlobal && (
          <button
            onClick={onOpenGlobal}
            className="flex-1 min-h-[44px] px-3 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e] text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            title="Chat Publik"
          >
            <i className="fa-solid fa-earth-asia text-[#007aff] text-xs"></i>
            <span>Chat Publik</span>
          </button>
        )}

        <button
          onClick={onOpenAddModal}
          className="min-h-[44px] px-4 rounded-full bg-[#007aff] hover:bg-[#0066d6] text-white text-xs font-semibold transition flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer"
          title="Tambah Kontak"
        >
          <i className="fa-solid fa-plus text-xs"></i>
          <span>Tambah</span>
        </button>
      </div>

      <StoriesDrawer
        isOpen={isStoriesDrawerOpen}
        stories={stories}
        myPin={myPin}
        myName={name}
        onClose={() => setIsStoriesDrawerOpen(false)}
        onOpenAddStory={() => {
          setIsStoriesDrawerOpen(false);
          if (onOpenStoryModal) onOpenStoryModal();
        }}
        onViewStory={(s) => {
          setIsStoriesDrawerOpen(false);
          onViewStory(s);
        }}
      />
    </div>
  );
};

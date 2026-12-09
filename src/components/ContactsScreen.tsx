import React, { useState } from 'react';
import { Contact, Presence, Story, GroupRoom, Message } from '../types';
import { StoriesDrawer } from './StoriesDrawer';
import { parseEmojiSticker } from '../utils/emojiSticker';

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
  onOpenRandomChat?: () => void;
  onOpenStoryModal?: () => void;
  onSelectContact: (contact: Contact) => void;
  onSelectGroup: (group: GroupRoom) => void;
  onDeleteContact: (pin: string) => void;
  onTogglePinContact: (pin: string) => void;
  onEditNickname: (pin: string, current: string) => void;
  onViewStory: (story: Story) => void;
}

export const ContactsScreen: React.FC<Props> = ({
  myPin,
  name,
  stories,
  contacts,
  groups,
  onOpenAddModal,
  onOpenCreateGroup,
  onOpenRandomChat,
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
    if (m.deletedForEveryone) return <span className="italic text-slate-400">Pesan ditarik</span>;
    if (m.isPing) return <span className="text-red-500 font-semibold">PING!</span>;
    if (m.text.startsWith('[AUDIO]:')) {
      return (
        <span className="text-sky-600 font-medium inline-flex items-center gap-1">
          <i className="fa-solid fa-microphone text-[10px]"></i> Pesan Suara
        </span>
      );
    }
    const stickerCheck = parseEmojiSticker(m.text);
    if (stickerCheck.isSticker) {
      return <span className="font-medium text-slate-700">{m.text} Stiker</span>;
    }
    return <span>{m.text.length > 32 ? `${m.text.substring(0, 32)}...` : m.text}</span>;
  };

  const sortedContacts = [...filteredContacts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return (b.lastActivity || 0) - (a.lastActivity || 0);
  });

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden select-none">
      {/* Simplified Search & Filter Bar */}
      <div className="p-3 pb-2 border-b border-slate-100 space-y-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari obrolan atau ID..."
            className="w-full bg-slate-100 focus:bg-white pl-9 pr-8 py-2.5 rounded-xl text-xs outline-none font-sans transition border border-transparent focus:border-sky-500 placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 text-sm"
            >
              &times;
            </button>
          )}
        </div>

        {/* Clean Underline Filter Tabs */}
        <div className="flex items-center gap-4 px-1 pt-0.5 border-t border-slate-50">
          <button
            onClick={() => setFilterType('all')}
            className={`py-1.5 text-xs font-semibold transition border-b-2 whitespace-nowrap ${
              filterType === 'all'
                ? 'border-sky-600 text-sky-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Semua ({contacts.length})
          </button>
          <button
            onClick={() => setFilterType('unread')}
            className={`py-1.5 text-xs font-semibold transition border-b-2 whitespace-nowrap ${
              filterType === 'unread'
                ? 'border-sky-600 text-sky-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Belum Dibaca
          </button>
          <button
            onClick={() => setFilterType('groups')}
            className={`py-1.5 text-xs font-semibold transition border-b-2 whitespace-nowrap ${
              filterType === 'groups'
                ? 'border-sky-600 text-sky-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Grup ({groups.length})
          </button>
        </div>
      </div>

      {/* Stories Tray */}
      {stories.length > 0 && (
        <div className="px-3 py-2 border-b border-slate-100 flex items-center gap-3 overflow-x-auto no-scrollbar">
          {stories.map((story) => (
            <div
              key={story.timestamp}
              onClick={() => onViewStory(story)}
              className="flex flex-col items-center gap-1 cursor-pointer shrink-0 group"
            >
              <div className="w-11 h-11 rounded-full p-[2px] ring-2 ring-emerald-500">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
                  {story.senderName.charAt(0).toUpperCase()}
                </div>
              </div>
              <span className="text-[10px] text-slate-600 font-medium truncate max-w-[52px] text-center">
                {story.senderName}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {(filterType === 'all' || filterType === 'groups') && filteredGroups.length > 0 && (
          <div className="bg-slate-50/40">
            {filteredGroups.map((group) => {
              const preview = getGroupPreview(group.id);
              return (
                <div
                  key={group.id}
                  onClick={() => onSelectGroup(group)}
                  className="flex items-center gap-3 px-3.5 py-3 hover:bg-slate-50 transition cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    <i className="fa-solid fa-users text-sm"></i>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="font-bold text-xs text-slate-900 truncate group-hover:text-sky-600 transition">
                        {group.name}
                      </h4>
                      {preview.lastMessage && (
                        <span className="text-[10px] text-slate-400">
                          {preview.lastMessage.time}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-slate-500 truncate pr-2">
                        {preview.lastMessage ? (
                          renderSnippet(preview.lastMessage)
                        ) : (
                          <span className="italic text-slate-400">Belum ada obrolan</span>
                        )}
                      </p>
                      {preview.unreadCount > 0 && (
                        <span className="bg-emerald-600 text-white font-bold text-[10px] px-1.5 rounded-full min-w-[18px] text-center">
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
          <div className="py-12 flex flex-col items-center justify-center text-center p-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <i className="fa-regular fa-comments text-2xl"></i>
            </div>
            <h4 className="font-bold text-sm text-slate-800">Belum Ada Obrolan</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
              Tambahkan kontak dengan ID Lumo atau mulai obrolan anonim di Teman Random.
            </p>
            <button
              onClick={onOpenAddModal}
              className="mt-4 min-h-[40px] px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition"
            >
              + Tambah Kontak
            </button>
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

              return (
                <div
                  key={contact.pin}
                  onClick={() => onSelectContact(contact)}
                  className="flex items-center gap-3 px-3.5 py-3 hover:bg-slate-50 transition cursor-pointer group"
                >
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
                      {displayName.charAt(0).toUpperCase()}
                    </div>

                    {contact.isOnline ? (
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white"
                        title="Online"
                      />
                    ) : contact.lastSeen ? (
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"
                        title="Offline"
                      />
                    ) : null}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {contact.isPinned && (
                          <i className="fa-solid fa-thumbtack text-[10px] text-sky-600"></i>
                        )}
                        <h4 className="font-bold text-xs text-slate-900 truncate group-hover:text-sky-600 transition">
                          {displayName}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {preview.lastMessage && (
                          <span className="text-[10px] text-slate-400">
                            {preview.lastMessage.time}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate pr-2">
                        {preview.lastMessage && preview.lastMessage.sender === myPin && (
                          <span
                            className={`text-xs ${
                              preview.lastMessage.status === 'R'
                                ? 'text-sky-600 font-bold'
                                : 'text-slate-400'
                            }`}
                          >
                            {preview.lastMessage.status === 'R' ? '✓✓' : '✓'}
                          </span>
                        )}
                        <span className="truncate">
                          {preview.lastMessage ? (
                            renderSnippet(preview.lastMessage)
                          ) : (
                            <span className="text-slate-400 font-mono text-[10px]">
                              ID: {contact.pin}
                            </span>
                          )}
                        </span>
                      </div>

                      {preview.unreadCount > 0 && (
                        <span className="bg-emerald-600 text-white font-bold text-[10px] px-1.5 rounded-full min-w-[18px] text-center">
                          {preview.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className="opacity-0 group-hover:opacity-100 transition flex items-center space-x-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => onTogglePinContact(contact.pin)}
                      className="p-1.5 rounded text-slate-400 hover:text-sky-600 text-[11px]"
                      title={contact.isPinned ? 'Lepas Sematan' : 'Sematkan'}
                    >
                      <i className="fa-solid fa-thumbtack"></i>
                    </button>
                    <button
                      onClick={() => onEditNickname(contact.pin, contact.customNickname || contact.name)}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 text-[11px]"
                      title="Edit Nama"
                    >
                      <i className="fa-solid fa-pen"></i>
                    </button>
                    <button
                      onClick={() => onDeleteContact(contact.pin)}
                      className="p-1.5 rounded text-slate-400 hover:text-red-600 text-[11px]"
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
        className="py-2 px-3 bg-slate-50 hover:bg-slate-100 border-t border-slate-100 flex items-center justify-center gap-2 cursor-pointer transition select-none shrink-0"
        title="Geser atau klik untuk membuka Status Cerita"
      >
        <i className="fa-solid fa-chevron-up text-[10px] text-slate-500"></i>
        <span className="text-[11px] font-semibold text-slate-700">
          Status Cerita ({stories.length})
        </span>
      </div>

      {/* Bottom Action Bar */}
      <div className="p-2 border-t border-slate-100 bg-white flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenCreateGroup}
          className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 shrink-0 whitespace-nowrap"
          title="Buat Grup Baru"
        >
          <i className="fa-solid fa-users text-emerald-600 text-xs"></i>
          <span>Grup</span>
        </button>

        {onOpenRandomChat && (
          <button
            onClick={onOpenRandomChat}
            className="flex-1 min-h-[40px] px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap"
            title="Teman Random"
          >
            <i className="fa-solid fa-shuffle text-sky-400 text-xs"></i>
            <span>Teman Random</span>
          </button>
        )}

        <button
          onClick={onOpenAddModal}
          className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition flex items-center gap-1.5 shrink-0 whitespace-nowrap"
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

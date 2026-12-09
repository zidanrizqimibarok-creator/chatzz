import React, { useState, useRef, useEffect } from 'react';
import { GroupRoom, Contact, Message, MessageReply } from '../types';
import { EmoticonPicker } from './EmoticonPicker';
import { WallpaperModal, WALLPAPER_PRESETS } from './Modals/WallpaperModal';
import { DeleteMessageModal } from './Modals/DeleteMessageModal';
import { GroupInfoModal } from './Modals/GroupInfoModal';
import { EmojiSticker } from './EmojiSticker';
import { parseEmojiSticker } from '../utils/emojiSticker';
import { formatClockTime, formatDayHeader, shouldShowTimeSeparator } from '../utils/dateTime';

interface Props {
  myPin: string;
  myName: string;
  group: GroupRoom;
  contacts: Contact[];
  messages: Message[];
  onlinePeers?: Record<string, { name?: string; status: string; lastSeen: number }>;
  onBack: () => void;
  onSendMessage: (text: string, caption?: string, replyTo?: MessageReply) => void;
  onEditMessage?: (timestamp: number, newText: string) => void;
  onSendPing: () => void;
  onToggleStar: (timestamp: number) => void;
  onToggleReaction: (timestamp: number, emoji: string) => void;
  onDeleteMessageForMe: (timestamp: number) => void;
  onDeleteMessageForEveryone?: (timestamp: number) => void;
  onClearGroupHistory: () => void;
  onUpdateGroupName: (groupId: string, newName: string) => void;
  onAddMembers: (groupId: string, newPins: string[]) => void;
  onRemoveMember: (groupId: string, pinToRemove: string) => void;
  onLeaveGroup: (groupId: string) => void;
  onSelectDirectContact: (contact: Contact) => void;
  onOpenImage?: (src: string) => void;
  onShowToast: (title: string, body: string) => void;
  onCopyPin: (pin: string) => void;
}

const QUICK_GROUP_REPLIES = [
  'Halo semua! 👋',
  'Ada kabar apa hari ini? 🤔',
  'Siap gas! 🚀',
  'Oke mantap 👍',
  'Lagi otw ya 🛵',
];

const MEMBER_COLOR_CLASSES = [
  'text-[#ff2d55]',
  'text-[#34c759]',
  'text-[#5856d6]',
  'text-[#ff9500]',
  'text-[#af52de]',
  'text-[#007aff]',
];

function getMemberColorClass(pin: string) {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    hash = (hash << 5) - hash + pin.charCodeAt(i);
    hash |= 0;
  }
  return MEMBER_COLOR_CLASSES[Math.abs(hash) % MEMBER_COLOR_CLASSES.length];
}

export const GroupChatScreen: React.FC<Props> = ({
  myPin,
  group,
  contacts,
  messages,
  onlinePeers = {},
  onBack,
  onSendMessage,
  onEditMessage,
  onSendPing,
  onToggleStar,
  onToggleReaction,
  onDeleteMessageForMe,
  onDeleteMessageForEveryone,
  onUpdateGroupName,
  onAddMembers,
  onRemoveMember,
  onLeaveGroup,
  onSelectDirectContact,
  onShowToast,
  onCopyPin,
}) => {
  const [inputText, setInputText] = useState('');
  const [isEmoticonOpen, setIsEmoticonOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [clockText, setClockText] = useState(() => formatClockTime(Date.now()));

  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [selectedActionTs, setSelectedActionTs] = useState<number | null>(null);
  const [highlightedTs, setHighlightedTs] = useState<number | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const [wallpaperId, setWallpaperId] = useState<string>(() => {
    return (
      localStorage.getItem(`chatzz_wallpaper_${group.id}`) ||
      localStorage.getItem('chatzz_wallpaper') ||
      'ios-clean'
    );
  });
  const [isWallpaperModalOpen, setIsWallpaperModalOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recordStreamRef = useRef<MediaStream | null>(null);

  const [playingAudioTimestamp, setPlayingAudioTimestamp] = useState<number | null>(null);
  const activeAudioInstanceRef = useRef<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const messageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const activeWallpaper =
    WALLPAPER_PRESETS.find((wp) => wp.id === wallpaperId) || WALLPAPER_PRESETS[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(formatClockTime(Date.now()));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!showScrollBottom) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, showScrollBottom]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) {
        setShowPlusMenu(false);
      }
    };
    if (showPlusMenu) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showPlusMenu]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (recordStreamRef.current) {
        recordStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (activeAudioInstanceRef.current) {
        activeAudioInstanceRef.current.pause();
      }
    };
  }, []);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 180);
  };

  const scrollToMessage = (ts?: number) => {
    if (!ts) return;
    const node = messageRefs.current[ts];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedTs(ts);
      setTimeout(() => setHighlightedTs(null), 1500);
    }
  };

  const handleSelectWallpaper = (newWpId: string) => {
    setWallpaperId(newWpId);
    localStorage.setItem(`chatzz_wallpaper_${group.id}`, newWpId);
    onShowToast('Latar Diperbarui', 'Latar belakang grup berhasil diubah.');
  };

  const getMemberDisplayName = (pin: string, senderName?: string) => {
    if (pin === myPin) return 'Kamu';
    const c = contacts.find((contact) => contact.pin === pin);
    if (c) return c.customNickname || c.name;
    if (senderName) return senderName;
    return `User ${pin.substring(2, 6)}`;
  };

  const startReply = (msg: Message) => {
    setEditingMessage(null);
    setReplyingTo(msg);
    setSelectedActionTs(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      onShowToast('Disalin', 'Teks pesan disalin.');
    });
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    if (editingMessage && onEditMessage) {
      onEditMessage(editingMessage.timestamp, trimmed);
      setEditingMessage(null);
      setInputText('');
      return;
    }

    const replyPayload: MessageReply | undefined = replyingTo
      ? {
          text: replyingTo.text.startsWith('[AUDIO]:') ? 'Pesan Suara' : replyingTo.text,
          sender: replyingTo.sender,
          senderName: getMemberDisplayName(replyingTo.sender, replyingTo.senderName),
          timestamp: replyingTo.timestamp,
        }
      : undefined;

    onSendMessage(trimmed, undefined, replyPayload);
    setInputText('');
    setReplyingTo(null);
    setIsEmoticonOpen(false);
    setSelectedActionTs(null);
  };

  const handleSendSticker = (emoji: string) => {
    const replyPayload: MessageReply | undefined = replyingTo
      ? {
          text: replyingTo.text.startsWith('[AUDIO]:') ? 'Pesan Suara' : replyingTo.text,
          sender: replyingTo.sender,
          senderName: getMemberDisplayName(replyingTo.sender, replyingTo.senderName),
          timestamp: replyingTo.timestamp,
        }
      : undefined;

    onSendMessage(emoji, undefined, replyPayload);
    setReplyingTo(null);
    setIsEmoticonOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordStreamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          if (base64Audio) {
            onSendMessage(`[AUDIO]:${base64Audio}`);
          }
        };
        reader.readAsDataURL(audioBlob);

        if (recordStreamRef.current) {
          recordStreamRef.current.getTracks().forEach((track) => track.stop());
          recordStreamRef.current = null;
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      onShowToast('Mikrofon Gagal', 'Izinkan akses mikrofon untuk merekam VN.');
    }
  };

  const handleStopRecording = (shouldSend = true) => {
    if (!mediaRecorderRef.current) return;
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);

    if (shouldSend) {
      mediaRecorderRef.current.stop();
    } else {
      if (recordStreamRef.current) {
        recordStreamRef.current.getTracks().forEach((track) => track.stop());
        recordStreamRef.current = null;
      }
      audioChunksRef.current = [];
    }

    setIsRecording(false);
    setRecordSeconds(0);
    mediaRecorderRef.current = null;
  };

  const handlePlayAudio = (timestamp: number, base64Audio: string) => {
    if (playingAudioTimestamp === timestamp) {
      activeAudioInstanceRef.current?.pause();
      setPlayingAudioTimestamp(null);
      return;
    }

    if (activeAudioInstanceRef.current) {
      activeAudioInstanceRef.current.pause();
    }

    const audio = new Audio(base64Audio);
    activeAudioInstanceRef.current = audio;
    setPlayingAudioTimestamp(timestamp);

    audio.onended = () => setPlayingAudioTimestamp(null);
    audio.onerror = () => {
      setPlayingAudioTimestamp(null);
      onShowToast('Pemutaran Gagal', 'Audio tidak dapat diputar.');
    };

    audio.play().catch(() => setPlayingAudioTimestamp(null));
  };

  let filteredMessages = messages;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredMessages = filteredMessages.filter((m) => {
      const textMatch = m.text.toLowerCase().includes(q);
      const senderMatch =
        m.sender.toLowerCase().includes(q) ||
        (m.senderName && m.senderName.toLowerCase().includes(q));
      return textMatch || senderMatch;
    });
  }

  const formatRecordTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const onlineMembersCount = group.members.filter((pin) => {
    if (pin === myPin) return true;
    const peer = onlinePeers[pin];
    if (peer) return peer.status === 'online';
    const c = contacts.find((ct) => ct.pin === pin);
    return !!c?.isOnline;
  }).length;

  return (
    <div
      className="absolute inset-0 bg-white flex flex-col z-20 select-none"
      onClick={() => selectedActionTs && setSelectedActionTs(null)}
    >
      {/* Frosted iMessage Group Header */}
      <div className="h-14 bg-white/90 backdrop-blur-xl border-b border-black/[0.08] px-2.5 sm:px-3.5 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden">
          <button
            onClick={onBack}
            className="min-h-[44px] px-2 rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center gap-1 transition shrink-0 cursor-pointer"
            title="Kembali"
          >
            <i className="fa-solid fa-chevron-left text-sm"></i>
            <span className="text-xs font-medium hidden sm:inline">Obrolan</span>
          </button>

          <div
            onClick={() => setIsGroupInfoOpen(true)}
            className="flex items-center gap-2.5 cursor-pointer truncate"
          >
            <div className="w-9 h-9 rounded-full bg-[#34c759] flex items-center justify-center text-white text-xs font-bold shrink-0">
              <i className="fa-solid fa-users"></i>
            </div>

            <div className="truncate">
              <h3 className="font-semibold text-[14px] leading-tight truncate text-[#1c1c1e]">
                {group.name}
              </h3>
              <p className="text-[11px] text-[#8e8e93] truncate flex items-center gap-1.5">
                <span className="tabular-nums">{group.members.length} anggota</span>
                <span className="text-[#c7c7cc]" aria-hidden="true">·</span>
                <span className="text-[#34c759] font-semibold tabular-nums">
                  {onlineMembersCount} online
                </span>
                <span className="text-[#c7c7cc] hidden sm:inline" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums hidden sm:inline">{clockText}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center transition cursor-pointer ${
              showSearch ? 'bg-[#007aff]/12 text-[#007aff]' : 'hover:bg-[#f2f2f7] text-[#007aff]'
            }`}
            title="Cari Pesan"
          >
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </button>

          <button
            onClick={() => setIsWallpaperModalOpen(true)}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center justify-center transition cursor-pointer"
            title="Latar Obrolan"
          >
            <i className="fa-regular fa-image text-xs"></i>
          </button>

          <button
            onClick={() => setIsGroupInfoOpen(true)}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center justify-center transition cursor-pointer"
            title="Info Grup"
          >
            <i className="fa-solid fa-circle-info text-sm"></i>
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="bg-[#f2f2f7] px-3 py-2 border-b border-black/[0.06] flex items-center gap-2 text-xs shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pesan di grup..."
            className="flex-1 bg-white border border-black/[0.06] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#007aff] text-[#1c1c1e]"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-[#007aff] text-xs px-2 font-semibold"
            >
              Hapus
            </button>
          )}
        </div>
      )}

      {/* Messages Flow */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2 relative"
        style={activeWallpaper.style}
      >
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-xs font-medium text-[#8e8e93] bg-[#f2f2f7]/90 px-4 py-2 rounded-full">
              {searchQuery ? 'Tidak ada pesan yang cocok.' : `Mulai obrolan di ${group.name}`}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg, index) => {
            const isMe = msg.sender === myPin;
            const isLegacyImage = msg.text.startsWith('[IMG]:') || msg.text.startsWith('[IMAGE]:');
            const isAudio = msg.text.startsWith('[AUDIO]:');
            const audioSrc = isAudio ? msg.text.substring(8) : '';
            const memberColor = getMemberColorClass(msg.sender);
            const senderDisplayName = getMemberDisplayName(msg.sender, msg.senderName);
            const sticker = !msg.deletedForEveryone
              ? parseEmojiSticker(msg.text)
              : { isSticker: false, emojis: [], count: 0 };
            const prevMsg = index > 0 ? filteredMessages[index - 1] : undefined;
            const showDateDivider = shouldShowTimeSeparator(prevMsg?.timestamp, msg.timestamp);
            const isActionOpen = selectedActionTs === msg.timestamp;
            const isHighlighted = highlightedTs === msg.timestamp;

            return (
              <React.Fragment key={msg.timestamp || index}>
                {showDateDivider && (
                  <div className="flex justify-center py-1.5">
                    <span className="text-[11px] font-medium text-[#8e8e93] tabular-nums bg-white/75 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
                      {formatDayHeader(msg.timestamp)}
                    </span>
                  </div>
                )}

                <div
                  ref={(el) => {
                    messageRefs.current[msg.timestamp] = el;
                  }}
                  onTouchStart={(e) => {
                    touchStartXRef.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartXRef.current !== null) {
                      const dx = e.changedTouches[0].clientX - touchStartXRef.current;
                      if (dx > 55 && !msg.deletedForEveryone) {
                        startReply(msg);
                      }
                      touchStartXRef.current = null;
                    }
                  }}
                  className={`flex flex-col transition-colors rounded-2xl ${
                    isMe ? 'items-end' : 'items-start'
                  } group ${isHighlighted ? 'bg-[#007aff]/10 p-1 -m-1' : ''}`}
                >
                  {!isMe && (
                    <span className={`text-[11px] font-semibold ml-2 mb-0.5 ${memberColor}`}>
                      {senderDisplayName}
                    </span>
                  )}

                  {sticker.isSticker ? (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedActionTs(isActionOpen ? null : msg.timestamp);
                      }}
                      className={`flex flex-col cursor-pointer ${
                        isMe ? 'items-end' : 'items-start'
                      }`}
                    >
                      {msg.replyTo && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            scrollToMessage(msg.replyTo?.timestamp);
                          }}
                          className="mb-1 px-3 py-1.5 rounded-2xl bg-[#f2f2f7] text-left text-xs max-w-[72%]"
                        >
                          <div className="font-semibold text-[11px] text-[#007aff]">
                            ↩ {msg.replyTo.senderName || msg.replyTo.sender}
                          </div>
                          <div className="text-[11px] text-[#3c3c43] truncate">
                            {msg.replyTo.text}
                          </div>
                        </button>
                      )}
                      <EmojiSticker emojis={sticker.emojis} align={isMe ? 'right' : 'left'} />
                      <span className="text-[10px] text-[#8e8e93] font-mono tabular-nums px-1">
                        {msg.time}
                      </span>
                    </div>
                  ) : (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!msg.deletedForEveryone) {
                          setSelectedActionTs(isActionOpen ? null : msg.timestamp);
                        }
                      }}
                      className={`relative max-w-[80%] sm:max-w-[68%] px-3.5 py-2 cursor-pointer ${
                        isMe ? 'modern-bubble-sent' : 'modern-bubble-received'
                      }`}
                    >
                      {msg.replyTo && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            scrollToMessage(msg.replyTo?.timestamp);
                          }}
                          className={`w-full mb-1.5 px-2.5 py-1.5 rounded-xl text-left text-xs block transition ${
                            isMe
                              ? 'bg-white/15 hover:bg-white/25 text-white'
                              : 'bg-black/[0.06] hover:bg-black/[0.1] text-[#1c1c1e]'
                          }`}
                        >
                          <div
                            className={`font-semibold text-[10px] leading-tight ${
                              isMe ? 'text-white/95' : 'text-[#007aff]'
                            }`}
                          >
                            ↩ {msg.replyTo.senderName || msg.replyTo.sender}
                          </div>
                          <div className="text-[11px] truncate opacity-85 mt-0.5">
                            {msg.replyTo.text}
                          </div>
                        </button>
                      )}

                      {msg.deletedForEveryone ? (
                        <span
                          className={`italic text-xs flex items-center gap-1.5 ${
                            isMe ? 'text-white/75' : 'text-[#8e8e93]'
                          }`}
                        >
                          <i className="fa-solid fa-ban text-[11px]"></i> Pesan ditarik.
                        </span>
                      ) : msg.isPing ? (
                        <div
                          className={`flex items-center gap-1.5 font-extrabold text-sm tracking-wide mb-0.5 ${
                            isMe ? 'text-white' : 'text-[#ff3b30]'
                          }`}
                        >
                          <i className="fa-solid fa-bell"></i>
                          <span>PING!</span>
                        </div>
                      ) : isLegacyImage ? (
                        <span
                          className={`italic text-xs flex items-center gap-1.5 ${
                            isMe ? 'text-white/80' : 'text-[#8e8e93]'
                          }`}
                        >
                          <i className="fa-regular fa-image text-[11px]"></i> Media foto
                        </span>
                      ) : isAudio ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-2.5 py-0.5 pr-1 min-w-[170px]"
                        >
                          <button
                            onClick={() => handlePlayAudio(msg.timestamp, audioSrc)}
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition ${
                              isMe ? 'bg-white text-[#007aff]' : 'bg-[#007aff] text-white'
                            }`}
                          >
                            <i
                              className={`fa-solid ${
                                playingAudioTimestamp === msg.timestamp ? 'fa-pause' : 'fa-play'
                              }`}
                            ></i>
                          </button>
                          <span className={`text-[11px] ${isMe ? 'text-white/85' : 'text-[#8e8e93]'}`}>
                            Pesan Suara
                          </span>
                        </div>
                      ) : (
                        <p className="text-[14px] sm:text-[13.5px] whitespace-pre-wrap break-words leading-snug">
                          {msg.text}
                        </p>
                      )}

                      <div
                        className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] font-mono tabular-nums ${
                          isMe ? 'text-white/75' : 'text-[#8e8e93]'
                        }`}
                      >
                        {msg.isStarred && (
                          <i className={`fa-solid fa-star text-[9px] ${isMe ? 'text-white' : 'text-[#ff9500]'}`}></i>
                        )}
                        {msg.isEdited && <span className="italic font-sans text-[9px]">diedit</span>}
                        <span>{msg.time}</span>
                        {isMe && (
                          <span className="font-semibold font-sans">
                            {msg.status === 'R' ? '✓✓' : '✓'}
                          </span>
                        )}
                      </div>

                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {Object.entries(msg.reactions).map(([emoji, users]) => {
                            if (users.length === 0) return null;
                            const hasReacted = users.includes(myPin);
                            return (
                              <button
                                key={emoji}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleReaction(msg.timestamp, emoji);
                                }}
                                className={`px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1 transition ${
                                  hasReacted
                                    ? 'bg-white text-[#1c1c1e] font-semibold shadow-xs'
                                    : 'bg-white/80 text-[#3c3c43]'
                                }`}
                              >
                                <span>{emoji}</span>
                                <span className="tabular-nums">{users.length}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Touch & Click Friendly Group Action Bar */}
                  {isActionOpen && !msg.deletedForEveryone && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1.5 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.16)] border border-black/[0.08] p-2 z-30 animate-fade-in-slide space-y-1.5 max-w-[280px]"
                    >
                      {!sticker.isSticker && (
                        <div className="flex items-center justify-between gap-1 px-1 pb-1.5 border-b border-black/[0.06]">
                          {['❤️', '👍', '😂', '☺️', '😮', '😢', '🔥'].map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => {
                                onToggleReaction(msg.timestamp, emoji);
                                setSelectedActionTs(null);
                              }}
                              className="w-7 h-7 rounded-full hover:bg-[#f2f2f7] active:scale-125 flex items-center justify-center text-base transition"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-1 flex-wrap">
                        <button
                          type="button"
                          onClick={() => startReply(msg)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                        >
                          <i className="fa-solid fa-reply text-[#007aff]"></i>
                          <span>Balas</span>
                        </button>
                        {!isAudio && !isLegacyImage && (
                          <button
                            type="button"
                            onClick={() => {
                              handleCopyText(msg.text);
                              setSelectedActionTs(null);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                          >
                            <i className="fa-regular fa-copy text-[#8e8e93]"></i>
                            <span>Salin</span>
                          </button>
                        )}
                        {isMe && !isAudio && !isLegacyImage && !sticker.isSticker && onEditMessage && (
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingTo(null);
                              setEditingMessage(msg);
                              setInputText(msg.text);
                              setSelectedActionTs(null);
                              setTimeout(() => inputRef.current?.focus(), 50);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                          >
                            <i className="fa-solid fa-pen text-[#5856d6]"></i>
                            <span>Edit</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onToggleStar(msg.timestamp);
                            setSelectedActionTs(null);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                        >
                          <i className={`fa-solid fa-star ${msg.isStarred ? 'text-[#ff9500]' : 'text-[#8e8e93]'}`}></i>
                          <span>Bintang</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMessageToDelete(msg);
                            setSelectedActionTs(null);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-[#ff3b30]/10 hover:bg-[#ff3b30]/20 text-[11px] font-semibold text-[#ff3b30] flex items-center gap-1"
                        >
                          <i className="fa-regular fa-trash-can"></i>
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />

        {showScrollBottom && (
          <button
            type="button"
            onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="fixed bottom-20 right-4 w-10 h-10 rounded-full bg-white/95 backdrop-blur-md shadow-lg border border-black/[0.08] text-[#007aff] flex items-center justify-center z-20 cursor-pointer"
            title="Ke pesan terbaru"
          >
            <i className="fa-solid fa-chevron-down text-xs"></i>
          </button>
        )}
      </div>

      {/* Reply Banner */}
      {replyingTo && (
        <div className="px-4 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center justify-between shrink-0">
          <div className="text-xs min-w-0">
            <div className="font-semibold text-[11px] text-[#007aff]">
              Membalas {getMemberDisplayName(replyingTo.sender, replyingTo.senderName)}
            </div>
            <div className="text-[#3c3c43] truncate text-[11px] mt-0.5">
              {replyingTo.text.startsWith('[AUDIO]:') ? 'Pesan Suara' : replyingTo.text}
            </div>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="w-7 h-7 rounded-full hover:bg-black/5 text-[#8e8e93] flex items-center justify-center text-sm font-bold ml-2"
          >
            &times;
          </button>
        </div>
      )}

      {/* Edit Mode Banner */}
      {editingMessage && (
        <div className="px-4 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center justify-between shrink-0">
          <div className="text-xs text-[#007aff] flex items-center gap-1.5 font-semibold">
            <i className="fa-solid fa-pen text-[10px]"></i>
            <span>Mengedit Pesan Grup</span>
          </div>
          <button
            onClick={() => {
              setEditingMessage(null);
              setInputText('');
            }}
            className="text-xs text-[#007aff] font-semibold"
          >
            Batal
          </button>
        </div>
      )}

      {showQuickReplies && (
        <div className="bg-[#f2f2f7] px-3 py-2 border-t border-black/[0.06] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {QUICK_GROUP_REPLIES.map((reply, i) => (
            <button
              key={i}
              onClick={() => {
                onSendMessage(reply);
                setShowQuickReplies(false);
              }}
              className="text-xs bg-white hover:bg-[#e5e5ea] text-[#1c1c1e] font-medium px-3 py-1.5 rounded-full whitespace-nowrap border border-black/[0.06] transition shrink-0"
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      <EmoticonPicker
        isOpen={isEmoticonOpen}
        onClose={() => setIsEmoticonOpen(false)}
        onSelect={(emo: string) => setInputText((prev) => prev + emo)}
        onSendSticker={handleSendSticker}
      />

      {/* iMessage Composer */}
      <div className="px-3 pt-2 pb-safe bg-white/95 backdrop-blur-xl border-t border-black/[0.06] flex items-center gap-2 shrink-0">
        {isRecording ? (
          <div className="flex-1 bg-[#f2f2f7] rounded-full px-4 py-1.5 flex items-center justify-between text-[#ff3b30]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">Merekam...</span>
              <span className="font-mono text-xs font-bold tabular-nums">{formatRecordTime(recordSeconds)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleStopRecording(false)}
                className="px-2.5 py-1 text-[#8e8e93] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => handleStopRecording(true)}
                className="px-3.5 py-1 bg-[#007aff] text-white text-xs font-semibold rounded-full"
              >
                Kirim
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative" ref={plusMenuRef}>
              <button
                type="button"
                onClick={() => setShowPlusMenu(!showPlusMenu)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
                  showPlusMenu
                    ? 'bg-[#007aff] text-white'
                    : 'bg-[#f2f2f7] text-[#3c3c43] hover:bg-[#e5e5ea]'
                }`}
                title="Lainnya"
              >
                <i className="fa-solid fa-plus text-sm"></i>
              </button>

              {showPlusMenu && (
                <div className="absolute bottom-12 left-0 w-44 bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.14)] py-1.5 z-30 animate-fade-in-slide text-[#1c1c1e]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickReplies(!showQuickReplies);
                      setShowPlusMenu(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5"
                  >
                    <i className="fa-solid fa-bolt text-[#007aff] w-4"></i>
                    <span>Balasan Cepat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPlusMenu(false);
                      onSendPing();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5"
                  >
                    <i className="fa-solid fa-bell text-[#ff9500] w-4"></i>
                    <span>Kirim PING Grup</span>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsEmoticonOpen(!isEmoticonOpen)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
                isEmoticonOpen
                  ? 'bg-[#007aff]/12 text-[#007aff]'
                  : 'text-[#8e8e93] hover:bg-[#f2f2f7] hover:text-[#1c1c1e]'
              }`}
              title="Stiker & Emoji"
            >
              <i className="fa-regular fa-face-smile text-lg"></i>
            </button>

            <div className="flex-1 min-w-0 flex items-center bg-white border border-[#d1d1d6] focus-within:border-[#007aff] rounded-full pl-3.5 pr-1.5 py-1 transition">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={replyingTo ? 'Tulis balasan grup...' : 'iMessage Grup'}
                className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-xs text-[#1c1c1e] outline-none placeholder:text-[#8e8e93] py-1"
              />

              {inputText.trim() ? (
                <button
                  onClick={handleSend}
                  className="w-7 h-7 rounded-full bg-[#007aff] hover:bg-[#0066d6] text-white flex items-center justify-center active:scale-95 transition shrink-0 cursor-pointer"
                  title="Kirim"
                >
                  <i className="fa-solid fa-arrow-up text-xs"></i>
                </button>
              ) : (
                <button
                  onClick={handleStartRecording}
                  disabled={isRecording}
                  className="w-7 h-7 rounded-full text-[#8e8e93] hover:text-[#007aff] flex items-center justify-center transition shrink-0 cursor-pointer"
                  title="Pesan Suara"
                >
                  <i className="fa-solid fa-microphone text-xs"></i>
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <GroupInfoModal
        isOpen={isGroupInfoOpen}
        group={group}
        myPin={myPin}
        contacts={contacts}
        onClose={() => setIsGroupInfoOpen(false)}
        onUpdateGroupName={onUpdateGroupName}
        onAddMembers={onAddMembers}
        onRemoveMember={onRemoveMember}
        onLeaveGroup={onLeaveGroup}
        onSelectDirectChat={(pin) => {
          const contact = contacts.find((c) => c.pin === pin);
          if (contact) {
            onSelectDirectContact(contact);
          } else {
            onShowToast('Kontak Belum Disimpan', `ID ${pin} belum tersimpan di kontak.`);
          }
        }}
        onCopyPin={onCopyPin}
      />

      <WallpaperModal
        isOpen={isWallpaperModalOpen}
        activeWallpaperId={wallpaperId}
        onClose={() => setIsWallpaperModalOpen(false)}
        onSelectWallpaper={handleSelectWallpaper}
      />

      <DeleteMessageModal
        isOpen={!!messageToDelete}
        isMyMessage={messageToDelete?.sender === myPin}
        messageText={messageToDelete?.text || ''}
        onClose={() => setMessageToDelete(null)}
        onDeleteForMe={() => {
          if (messageToDelete) {
            onDeleteMessageForMe(messageToDelete.timestamp);
            setMessageToDelete(null);
          }
        }}
        onDeleteForEveryone={() => {
          if (messageToDelete) {
            if (onDeleteMessageForEveryone) {
              onDeleteMessageForEveryone(messageToDelete.timestamp);
            } else {
              onDeleteMessageForMe(messageToDelete.timestamp);
            }
            setMessageToDelete(null);
          }
        }}
      />
    </div>
  );
};

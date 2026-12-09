import React, { useState, useEffect, useRef } from 'react';
import { GlobalMessage, MessageReply } from '../types';
import { EmoticonPicker } from './EmoticonPicker';
import { EmojiSticker } from './EmojiSticker';
import { parseEmojiSticker } from '../utils/emojiSticker';
import { formatClockTime, formatDayHeader, shouldShowTimeSeparator } from '../utils/dateTime';

interface Props {
  myPin: string;
  myName: string;
  messages: GlobalMessage[];
  isConnected?: boolean;
  onlineCount?: number;
  onlinePeers?: Record<string, { name?: string; status: string; lastSeen: number }>;
  onClose: () => void;
  onSelectDirectPin?: (pin: string) => void;
  onSendGlobalMessage: (text: string, replyTo?: MessageReply) => void;
  onEditGlobalMessage?: (messageId: string, newText: string) => void;
  onToggleGlobalReaction?: (messageId: string, emoji: string) => void;
  onDeleteGlobalForMe?: (messageId: string) => void;
  onClearGlobalMessages?: () => void;
}

const QUICK_PUBLIC_REPLIES = [
  'Halo semua! 👋',
  'Salam kenal dari Lumo ✨',
  'Ada yang online? 👀',
  'Mantap! 👍',
  'Yuk chat pribadi 💬',
];

export const GlobalChatScreen: React.FC<Props> = ({
  myPin,
  messages,
  isConnected = false,
  onlineCount = 1,
  onlinePeers = {},
  onClose,
  onSelectDirectPin,
  onSendGlobalMessage,
  onEditGlobalMessage,
  onToggleGlobalReaction,
  onDeleteGlobalForMe,
  onClearGlobalMessages,
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isEmoticonOpen, setIsEmoticonOpen] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [replyingTo, setReplyingTo] = useState<GlobalMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<GlobalMessage | null>(null);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [clockText, setClockText] = useState(() => formatClockTime(Date.now()));

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});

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

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 180);
  };

  const scrollToMessage = (id?: string, ts?: number) => {
    const targetId = id || messages.find((m) => m.timestamp === ts)?.id;
    if (!targetId) return;
    const node = messageRefs.current[targetId];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(targetId);
      setTimeout(() => setHighlightedId(null), 1500);
    }
  };

  const dispatchMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (editingMsg && onEditGlobalMessage) {
      onEditGlobalMessage(editingMsg.id, trimmed);
      setEditingMsg(null);
      setInputText('');
      return;
    }

    const replyPayload: MessageReply | undefined = replyingTo
      ? {
          id: replyingTo.id,
          text: replyingTo.text,
          sender: replyingTo.senderPin,
          senderName: replyingTo.senderPin === myPin ? 'Anda' : replyingTo.senderName,
          timestamp: replyingTo.timestamp,
        }
      : undefined;

    onSendGlobalMessage(trimmed, replyPayload);
    setInputText('');
    setReplyingTo(null);
    setIsEmoticonOpen(false);
    setActiveActionId(null);
  };

  const handleSend = () => {
    dispatchMessage(inputText);
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const startReply = (msg: GlobalMessage) => {
    setEditingMsg(null);
    setReplyingTo(msg);
    setActiveActionId(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const displayedMessages = messages.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      m.text.toLowerCase().includes(q) ||
      m.senderName.toLowerCase().includes(q) ||
      m.senderPin.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 sm:absolute bg-white flex flex-col z-30 select-none animate-fade-in"
      onClick={() => activeActionId && setActiveActionId(null)}
    >
      {/* Frosted iOS Header */}
      <div className="h-14 bg-white/90 backdrop-blur-xl text-[#1c1c1e] px-2.5 sm:px-4 flex items-center justify-between border-b border-black/[0.08] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="min-h-[44px] px-2 rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center gap-1 transition cursor-pointer shrink-0"
            title="Kembali"
          >
            <i className="fa-solid fa-chevron-left text-sm"></i>
            <span className="text-xs font-medium hidden sm:inline">Obrolan</span>
          </button>

          <div className="w-9 h-9 rounded-full bg-[#007aff]/12 text-[#007aff] flex items-center justify-center shrink-0">
            <i className="fa-solid fa-earth-asia text-sm"></i>
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[14px] leading-tight truncate">Ruang Publik</h3>
            <div className="flex items-center gap-1.5 text-[11px] leading-tight truncate">
              <span
                className={`font-semibold ${
                  isConnected ? 'text-[#34c759]' : 'text-[#ff9500]'
                }`}
              >
                {isConnected ? 'Online' : 'Menghubungkan...'}
              </span>
              <span className="text-[#c7c7cc]" aria-hidden="true">·</span>
              <span className="text-[#8e8e93] tabular-nums">{onlineCount} aktif</span>
              <span className="text-[#c7c7cc]" aria-hidden="true">·</span>
              <span className="text-[#8e8e93] font-mono tabular-nums">{clockText}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition cursor-pointer ${
              showSearch ? 'bg-[#007aff]/12 text-[#007aff]' : 'hover:bg-[#f2f2f7] text-[#007aff]'
            }`}
            title="Cari di Ruang Publik"
          >
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </button>

          {confirmClear ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  onClearGlobalMessages?.();
                  setConfirmClear(false);
                }}
                className="px-3 py-1.5 rounded-full bg-[#ff3b30] text-white text-xs font-semibold"
              >
                Hapus
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="px-3 py-1.5 rounded-full bg-[#f2f2f7] text-[#1c1c1e] text-xs font-semibold"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmClear(true)}
              className="min-w-[40px] min-h-[40px] rounded-full hover:bg-[#f2f2f7] flex items-center justify-center text-[#8e8e93] hover:text-[#ff3b30] transition cursor-pointer"
              title="Bersihkan Riwayat Lokal"
            >
              <i className="fa-solid fa-broom text-xs"></i>
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="px-3.5 py-2 bg-[#f2f2f7] border-b border-black/[0.06] flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pesan atau nama di ruang publik..."
            className="flex-1 bg-white rounded-xl px-3 py-1.5 text-xs text-[#1c1c1e] outline-none border border-black/[0.06] focus:border-[#007aff]"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-[#007aff] font-semibold px-2"
            >
              Hapus
            </button>
          )}
        </div>
      )}

      {/* Messages Feed */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2.5 bg-white relative"
      >
        {displayedMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-xs text-[#8e8e93] font-medium bg-[#f2f2f7] px-4 py-2 rounded-full">
              {searchQuery ? 'Tidak ada pesan publik yang cocok.' : 'Belum ada pesan di Ruang Publik.'}
            </p>
          </div>
        ) : (
          displayedMessages.map((m, idx) => {
            const isMe = m.senderPin === myPin;
            const stickerInfo = parseEmojiSticker(m.text);
            const prevMsg = idx > 0 ? displayedMessages[idx - 1] : undefined;
            const showDateDivider = shouldShowTimeSeparator(prevMsg?.timestamp, m.timestamp);
            const peerInfo = onlinePeers[m.senderPin];
            const isSenderOnline = isMe
              ? isConnected
              : peerInfo
              ? peerInfo.status === 'online'
              : m.senderPin === 'LV-LUMO-0001';
            const isActionOpen = activeActionId === m.id;
            const isHighlighted = highlightedId === m.id;

            return (
              <React.Fragment key={m.id}>
                {showDateDivider && (
                  <div className="flex justify-center py-1.5">
                    <span className="text-[11px] font-medium text-[#8e8e93] tabular-nums">
                      {formatDayHeader(m.timestamp)}
                    </span>
                  </div>
                )}

                <div
                  ref={(el) => {
                    messageRefs.current[m.id] = el;
                  }}
                  onTouchStart={(e) => {
                    touchStartXRef.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartXRef.current !== null) {
                      const dx = e.changedTouches[0].clientX - touchStartXRef.current;
                      if (dx > 55) {
                        startReply(m);
                      }
                      touchStartXRef.current = null;
                    }
                  }}
                  className={`flex items-end gap-2 group transition-colors rounded-2xl ${
                    isMe ? 'flex-row-reverse' : 'flex-row'
                  } ${isHighlighted ? 'bg-[#007aff]/8 p-1 -m-1' : ''}`}
                >
                  <div className="relative shrink-0">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyText(m.id, m.senderPin);
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs cursor-pointer transition ${
                        isMe ? 'bg-[#007aff]' : 'bg-[#8e8e93]'
                      }`}
                      title={`Salin ID: ${m.senderPin}`}
                    >
                      {m.senderName.charAt(0).toUpperCase()}
                    </div>
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        isSenderOnline ? 'bg-[#34c759]' : 'bg-[#c7c7cc]'
                      }`}
                      title={isSenderOnline ? 'Online' : 'Offline'}
                    />
                  </div>

                  <div className={`max-w-[80%] sm:max-w-[68%] ${isMe ? 'items-end' : 'items-start'} flex flex-col relative`}>
                    {/* Sender Metadata */}
                    <div className="flex items-center gap-1.5 mb-0.5 px-1 flex-wrap">
                      <span className="text-[11px] font-semibold text-[#3c3c43]">
                        {isMe ? 'Anda' : m.senderName}
                      </span>
                      <span className="text-[10px] font-mono text-[#8e8e93]">
                        {m.senderPin}
                      </span>
                      {copiedId === m.id && (
                        <span className="text-[10px] text-[#34c759] font-semibold">Disalin ✓</span>
                      )}
                      {!isMe && onSelectDirectPin && m.senderPin !== 'LV-LUMO-0001' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDirectPin(m.senderPin);
                          }}
                          className="text-[10px] text-[#007aff] font-semibold hover:underline"
                        >
                          Chat Pribadi
                        </button>
                      )}
                    </div>

                    {/* Message Body (Tap to reveal iMessage Action + Tapback bar) */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveActionId(isActionOpen ? null : m.id);
                      }}
                      className="relative cursor-pointer"
                    >
                      {stickerInfo.isSticker ? (
                        <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          {m.replyTo && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                scrollToMessage(m.replyTo?.id, m.replyTo?.timestamp);
                              }}
                              className="mb-1 px-3 py-1.5 rounded-2xl bg-[#f2f2f7] text-left text-xs max-w-full"
                            >
                              <div className="font-semibold text-[10px] text-[#007aff]">
                                {m.replyTo.senderName || m.replyTo.sender}
                              </div>
                              <div className="text-[11px] text-[#3c3c43] truncate">
                                {m.replyTo.text}
                              </div>
                            </button>
                          )}
                          <EmojiSticker emojis={stickerInfo.emojis} align={isMe ? 'right' : 'left'} />
                          <span className="text-[10px] text-[#8e8e93] px-1 mt-0.5 font-mono tabular-nums">
                            {m.time}
                          </span>
                        </div>
                      ) : (
                        <div
                          className={`px-3.5 py-2 text-[14px] sm:text-[13.5px] break-words ${
                            isMe ? 'modern-bubble-sent' : 'modern-bubble-received'
                          }`}
                        >
                          {m.replyTo && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                scrollToMessage(m.replyTo?.id, m.replyTo?.timestamp);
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
                                ↩ {m.replyTo.senderName || m.replyTo.sender}
                              </div>
                              <div className="text-[11px] truncate opacity-85 mt-0.5">
                                {m.replyTo.text}
                              </div>
                            </button>
                          )}

                          <p className="leading-snug whitespace-pre-wrap">{m.text}</p>

                          <div
                            className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] font-mono tabular-nums ${
                              isMe ? 'text-white/75' : 'text-[#8e8e93]'
                            }`}
                          >
                            {m.isEdited && <span className="italic font-sans text-[9px]">diedit</span>}
                            <span>{m.time}</span>
                          </div>
                        </div>
                      )}

                      {/* Existing Reactions */}
                      {m.reactions && Object.keys(m.reactions).length > 0 && (
                        <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {Object.entries(m.reactions).map(([emoji, users]) => {
                            if (!users || users.length === 0) return null;
                            const hasMine = users.includes(myPin);
                            return (
                              <button
                                key={emoji}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleGlobalReaction?.(m.id, emoji);
                                }}
                                className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 transition ${
                                  hasMine
                                    ? 'bg-[#007aff]/12 border-[#007aff]/30 text-[#007aff] font-semibold'
                                    : 'bg-[#f2f2f7] border-black/[0.06] text-[#3c3c43]'
                                }`}
                              >
                                <span>{emoji}</span>
                                <span className="tabular-nums">{users.length}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Floating Touch + Hover Action & Tapback Bar */}
                      {isActionOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className={`mt-1.5 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.16)] border border-black/[0.08] p-2 z-30 animate-fade-in-slide space-y-1.5 min-w-[230px] ${
                            isMe ? 'self-end' : 'self-start'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 px-1 pb-1.5 border-b border-black/[0.06]">
                            {['❤️', '👍', '😂', '☺️', '😮', '😢', '🔥'].map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  onToggleGlobalReaction?.(m.id, emoji);
                                  setActiveActionId(null);
                                }}
                                className="w-7 h-7 rounded-full hover:bg-[#f2f2f7] active:scale-125 flex items-center justify-center text-base transition"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-1 flex-wrap">
                            <button
                              type="button"
                              onClick={() => startReply(m)}
                              className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                            >
                              <i className="fa-solid fa-reply text-[#007aff]"></i>
                              <span>Balas</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleCopyText(m.id, m.text);
                                setActiveActionId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                            >
                              <i className="fa-regular fa-copy text-[#8e8e93]"></i>
                              <span>Salin</span>
                            </button>
                            {isMe && !stickerInfo.isSticker && onEditGlobalMessage && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingTo(null);
                                  setEditingMsg(m);
                                  setInputText(m.text);
                                  setActiveActionId(null);
                                  setTimeout(() => inputRef.current?.focus(), 50);
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[11px] font-semibold text-[#1c1c1e] flex items-center gap-1"
                              >
                                <i className="fa-solid fa-pen text-[#5856d6]"></i>
                                <span>Edit</span>
                              </button>
                            )}
                            {onDeleteGlobalForMe && (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteGlobalForMe(m.id);
                                  setActiveActionId(null);
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-[#ff3b30]/10 hover:bg-[#ff3b30]/20 text-[11px] font-semibold text-[#ff3b30] flex items-center gap-1"
                              >
                                <i className="fa-regular fa-trash-can"></i>
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />

        {/* Floating Scroll to Bottom Button */}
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
              Membalas {replyingTo.senderPin === myPin ? 'Anda' : replyingTo.senderName}
            </div>
            <div className="text-[#3c3c43] truncate text-[11px] mt-0.5">{replyingTo.text}</div>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="w-7 h-7 rounded-full hover:bg-black/5 text-[#8e8e93] flex items-center justify-center text-sm font-bold ml-2"
          >
            &times;
          </button>
        </div>
      )}

      {/* Edit Banner */}
      {editingMsg && (
        <div className="px-4 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center justify-between shrink-0">
          <div className="text-xs text-[#007aff] flex items-center gap-1.5 font-semibold">
            <i className="fa-solid fa-pen text-[10px]"></i>
            <span>Mengedit Pesan Publik</span>
          </div>
          <button
            onClick={() => {
              setEditingMsg(null);
              setInputText('');
            }}
            className="text-xs text-[#007aff] font-semibold"
          >
            Batal
          </button>
        </div>
      )}

      {/* Quick Replies Tray */}
      {showQuickReplies && (
        <div className="px-3 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {QUICK_PUBLIC_REPLIES.map((text) => (
            <button
              key={text}
              onClick={() => {
                dispatchMessage(text);
                setShowQuickReplies(false);
              }}
              className="px-3 py-1.5 bg-white hover:bg-[#e5e5ea] border border-black/[0.06] rounded-full text-xs text-[#1c1c1e] whitespace-nowrap transition shrink-0"
            >
              {text}
            </button>
          ))}
        </div>
      )}

      {/* iMessage Composer */}
      <div className="px-3 pt-2 pb-safe bg-white/95 backdrop-blur-xl border-t border-black/[0.06] flex items-center gap-2 relative shrink-0">
        <EmoticonPicker
          isOpen={isEmoticonOpen}
          onClose={() => setIsEmoticonOpen(false)}
          onSelect={(emo) => setInputText((prev) => prev + emo)}
          onSendSticker={(emoji) => dispatchMessage(emoji)}
        />

        <button
          type="button"
          onClick={() => setShowQuickReplies(!showQuickReplies)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
            showQuickReplies
              ? 'bg-[#007aff] text-white'
              : 'bg-[#f2f2f7] text-[#3c3c43] hover:bg-[#e5e5ea]'
          }`}
          title="Balasan Cepat"
        >
          <i className="fa-solid fa-bolt text-xs"></i>
        </button>

        <button
          type="button"
          onClick={() => setIsEmoticonOpen(!isEmoticonOpen)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
            isEmoticonOpen
              ? 'bg-[#007aff]/12 text-[#007aff]'
              : 'text-[#8e8e93] hover:text-[#1c1c1e] hover:bg-[#f2f2f7]'
          }`}
          title="Stiker & Emoji Animasi"
        >
          <i className="fa-regular fa-face-smile text-lg"></i>
        </button>

        <div className="flex-1 min-w-0 flex items-center bg-white border border-[#d1d1d6] focus-within:border-[#007aff] rounded-full pl-3.5 pr-1.5 py-1 transition">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={replyingTo ? 'Tulis balasan...' : 'Pesan Publik...'}
            className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-xs text-[#1c1c1e] outline-none placeholder:text-[#8e8e93] py-1"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition shrink-0 ${
              inputText.trim()
                ? 'bg-[#007aff] hover:bg-[#0066d6] text-white cursor-pointer'
                : 'bg-[#e5e5ea] text-white cursor-not-allowed'
            }`}
            title="Kirim Pesan"
          >
            <i className="fa-solid fa-arrow-up text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

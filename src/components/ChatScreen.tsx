import React, { useState, useRef, useEffect } from 'react';
import { Contact, Message, MessageReply } from '../types';
import { EmoticonPicker } from './EmoticonPicker';
import { WallpaperModal, WALLPAPER_PRESETS } from './Modals/WallpaperModal';
import { DeleteMessageModal } from './Modals/DeleteMessageModal';
import { EmojiSticker } from './EmojiSticker';
import { parseEmojiSticker } from '../utils/emojiSticker';

interface Props {
  myPin: string;
  contact: Contact;
  messages: Message[];
  isPartnerTyping?: boolean;
  onBack: () => void;
  onToggleBlock: () => void;
  onStartVoiceCall: () => void;
  onSendPing: () => void;
  onSendMessage: (text: string, isBroadcast?: boolean, caption?: string, replyTo?: MessageReply) => void;
  onEditMessage?: (timestamp: number, newText: string) => void;
  onToggleStar: (timestamp: number) => void;
  onToggleReaction: (timestamp: number, emoji: string) => void;
  onDeleteMessageForEveryone: (timestamp: number) => void;
  onDeleteMessageForMe: (timestamp: number) => void;
  onClearChatHistory?: () => void;
  onSendTypingStatus: (isTyping: boolean) => void;
  onOpenSchedule: () => void;
  onOpenImage?: (src: string) => void;
  onShowToast: (title: string, body: string) => void;
}

const QUICK_REPLIES = [
  'Lagi di jalan 🛵',
  'Siap, mantap! 👍',
  'Oke nanti dikabari ✨',
  'Sebentar ya 🙏',
  'Sampai ketemu! 👋',
];

export const ChatScreen: React.FC<Props> = ({
  myPin,
  contact,
  messages,
  isPartnerTyping,
  onBack,
  onToggleBlock,
  onStartVoiceCall,
  onSendPing,
  onSendMessage,
  onEditMessage,
  onToggleStar,
  onToggleReaction,
  onDeleteMessageForEveryone,
  onDeleteMessageForMe,
  onSendTypingStatus,
  onOpenSchedule,
  onShowToast,
}) => {
  const [inputText, setInputText] = useState('');
  const [isEmoticonOpen, setIsEmoticonOpen] = useState(false);
  const [searchQuery, setShowSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);

  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const [wallpaperId, setWallpaperId] = useState<string>(() => {
    return (
      localStorage.getItem(`chatzz_wallpaper_${contact.pin}`) ||
      localStorage.getItem('chatzz_wallpaper') ||
      'ios-clean'
    );
  });
  const [isWallpaperModalOpen, setIsWallpaperModalOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);
  const [activeReactionTimestamp, setActiveReactionTimestamp] = useState<number | null>(null);

  // Voice Note Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recordStreamRef = useRef<MediaStream | null>(null);

  // Audio Playback Tracking
  const [playingAudioTimestamp, setPlayingAudioTimestamp] = useState<number | null>(null);
  const activeAudioInstanceRef = useRef<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const headerMenuRef = useRef<HTMLDivElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);

  const activeWallpaper =
    WALLPAPER_PRESETS.find((wp) => wp.id === wallpaperId) || WALLPAPER_PRESETS[0];

  const displayName = contact.customNickname || contact.name;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPartnerTyping]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerMenuRef.current && !headerMenuRef.current.contains(e.target as Node)) {
        setShowHeaderMenu(false);
      }
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) {
        setShowPlusMenu(false);
      }
    };
    if (showHeaderMenu || showPlusMenu) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showHeaderMenu, showPlusMenu]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (recordStreamRef.current) {
        recordStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (activeAudioInstanceRef.current) {
        activeAudioInstanceRef.current.pause();
      }
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const handleSelectWallpaper = (newWpId: string) => {
    setWallpaperId(newWpId);
    localStorage.setItem(`chatzz_wallpaper_${contact.pin}`, newWpId);
    localStorage.setItem('chatzz_wallpaper', newWpId);
    onShowToast('Latar Diperbarui', 'Latar belakang obrolan berhasil diubah.');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    onSendTypingStatus(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onSendTypingStatus(false);
    }, 1800);
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    if (editingMessage && onEditMessage) {
      onEditMessage(editingMessage.timestamp, trimmed);
      setEditingMessage(null);
    } else {
      const replyPayload: MessageReply | undefined = replyingTo
        ? {
            text: replyingTo.text,
            sender: replyingTo.sender,
            senderName: replyingTo.sender === myPin ? 'Anda' : displayName,
            timestamp: replyingTo.timestamp,
          }
        : undefined;

      onSendMessage(trimmed, false, undefined, replyPayload);
    }

    setInputText('');
    setReplyingTo(null);
    setIsEmoticonOpen(false);
    onSendTypingStatus(false);
  };

  const handleSendSticker = (emoji: string) => {
    const replyPayload: MessageReply | undefined = replyingTo
      ? {
          text: replyingTo.text,
          sender: replyingTo.sender,
          senderName: replyingTo.sender === myPin ? 'Anda' : displayName,
          timestamp: replyingTo.timestamp,
        }
      : undefined;

    onSendMessage(emoji, false, undefined, replyPayload);
    setReplyingTo(null);
    setIsEmoticonOpen(false);
    onSendTypingStatus(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordStreamRef.current = stream;
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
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
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      onShowToast('Gagal', 'Izin mikrofon diperlukan untuk merekam pesan suara.');
    }
  };

  const stopAndSendRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (recordStreamRef.current) {
        recordStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      setIsRecording(false);
      setRecordSeconds(0);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (recordStreamRef.current) {
        recordStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      audioChunksRef.current = [];
      setIsRecording(false);
      setRecordSeconds(0);
    }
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

    audio.onended = () => {
      setPlayingAudioTimestamp(null);
    };

    audio.play().catch(() => {
      setPlayingAudioTimestamp(null);
    });
  };

  const displayedMessages = messages.filter((m) => {
    if (searchQuery.trim()) {
      return m.text.toLowerCase().includes(searchQuery.toLowerCase().trim());
    }
    return true;
  });

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden relative select-none">
      {/* Frosted iMessage Header */}
      <div className="h-14 bg-white/90 backdrop-blur-xl border-b border-black/[0.08] px-2.5 sm:px-3.5 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBack}
            className="min-h-[40px] px-2 rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center gap-1 transition shrink-0 cursor-pointer"
            title="Kembali"
          >
            <i className="fa-solid fa-chevron-left text-sm"></i>
            <span className="text-xs font-medium hidden sm:inline">Obrolan</span>
          </button>

          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-full bg-[#007aff] flex items-center justify-center text-white font-semibold text-xs">
              {displayName.charAt(0).toUpperCase()}
            </div>
            {contact.isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#34c759] border-2 border-white"></span>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[14px] text-[#1c1c1e] truncate leading-tight flex items-center gap-1.5">
              <span>{displayName}</span>
              {contact.nowPlaying && (
                <span className="text-[11px] text-[#8e8e93] font-normal truncate">
                  · {contact.nowPlaying}
                </span>
              )}
            </h3>

            <div className="text-[11px] leading-tight truncate">
              {isPartnerTyping ? (
                <span className="text-[#007aff] font-medium">mengetik...</span>
              ) : contact.isOnline ? (
                <span className="text-[#34c759] font-medium">Online</span>
              ) : contact.lastSeen ? (
                <span className="text-[#8e8e93]">
                  Dilihat{' '}
                  {new Date(contact.lastSeen).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              ) : (
                <span className="text-[#8e8e93] font-mono">{contact.pin}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={onStartVoiceCall}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center justify-center transition cursor-pointer"
            title="Panggilan Suara"
          >
            <i className="fa-solid fa-phone text-sm"></i>
          </button>

          <div className="relative" ref={headerMenuRef}>
            <button
              onClick={() => setShowHeaderMenu(!showHeaderMenu)}
              className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center justify-center transition cursor-pointer"
              title="Opsi Obrolan"
            >
              <i className="fa-solid fa-ellipsis text-sm"></i>
            </button>

            {showHeaderMenu && (
              <div className="absolute right-0 top-11 w-48 bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.14)] py-1.5 z-30 animate-fade-in-slide text-[#1c1c1e]">
                <button
                  onClick={() => {
                    onSendPing();
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5"
                >
                  <i className="fa-solid fa-bell text-[#ff9500] w-4"></i>
                  <span>Kirim PING</span>
                </button>
                <button
                  onClick={() => {
                    setShowSearch(!showSearch);
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5"
                >
                  <i className="fa-solid fa-magnifying-glass text-[#8e8e93] w-4"></i>
                  <span>{showSearch ? 'Tutup Pencarian' : 'Cari Pesan'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsWallpaperModalOpen(true);
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5"
                >
                  <i className="fa-regular fa-image text-[#8e8e93] w-4"></i>
                  <span>Latar Obrolan</span>
                </button>
                <div className="my-1 border-t border-black/[0.06]"></div>
                <button
                  onClick={() => {
                    onToggleBlock();
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#ff3b30]/10 text-[#ff3b30] flex items-center gap-2.5"
                >
                  <i className="fa-solid fa-ban w-4"></i>
                  <span>{contact.isBlocked ? 'Buka Blokir' : 'Blokir Kontak'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* In-Chat Search Bar */}
      {showSearch && (
        <div className="px-3 py-2 bg-[#f2f2f7] border-b border-black/[0.06] flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setShowSearchQuery(e.target.value)}
            placeholder="Cari dalam percakapan..."
            className="flex-1 bg-white rounded-xl px-3 py-1.5 text-xs text-[#1c1c1e] outline-none border border-black/[0.06] focus:border-[#007aff]"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setShowSearchQuery('')}
              className="text-xs text-[#007aff] font-semibold px-2"
            >
              Hapus
            </button>
          )}
        </div>
      )}

      {/* Messages Canvas */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2" style={activeWallpaper.style}>
        {displayedMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-xs text-[#8e8e93] font-medium bg-[#f2f2f7]/90 px-4 py-2 rounded-full">
              Mulai iMessage dengan {displayName}
            </p>
          </div>
        ) : (
          displayedMessages.map((msg) => {
            const isMe = msg.sender === myPin;
            const sticker = !msg.deletedForEveryone
              ? parseEmojiSticker(msg.text)
              : { isSticker: false, emojis: [], count: 0 };
            const isLegacyImage = msg.text.startsWith('[IMAGE]:') || msg.text.startsWith('[IMG]:');

            if (sticker.isSticker) {
              return (
                <div
                  key={msg.timestamp}
                  className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
                >
                  {msg.replyTo && (
                    <div className="mb-1 px-3 py-1.5 rounded-2xl bg-[#f2f2f7] text-xs max-w-[72%]">
                      <div className="font-semibold text-[11px] text-[#007aff]">
                        {msg.replyTo.senderName || msg.replyTo.sender}
                      </div>
                      <div className="text-[11px] text-[#3c3c43] truncate">{msg.replyTo.text}</div>
                    </div>
                  )}

                  <div className="relative flex flex-col items-end">
                    <EmojiSticker emojis={sticker.emojis} align={isMe ? 'right' : 'left'} />

                    <div
                      className={`opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 shadow-md border border-black/[0.08] rounded-full flex items-center px-1.5 py-0.5 z-10 mb-1 ${
                        isMe ? 'self-end' : 'self-start'
                      }`}
                    >
                      <button
                        onClick={() => setReplyingTo(msg)}
                        className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[#3c3c43] text-[10px]"
                        title="Balas"
                      >
                        <i className="fa-solid fa-reply"></i>
                      </button>
                      <button
                        onClick={() => setMessageToDelete(msg)}
                        className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[#ff3b30] text-[10px]"
                        title="Hapus"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>

                    <div
                      className={`flex items-center gap-1 text-[10px] text-[#8e8e93] px-1 select-none ${
                        isMe ? 'self-end' : 'self-start'
                      }`}
                    >
                      <span>{msg.time}</span>
                      {isMe && (
                        <span className={msg.status === 'R' ? 'text-[#007aff] font-semibold' : ''}>
                          {msg.status === 'R' ? '✓✓' : '✓'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.timestamp}
                className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`relative max-w-[80%] sm:max-w-[68%] px-3.5 py-2 ${
                    isMe ? 'modern-bubble-sent' : 'modern-bubble-received'
                  }`}
                >
                  {msg.replyTo && (
                    <div
                      className={`mb-1.5 px-2.5 py-1.5 rounded-xl text-left text-xs ${
                        isMe
                          ? 'bg-white/15 text-white'
                          : 'bg-black/[0.05] text-[#1c1c1e]'
                      }`}
                    >
                      <div
                        className={`font-semibold text-[10px] leading-tight ${
                          isMe ? 'text-white/90' : 'text-[#007aff]'
                        }`}
                      >
                        {msg.replyTo.senderName || msg.replyTo.sender}
                      </div>
                      <div className="text-[11px] truncate opacity-85 mt-0.5">
                        {msg.replyTo.text}
                      </div>
                    </div>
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
                      className={`font-extrabold tracking-wide text-sm flex items-center gap-1.5 py-0.5 ${
                        isMe ? 'text-white' : 'text-[#ff3b30]'
                      }`}
                    >
                      <i className="fa-solid fa-bell"></i> PING!
                    </div>
                  ) : msg.text.startsWith('[AUDIO]:') ? (
                    <div className="flex items-center gap-3 py-0.5 min-w-[175px]">
                      <button
                        type="button"
                        onClick={() => handlePlayAudio(msg.timestamp, msg.text.replace('[AUDIO]:', ''))}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                          isMe
                            ? 'bg-white text-[#007aff]'
                            : 'bg-[#007aff] text-white'
                        }`}
                      >
                        <i
                          className={`fa-solid ${
                            playingAudioTimestamp === msg.timestamp ? 'fa-pause' : 'fa-play'
                          } text-xs ml-0.5`}
                        ></i>
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-1 h-3">
                          <span className={`w-1 h-2 rounded-full ${isMe ? 'bg-white/60' : 'bg-[#8e8e93]'}`}></span>
                          <span className={`w-1 h-3 rounded-full ${isMe ? 'bg-white' : 'bg-[#007aff]'}`}></span>
                          <span className={`w-1 h-3.5 rounded-full ${isMe ? 'bg-white' : 'bg-[#007aff]'}`}></span>
                          <span className={`w-1 h-2 rounded-full ${isMe ? 'bg-white/60' : 'bg-[#8e8e93]'}`}></span>
                          <span className={`w-1 h-3 rounded-full ${isMe ? 'bg-white' : 'bg-[#007aff]'}`}></span>
                        </div>
                        <span
                          className={`text-[10px] mt-0.5 block ${
                            isMe ? 'text-white/80' : 'text-[#8e8e93]'
                          }`}
                        >
                          Pesan Suara
                        </span>
                      </div>
                    </div>
                  ) : isLegacyImage ? (
                    <span
                      className={`italic text-xs flex items-center gap-1.5 ${
                        isMe ? 'text-white/80' : 'text-[#8e8e93]'
                      }`}
                    >
                      <i className="fa-regular fa-image text-[11px]"></i> Media foto
                    </span>
                  ) : (
                    <p className="text-[14px] sm:text-[13.5px] whitespace-pre-wrap break-words leading-snug">
                      {msg.text}
                    </p>
                  )}

                  <div
                    className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] select-none ${
                      isMe ? 'text-white/75' : 'text-[#8e8e93]'
                    }`}
                  >
                    {msg.isStarred && (
                      <i
                        className={`fa-solid fa-star text-[9px] ${
                          isMe ? 'text-white' : 'text-[#ff9500]'
                        }`}
                      ></i>
                    )}
                    {msg.isEdited && <span className="italic text-[9px]">diedit</span>}
                    <span>{msg.time}</span>
                    {isMe && (
                      <span
                        className="font-semibold text-[11px]"
                        title={msg.status === 'R' ? 'Dibaca' : 'Terkirim'}
                      >
                        {msg.status === 'R' ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>

                  {/* Hover Action Pill */}
                  {!msg.deletedForEveryone && (
                    <div
                      className={`absolute -top-3.5 ${
                        isMe ? 'right-1' : 'left-1'
                      } opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 backdrop-blur-md shadow-md border border-black/[0.08] rounded-full flex items-center px-1 py-0.5 z-10 text-[#3c3c43]`}
                    >
                      <button
                        onClick={() => setReplyingTo(msg)}
                        className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[10px]"
                        title="Balas"
                      >
                        <i className="fa-solid fa-reply"></i>
                      </button>

                      <button
                        onClick={() =>
                          setActiveReactionTimestamp(
                            activeReactionTimestamp === msg.timestamp ? null : msg.timestamp
                          )
                        }
                        className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[10px]"
                        title="Reaksi"
                      >
                        <i className="fa-regular fa-face-smile"></i>
                      </button>

                      {isMe && !msg.text.startsWith('[AUDIO]:') && !isLegacyImage && (
                        <button
                          onClick={() => {
                            setEditingMessage(msg);
                            setInputText(msg.text);
                          }}
                          className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[10px]"
                          title="Edit"
                        >
                          <i className="fa-solid fa-pen"></i>
                        </button>
                      )}

                      <button
                        onClick={() => onToggleStar(msg.timestamp)}
                        className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[10px]"
                        title="Bintang"
                      >
                        <i className={`fa-solid fa-star ${msg.isStarred ? 'text-[#ff9500]' : ''}`}></i>
                      </button>

                      <button
                        onClick={() => setMessageToDelete(msg)}
                        className="p-1.5 hover:bg-[#f2f2f7] rounded-full text-[#ff3b30] text-[10px]"
                        title="Hapus"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  )}

                  {/* iMessage Tapback Popover */}
                  {activeReactionTimestamp === msg.timestamp && (
                    <div
                      className={`absolute -top-11 ${
                        isMe ? 'right-0' : 'left-0'
                      } bg-white/95 backdrop-blur-xl rounded-full shadow-lg border border-black/[0.08] px-2.5 py-1.5 flex items-center gap-2 z-30 animate-fade-in-slide`}
                    >
                      {['❤️', '👍', '😂', '☺️', '😮', '😢', '🔥'].map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => {
                            onToggleReaction(msg.timestamp, emoji);
                            setActiveReactionTimestamp(null);
                          }}
                          className="text-base hover:scale-125 transition-transform"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {Object.entries(msg.reactions).map(([emoji, users]) => {
                        if (!users || users.length === 0) return null;
                        const isMine = users.includes(myPin);
                        return (
                          <button
                            key={emoji}
                            onClick={() => onToggleReaction(msg.timestamp, emoji)}
                            className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 transition ${
                              isMine
                                ? 'bg-white text-[#1c1c1e] shadow-xs'
                                : 'bg-white/80 text-[#3c3c43]'
                            }`}
                          >
                            <span>{emoji}</span>
                            <span className="font-semibold">{users.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Live Partner Typing */}
      {isPartnerTyping && (
        <div className="px-4 py-1.5 bg-white text-[#8e8e93] text-xs font-medium">
          <span>{displayName} sedang mengetik...</span>
        </div>
      )}

      {/* Reply Banner */}
      {replyingTo && (
        <div className="px-4 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center justify-between">
          <div className="text-xs min-w-0">
            <div className="font-semibold text-[11px] text-[#007aff]">
              Membalas {replyingTo.sender === myPin ? 'Anda' : displayName}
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

      {/* Edit Mode Banner */}
      {editingMessage && (
        <div className="px-4 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center justify-between">
          <div className="text-xs text-[#007aff] flex items-center gap-1.5 font-semibold">
            <i className="fa-solid fa-pen text-[10px]"></i>
            <span>Mengedit Pesan</span>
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

      {/* Quick Replies Tray */}
      {showQuickReplies && (
        <div className="px-3 py-2 bg-[#f2f2f7] border-t border-black/[0.06] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {QUICK_REPLIES.map((text) => (
            <button
              key={text}
              onClick={() => {
                onSendMessage(text);
                setShowQuickReplies(false);
              }}
              className="px-3 py-1.5 bg-white hover:bg-[#e5e5ea] border border-black/[0.06] rounded-full text-xs text-[#1c1c1e] whitespace-nowrap transition"
            >
              {text}
            </button>
          ))}
        </div>
      )}

      {/* Emoji Sticker Picker */}
      <EmoticonPicker
        isOpen={isEmoticonOpen}
        onClose={() => setIsEmoticonOpen(false)}
        onSelect={(emo) => setInputText((prev) => prev + emo)}
        onSendSticker={handleSendSticker}
      />

      {/* Authentic iMessage Composer Bar */}
      <div className="px-3 pt-2 pb-safe bg-white/95 backdrop-blur-xl border-t border-black/[0.06] flex items-center gap-2 relative select-none shrink-0">
        {isRecording ? (
          <div className="flex-1 bg-[#f2f2f7] rounded-full px-4 py-1.5 flex items-center justify-between text-[#ff3b30]">
            <div className="flex items-center gap-2.5">
              <span className="font-semibold text-xs">Merekam...</span>
              <span className="font-mono text-xs font-bold">
                00:{recordSeconds.toString().padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelRecording}
                className="text-[#8e8e93] hover:text-[#1c1c1e] text-xs px-2.5 py-1 font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={stopAndSendRecording}
                className="bg-[#007aff] text-white text-xs px-3.5 py-1.5 rounded-full font-semibold"
              >
                Kirim
              </button>
            </div>
          </div>
        ) : (
          <div className="relative flex items-center gap-2 w-full">
            {/* iOS '+' Apps Button */}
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
                <div className="absolute bottom-12 left-0 w-48 bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.14)] py-1.5 z-30 animate-fade-in-slide text-[#1c1c1e]">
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
                      onOpenSchedule();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[#f2f2f7] flex items-center gap-2.5"
                  >
                    <i className="fa-regular fa-clock text-[#5856d6] w-4"></i>
                    <span>Jadwalkan Pesan</span>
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
                    <span>Kirim PING</span>
                  </button>
                </div>
              )}
            </div>

            {/* Emoji Sticker Trigger */}
            <button
              type="button"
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

            {/* iMessage Pill Input */}
            <div className="flex-1 min-w-0 flex items-center bg-white border border-[#d1d1d6] focus-within:border-[#007aff] rounded-full pl-3.5 pr-1.5 py-1 transition">
              <input
                type="text"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="iMessage"
                className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-xs text-[#1c1c1e] outline-none placeholder:text-[#8e8e93] py-1"
              />

              {inputText.trim() ? (
                <button
                  type="button"
                  onClick={handleSend}
                  className="w-7 h-7 rounded-full bg-[#007aff] hover:bg-[#0066d6] active:scale-95 text-white flex items-center justify-center transition shrink-0 cursor-pointer"
                  title="Kirim"
                >
                  <i className="fa-solid fa-arrow-up text-xs"></i>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  className="w-7 h-7 rounded-full text-[#8e8e93] hover:text-[#007aff] flex items-center justify-center transition shrink-0 cursor-pointer"
                  title="Pesan Suara"
                >
                  <i className="fa-solid fa-microphone text-xs"></i>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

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
        onDeleteForEveryone={() => {
          if (messageToDelete) onDeleteMessageForEveryone(messageToDelete.timestamp);
          setMessageToDelete(null);
        }}
        onDeleteForMe={() => {
          if (messageToDelete) onDeleteMessageForMe(messageToDelete.timestamp);
          setMessageToDelete(null);
        }}
      />
    </div>
  );
};

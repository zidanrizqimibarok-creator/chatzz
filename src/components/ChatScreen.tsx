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
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);

  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const [wallpaperId, setWallpaperId] = useState<string>(() => {
    return (
      localStorage.getItem(`chatzz_wallpaper_${contact.pin}`) ||
      localStorage.getItem('chatzz_wallpaper') ||
      'whatsapp-doodle-light'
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
    };
    if (showHeaderMenu) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showHeaderMenu]);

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
    onShowToast('Wallpaper Diperbarui', 'Latar belakang obrolan berhasil diubah.');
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

  // Voice Note Recording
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
      {/* Simplified Chat Header */}
      <div className="h-14 bg-white border-b border-slate-100 px-3 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition shrink-0"
            title="Kembali"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>

          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
              {displayName.charAt(0).toUpperCase()}
            </div>
            {contact.isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white"></span>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="font-bold text-sm text-slate-900 truncate leading-tight flex items-center gap-1.5">
              <span>{displayName}</span>
              {contact.nowPlaying && (
                <span className="text-[11px] text-slate-500 font-normal truncate">
                  · {contact.nowPlaying}
                </span>
              )}
            </h3>

            <div className="text-[11px] leading-tight truncate">
              {isPartnerTyping ? (
                <span className="text-sky-600 font-medium">sedang mengetik...</span>
              ) : contact.isOnline ? (
                <span className="text-emerald-600 font-medium">Online</span>
              ) : contact.lastSeen ? (
                <span className="text-slate-400">
                  Terakhir dilihat{' '}
                  {new Date(contact.lastSeen).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              ) : (
                <span className="text-slate-400 font-mono">{contact.pin}</span>
              )}
            </div>
          </div>
        </div>

        {/* Clean Minimal Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onStartVoiceCall}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 text-slate-600 hover:text-sky-600 flex items-center justify-center transition"
            title="Panggilan Suara"
          >
            <i className="fa-solid fa-phone text-xs"></i>
          </button>

          <button
            onClick={onSendPing}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center transition active:scale-90"
            title="Kirim PING"
          >
            <i className="fa-solid fa-bell text-xs"></i>
          </button>

          <div className="relative" ref={headerMenuRef}>
            <button
              onClick={() => setShowHeaderMenu(!showHeaderMenu)}
              className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition"
              title="Opsi Obrolan"
            >
              <i className="fa-solid fa-ellipsis-vertical text-xs"></i>
            </button>

            {showHeaderMenu && (
              <div className="absolute right-0 top-11 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 z-30 animate-fade-in-slide text-slate-700">
                <button
                  onClick={() => {
                    setShowSearch(!showSearch);
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <i className="fa-solid fa-magnifying-glass text-slate-400 w-4"></i>
                  <span>{showSearch ? 'Tutup Pencarian' : 'Cari Pesan'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsWallpaperModalOpen(true);
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <i className="fa-regular fa-image text-slate-400 w-4"></i>
                  <span>Ganti Wallpaper</span>
                </button>
                <div className="my-1 border-t border-slate-100"></div>
                <button
                  onClick={() => {
                    onToggleBlock();
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-rose-50 text-rose-600 flex items-center gap-2.5"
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
        <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kata kunci dalam chat..."
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-slate-400 hover:text-slate-600 font-semibold px-2"
            >
              Hapus
            </button>
          )}
        </div>
      )}

      {/* Messages Canvas */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5" style={activeWallpaper.style}>
        {displayedMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-xs text-slate-600 font-medium bg-white/85 px-4 py-2 rounded-full shadow-xs">
              Mulai percakapan dengan {displayName}
            </p>
          </div>
        ) : (
          displayedMessages.map((msg) => {
            const isMe = msg.sender === myPin;
            const sticker = !msg.deletedForEveryone ? parseEmojiSticker(msg.text) : { isSticker: false, emojis: [], count: 0 };
            const isLegacyImage = msg.text.startsWith('[IMAGE]:') || msg.text.startsWith('[IMG]:');

            if (sticker.isSticker) {
              return (
                <div
                  key={msg.timestamp}
                  className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
                >
                  {msg.replyTo && (
                    <div className="mb-1 px-3 py-1.5 rounded-xl bg-white/85 border border-slate-200 text-xs max-w-[72%]">
                      <div className="font-semibold text-[11px] text-sky-700">
                        {msg.replyTo.senderName || msg.replyTo.sender}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">{msg.replyTo.text}</div>
                    </div>
                  )}

                  <div className="relative flex flex-col items-end">
                    <EmojiSticker emojis={sticker.emojis} align={isMe ? 'right' : 'left'} />

                    {/* Hover Actions for Sticker */}
                    <div
                      className={`opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 shadow-md border border-slate-200 rounded-lg flex items-center p-0.5 z-10 mb-1 ${
                        isMe ? 'self-end' : 'self-start'
                      }`}
                    >
                      <button
                        onClick={() => setReplyingTo(msg)}
                        className="p-1.5 hover:bg-slate-100 rounded text-slate-600 text-[10px]"
                        title="Balas"
                      >
                        <i className="fa-solid fa-reply"></i>
                      </button>
                      <button
                        onClick={() => setMessageToDelete(msg)}
                        className="p-1.5 hover:bg-slate-100 rounded text-rose-600 text-[10px]"
                        title="Hapus"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>

                    <div
                      className={`flex items-center gap-1 text-[10px] text-slate-500 bg-white/80 backdrop-blur-xs px-2 py-0.5 rounded-full select-none ${
                        isMe ? 'self-end' : 'self-start'
                      }`}
                    >
                      <span>{msg.time}</span>
                      {isMe && (
                        <span className={msg.status === 'R' ? 'text-sky-600 font-bold' : 'text-slate-400'}>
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
                  className={`relative max-w-[82%] sm:max-w-[70%] px-3.5 py-2 transition-shadow ${
                    isMe ? 'modern-bubble-sent' : 'modern-bubble-received'
                  }`}
                >
                  {msg.replyTo && (
                    <div
                      className={`mb-1.5 px-2.5 py-1.5 rounded-xl text-left text-xs border ${
                        isMe
                          ? 'bg-emerald-950/5 border-emerald-700/15 text-emerald-950'
                          : 'bg-slate-100 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-semibold text-[10px] text-sky-700 leading-tight">
                        {msg.replyTo.senderName || msg.replyTo.sender}
                      </div>
                      <div className="text-[11px] truncate opacity-80 mt-0.5">
                        {msg.replyTo.text}
                      </div>
                    </div>
                  )}

                  {msg.deletedForEveryone ? (
                    <span className="italic text-slate-400 text-xs flex items-center gap-1.5">
                      <i className="fa-solid fa-ban text-[11px]"></i> Pesan ini telah ditarik.
                    </span>
                  ) : msg.isPing ? (
                    <div className="font-extrabold text-rose-600 tracking-wide text-sm animate-bounce flex items-center gap-1.5 py-0.5">
                      <i className="fa-solid fa-bell"></i> PING!!!
                    </div>
                  ) : msg.text.startsWith('[AUDIO]:') ? (
                    <div className="flex items-center gap-3 py-1 min-w-[180px]">
                      <button
                        type="button"
                        onClick={() => handlePlayAudio(msg.timestamp, msg.text.replace('[AUDIO]:', ''))}
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-white shadow-xs transition ${
                          playingAudioTimestamp === msg.timestamp
                            ? 'bg-rose-500'
                            : 'bg-sky-600 hover:bg-sky-700'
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
                          <span className="w-1 h-2 bg-slate-400 rounded-full"></span>
                          <span className="w-1 h-3 bg-sky-500 rounded-full"></span>
                          <span className="w-1 h-4 bg-sky-600 rounded-full"></span>
                          <span className="w-1 h-2 bg-slate-400 rounded-full"></span>
                          <span className="w-1 h-3 bg-sky-500 rounded-full"></span>
                        </div>
                        <span className="text-[10px] text-slate-500 mt-0.5 block font-mono">
                          Pesan Suara
                        </span>
                      </div>
                    </div>
                  ) : isLegacyImage ? (
                    <span className="italic text-slate-500 text-xs flex items-center gap-1.5">
                      <i className="fa-regular fa-image text-[11px]"></i> Media foto (mode teks aktif)
                    </span>
                  ) : (
                    <p className="text-[13px] whitespace-pre-wrap break-words leading-relaxed">
                      {msg.text}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-1.5 mt-1 text-[10px] text-slate-400 select-none">
                    {msg.isStarred && (
                      <i className="fa-solid fa-star text-amber-500 text-[9px]"></i>
                    )}
                    {msg.isEdited && (
                      <span className="italic text-[9px] text-slate-400">diedit</span>
                    )}
                    <span>{msg.time}</span>

                    {isMe && (
                      <span
                        className={`font-semibold text-xs ${
                          msg.status === 'R' ? 'text-sky-500' : 'text-slate-400'
                        }`}
                        title={msg.status === 'R' ? 'Dibaca' : 'Terkirim'}
                      >
                        {msg.status === 'R' ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>

                  {/* Floating Message Actions on Hover */}
                  {!msg.deletedForEveryone && (
                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 shadow-md border border-slate-200 rounded-lg flex items-center p-0.5 z-10">
                      <button
                        onClick={() => setReplyingTo(msg)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 text-[10px]"
                        title="Balas Pesan"
                      >
                        <i className="fa-solid fa-reply"></i>
                      </button>

                      <button
                        onClick={() =>
                          setActiveReactionTimestamp(
                            activeReactionTimestamp === msg.timestamp ? null : msg.timestamp
                          )
                        }
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 text-[10px]"
                        title="Beri Reaksi"
                      >
                        <i className="fa-regular fa-face-smile"></i>
                      </button>

                      {isMe && !msg.text.startsWith('[AUDIO]:') && !isLegacyImage && (
                        <button
                          onClick={() => {
                            setEditingMessage(msg);
                            setInputText(msg.text);
                          }}
                          className="p-1 hover:bg-slate-100 rounded text-slate-600 text-[10px]"
                          title="Edit"
                        >
                          <i className="fa-solid fa-pen"></i>
                        </button>
                      )}

                      <button
                        onClick={() => onToggleStar(msg.timestamp)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 text-[10px]"
                        title={msg.isStarred ? 'Hapus Bintang' : 'Bintang'}
                      >
                        <i className={`fa-solid fa-star ${msg.isStarred ? 'text-amber-500' : ''}`}></i>
                      </button>

                      <button
                        onClick={() => setMessageToDelete(msg)}
                        className="p-1 hover:bg-slate-100 rounded text-rose-600 text-[10px]"
                        title="Hapus"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  )}

                  {/* Reaction Drawer Popup */}
                  {activeReactionTimestamp === msg.timestamp && (
                    <div className="absolute -top-9 left-2 bg-white rounded-full shadow-lg border border-slate-200 px-2 py-1 flex items-center gap-1.5 z-30 animate-fade-in-slide">
                      {['👍', '❤️', '😂', '☺️', '😮', '😢', '🔥'].map((emoji) => (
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
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.entries(msg.reactions).map(([emoji, users]) => {
                        if (!users || users.length === 0) return null;
                        const isMine = users.includes(myPin);
                        return (
                          <button
                            key={emoji}
                            onClick={() => onToggleReaction(msg.timestamp, emoji)}
                            className={`text-[10px] px-1.5 py-0.5 rounded-full border flex items-center gap-1 transition ${
                              isMine
                                ? 'bg-sky-50 border-sky-300 text-sky-700'
                                : 'bg-white/80 border-slate-200 text-slate-700'
                            }`}
                          >
                            <span>{emoji}</span>
                            <span className="font-bold">{users.length}</span>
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

      {/* Live Partner Typing Banner */}
      {isPartnerTyping && (
        <div className="px-4 py-1.5 bg-slate-50 border-t border-slate-100 text-sky-700 text-xs font-medium flex items-center gap-2">
          <span>{displayName} sedang mengetik...</span>
        </div>
      )}

      {/* Reply Banner */}
      {replyingTo && (
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs min-w-0">
            <div className="font-semibold text-[11px] text-sky-700">
              Membalas {replyingTo.sender === myPin ? 'Anda' : displayName}
            </div>
            <div className="text-slate-600 truncate text-[11px] mt-0.5">{replyingTo.text}</div>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="w-7 h-7 rounded-full hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold ml-2"
          >
            &times;
          </button>
        </div>
      )}

      {/* Edit Mode Banner */}
      {editingMessage && (
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 flex items-center justify-between">
          <div className="text-xs text-amber-800 flex items-center gap-1.5">
            <i className="fa-solid fa-pen text-[10px]"></i>
            <span className="font-semibold">Mengedit Pesan</span>
          </div>
          <button
            onClick={() => {
              setEditingMessage(null);
              setInputText('');
            }}
            className="text-xs text-amber-800 hover:underline font-semibold"
          >
            Batal
          </button>
        </div>
      )}

      {/* Emoji Sticker Picker Drawer */}
      <EmoticonPicker
        isOpen={isEmoticonOpen}
        onClose={() => setIsEmoticonOpen(false)}
        onSelect={(emo) => setInputText((prev) => prev + emo)}
        onSendSticker={handleSendSticker}
      />

      {/* Simplified Input Bar (No Photo Upload) */}
      <div className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-1.5 relative select-none shrink-0">
        {isRecording ? (
          <div className="flex-1 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2 flex items-center justify-between text-rose-600">
            <div className="flex items-center gap-2.5">
              <span className="font-semibold text-xs">Merekam suara...</span>
              <span className="font-mono text-xs font-bold">
                00:{recordSeconds.toString().padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelRecording}
                className="text-slate-500 hover:text-rose-700 text-xs px-2 py-1 font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={stopAndSendRecording}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs px-3.5 py-1.5 rounded-xl font-semibold"
              >
                Kirim
              </button>
            </div>
          </div>
        ) : (
          <div className="relative flex items-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => setIsEmoticonOpen(!isEmoticonOpen)}
              className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center transition shrink-0 ${
                isEmoticonOpen
                  ? 'bg-amber-100 text-amber-600'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-amber-500'
              }`}
              title="Stiker & Emoji"
            >
              <i className="fa-regular fa-face-smile text-base"></i>
            </button>

            <button
              type="button"
              onClick={() => setShowQuickReplies(!showQuickReplies)}
              className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center transition shrink-0 ${
                showQuickReplies
                  ? 'bg-sky-100 text-sky-600'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
              }`}
              title="Balasan Cepat"
            >
              <i className="fa-solid fa-bolt text-xs"></i>
            </button>

            <button
              type="button"
              onClick={onOpenSchedule}
              className="min-h-[40px] min-w-[40px] rounded-full text-slate-500 hover:bg-slate-100 hover:text-sky-600 flex items-center justify-center transition shrink-0"
              title="Jadwalkan Pesan"
            >
              <i className="fa-regular fa-clock text-sm"></i>
            </button>

            <input
              type="text"
              value={inputText}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ketik pesan atau emoji..."
              className="flex-1 min-w-0 bg-slate-100 focus:bg-white border border-transparent focus:border-sky-500 px-4 py-2.5 rounded-2xl text-xs outline-none transition placeholder:text-slate-400"
            />

            {inputText.trim() ? (
              <button
                type="button"
                onClick={handleSend}
                className="min-h-[40px] min-w-[40px] rounded-full bg-sky-600 hover:bg-sky-700 active:scale-95 text-white flex items-center justify-center shadow-xs transition shrink-0"
                title="Kirim"
              >
                <i className="fa-solid fa-paper-plane text-xs ml-0.5"></i>
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="min-h-[40px] min-w-[40px] rounded-full text-slate-500 hover:bg-slate-100 hover:text-sky-600 flex items-center justify-center transition shrink-0"
                title="Pesan Suara"
              >
                <i className="fa-solid fa-microphone text-sm"></i>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Replies Tray */}
      {showQuickReplies && (
        <div className="p-2 bg-slate-50 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {QUICK_REPLIES.map((text) => (
            <button
              key={text}
              onClick={() => {
                onSendMessage(text);
                setShowQuickReplies(false);
              }}
              className="px-3 py-1.5 bg-white hover:bg-sky-50 border border-slate-200 rounded-full text-xs text-slate-700 whitespace-nowrap transition"
            >
              {text}
            </button>
          ))}
        </div>
      )}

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

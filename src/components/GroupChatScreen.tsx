import React, { useState, useRef, useEffect } from 'react';
import { GroupRoom, Contact, Message } from '../types';
import { EmoticonPicker } from './EmoticonPicker';
import { ReactionPicker } from './ReactionPicker';
import { WallpaperModal, WALLPAPER_PRESETS } from './Modals/WallpaperModal';
import { DeleteMessageModal } from './Modals/DeleteMessageModal';
import { GroupInfoModal } from './Modals/GroupInfoModal';
import { EmojiSticker } from './EmojiSticker';
import { parseEmojiSticker } from '../utils/emojiSticker';

interface Props {
  myPin: string;
  myName: string;
  group: GroupRoom;
  contacts: Contact[];
  messages: Message[];
  onBack: () => void;
  onSendMessage: (text: string, caption?: string) => void;
  onSendPing: () => void;
  onToggleStar: (timestamp: number) => void;
  onToggleReaction: (timestamp: number, emoji: string) => void;
  onDeleteMessageForMe: (timestamp: number) => void;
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
  'text-rose-600',
  'text-emerald-600',
  'text-indigo-600',
  'text-amber-600',
  'text-purple-600',
  'text-teal-600',
  'text-sky-600',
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
  onBack,
  onSendMessage,
  onSendPing,
  onToggleStar,
  onToggleReaction,
  onDeleteMessageForMe,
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

  const [wallpaperId, setWallpaperId] = useState<string>(() => {
    return (
      localStorage.getItem(`chatzz_wallpaper_${group.id}`) ||
      localStorage.getItem('chatzz_wallpaper') ||
      'classic'
    );
  });
  const [isWallpaperModalOpen, setIsWallpaperModalOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);
  const [activeReactionTimestamp, setActiveReactionTimestamp] = useState<number | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recordStreamRef = useRef<MediaStream | null>(null);

  const [playingAudioTimestamp, setPlayingAudioTimestamp] = useState<number | null>(null);
  const activeAudioInstanceRef = useRef<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeWallpaper =
    WALLPAPER_PRESETS.find((wp) => wp.id === wallpaperId) || WALLPAPER_PRESETS[0];

  const handleSelectWallpaper = (newWpId: string) => {
    setWallpaperId(newWpId);
    localStorage.setItem(`chatzz_wallpaper_${group.id}`, newWpId);
    onShowToast('Wallpaper Diperbarui', 'Latar belakang grup berhasil diubah.');
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInputText('');
    setIsEmoticonOpen(false);
  };

  const handleSendSticker = (emoji: string) => {
    onSendMessage(emoji);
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

  const getMemberDisplayName = (pin: string, senderName?: string) => {
    if (pin === myPin) return 'Kamu';
    const c = contacts.find((contact) => contact.pin === pin);
    if (c) return c.customNickname || c.name;
    if (senderName) return senderName;
    return `User ${pin.substring(2, 6)}`;
  };

  return (
    <div className="absolute inset-0 bg-white flex flex-col z-20 select-none">
      {/* Simplified Group Header */}
      <div className="h-14 bg-white border-b border-slate-100 px-3 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <button
            onClick={onBack}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition shrink-0"
            title="Kembali"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>

          <div
            onClick={() => setIsGroupInfoOpen(true)}
            className="flex items-center gap-2.5 cursor-pointer truncate"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              <i className="fa-solid fa-users"></i>
            </div>

            <div className="truncate">
              <h3 className="font-bold text-sm leading-tight truncate text-slate-900">
                {group.name}
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                {group.members.length} anggota
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onSendPing}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center transition"
            title="Kirim PING Grup"
          >
            <i className="fa-solid fa-bell text-xs"></i>
          </button>

          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center transition ${
              showSearch ? 'bg-sky-100 text-sky-600' : 'hover:bg-slate-100 text-slate-600'
            }`}
            title="Cari Pesan"
          >
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </button>

          <button
            onClick={() => setIsWallpaperModalOpen(true)}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition"
            title="Wallpaper"
          >
            <i className="fa-regular fa-image text-xs"></i>
          </button>

          <button
            onClick={() => setIsGroupInfoOpen(true)}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition"
            title="Info Grup"
          >
            <i className="fa-solid fa-ellipsis-vertical text-xs"></i>
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="bg-slate-50 p-2.5 border-b border-slate-200 flex items-center gap-2 text-xs shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pesan di grup..."
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500 text-slate-700"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:text-slate-600 text-xs px-2 font-semibold"
            >
              Hapus
            </button>
          )}
        </div>
      )}

      {/* Messages Flow */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5" style={activeWallpaper.style}>
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-xs font-medium text-slate-600 bg-white/85 px-4 py-2 rounded-full shadow-xs">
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
            const sticker = parseEmojiSticker(msg.text);

            if (sticker.isSticker) {
              return (
                <div
                  key={msg.timestamp || index}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
                >
                  {!isMe && (
                    <span className={`text-[11px] font-semibold ml-1 mb-0.5 ${memberColor}`}>
                      {senderDisplayName}
                    </span>
                  )}
                  <EmojiSticker emojis={sticker.emojis} align={isMe ? 'right' : 'left'} />
                  <span className="text-[10px] text-slate-500 bg-white/80 px-2 py-0.5 rounded-full">
                    {msg.time}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={msg.timestamp || index}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
              >
                {!isMe && (
                  <span className={`text-[11px] font-semibold ml-1.5 mb-0.5 ${memberColor}`}>
                    {senderDisplayName}
                  </span>
                )}

                <div
                  className={`relative max-w-[82%] sm:max-w-[70%] px-3.5 py-2 transition ${
                    isMe ? 'modern-bubble-sent' : 'modern-bubble-received'
                  }`}
                >
                  {msg.isPing && (
                    <div className="flex items-center gap-1.5 text-rose-600 font-extrabold text-sm tracking-wide mb-0.5 animate-bounce">
                      <i className="fa-solid fa-bell"></i>
                      <span>PING!!!</span>
                    </div>
                  )}

                  {isLegacyImage && (
                    <span className="italic text-slate-500 text-xs flex items-center gap-1.5">
                      <i className="fa-regular fa-image text-[11px]"></i> Media foto (mode teks aktif)
                    </span>
                  )}

                  {isAudio && (
                    <div className="flex items-center gap-2.5 py-1 pr-1 min-w-[170px]">
                      <button
                        onClick={() => handlePlayAudio(msg.timestamp, audioSrc)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs shadow-xs transition ${
                          playingAudioTimestamp === msg.timestamp
                            ? 'bg-rose-500'
                            : 'bg-sky-600 hover:bg-sky-700'
                        }`}
                      >
                        <i
                          className={`fa-solid ${
                            playingAudioTimestamp === msg.timestamp ? 'fa-pause' : 'fa-play'
                          }`}
                        ></i>
                      </button>
                      <span className="text-[11px] text-slate-500 font-mono">Pesan Suara</span>
                    </div>
                  )}

                  {!isLegacyImage && !isAudio && !msg.isPing && (
                    <p className="text-[13px] break-words leading-relaxed">{msg.text}</p>
                  )}

                  <div className="flex items-center justify-end gap-1.5 mt-1 text-[10px] text-slate-400">
                    {msg.isStarred && (
                      <i className="fa-solid fa-star text-amber-500 text-[9px]"></i>
                    )}
                    <span>{msg.time}</span>
                    {isMe && (
                      <span className={msg.status === 'R' ? 'text-sky-500 font-semibold' : ''}>
                        {msg.status === 'R' ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>

                  {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1 pt-1 border-t border-slate-100">
                      {Object.entries(msg.reactions).map(([emoji, users]) => {
                        if (users.length === 0) return null;
                        const hasReacted = users.includes(myPin);
                        return (
                          <button
                            key={emoji}
                            onClick={() => onToggleReaction(msg.timestamp, emoji)}
                            className={`px-1.5 py-0.5 rounded-full text-[10px] flex items-center gap-1 border transition ${
                              hasReacted
                                ? 'bg-sky-100 border-sky-400 text-sky-800 font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            <span>{emoji}</span>
                            <span>{users.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div
                    className={`absolute -top-3 ${
                      isMe ? 'right-2' : 'left-2'
                    } hidden group-hover:flex items-center gap-1 bg-white border border-slate-200 rounded-full px-1.5 py-0.5 shadow-md z-10 text-[10px]`}
                  >
                    <button
                      onClick={() =>
                        setActiveReactionTimestamp(
                          activeReactionTimestamp === msg.timestamp ? null : msg.timestamp
                        )
                      }
                      className="text-slate-500 hover:text-amber-500 p-0.5"
                    >
                      <i className="fa-regular fa-face-smile"></i>
                    </button>
                    <button
                      onClick={() => onToggleStar(msg.timestamp)}
                      className="p-0.5 text-slate-400 hover:text-amber-500"
                    >
                      <i
                        className={`fa-solid fa-star ${
                          msg.isStarred ? 'text-amber-500' : 'text-slate-300'
                        }`}
                      ></i>
                    </button>
                    <button
                      onClick={() => setMessageToDelete(msg)}
                      className="text-slate-400 hover:text-rose-500 p-0.5"
                    >
                      <i className="fa-solid fa-trash text-[9px]"></i>
                    </button>
                  </div>

                  {activeReactionTimestamp === msg.timestamp && (
                    <div className="absolute top-0 right-0 z-30">
                      <ReactionPicker
                        isOpen={activeReactionTimestamp === msg.timestamp}
                        onSelect={(emoji: string) => {
                          onToggleReaction(msg.timestamp, emoji);
                          setActiveReactionTimestamp(null);
                        }}
                        onClose={() => setActiveReactionTimestamp(null)}
                        isMe={isMe}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {showQuickReplies && (
        <div className="bg-slate-50 px-3 py-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto shrink-0">
          {QUICK_GROUP_REPLIES.map((reply, i) => (
            <button
              key={i}
              onClick={() => {
                onSendMessage(reply);
                setShowQuickReplies(false);
              }}
              className="text-xs bg-white hover:bg-sky-50 text-slate-700 font-medium px-3 py-1.5 rounded-full whitespace-nowrap border border-slate-200 transition shrink-0"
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

      {isRecording && (
        <div className="bg-rose-500 text-white px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Merekam pesan suara...</span>
            <span className="font-mono text-xs font-bold bg-rose-700 px-2 py-0.5 rounded">
              {formatRecordTime(recordSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleStopRecording(false)}
              className="px-2.5 py-1 bg-rose-700 text-white text-xs font-semibold rounded-lg"
            >
              Batal
            </button>
            <button
              onClick={() => handleStopRecording(true)}
              className="px-3 py-1 bg-white text-rose-600 text-xs font-bold rounded-lg"
            >
              Kirim
            </button>
          </div>
        </div>
      )}

      {/* Simplified Input Bar (No Photo Upload) */}
      <div className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => setIsEmoticonOpen(!isEmoticonOpen)}
          className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center transition ${
            isEmoticonOpen
              ? 'bg-amber-100 text-amber-600'
              : 'text-slate-500 hover:bg-slate-100 hover:text-amber-500'
          }`}
          title="Stiker & Emoji"
        >
          <i className="fa-regular fa-face-smile text-base"></i>
        </button>

        <button
          onClick={() => setShowQuickReplies(!showQuickReplies)}
          className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center transition ${
            showQuickReplies
              ? 'bg-sky-100 text-sky-600'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
          }`}
          title="Balasan Cepat"
        >
          <i className="fa-solid fa-bolt text-xs"></i>
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ketik pesan atau emoji..."
          className="flex-1 min-w-0 bg-slate-100 focus:bg-white border border-transparent focus:border-sky-500 rounded-2xl px-4 py-2.5 text-xs outline-none text-slate-800 transition placeholder:text-slate-400"
        />

        {inputText.trim() ? (
          <button
            onClick={handleSend}
            className="min-h-[40px] min-w-[40px] rounded-full bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center shadow-xs active:scale-95 transition shrink-0"
            title="Kirim"
          >
            <i className="fa-solid fa-paper-plane text-xs ml-0.5"></i>
          </button>
        ) : (
          <button
            onClick={handleStartRecording}
            disabled={isRecording}
            className="min-h-[40px] min-w-[40px] rounded-full text-slate-500 hover:bg-slate-100 hover:text-sky-600 flex items-center justify-center transition shrink-0"
            title="Pesan Suara"
          >
            <i className="fa-solid fa-microphone text-sm"></i>
          </button>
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
            onDeleteMessageForMe(messageToDelete.timestamp);
            setMessageToDelete(null);
          }
        }}
      />
    </div>
  );
};
